import { Router } from "express";
import { openai } from "../lib/openai.ts";

type TripPreferences = {
  destination: string;
  startDate: string;
  endDate: string;
  style: string;
  activityLevel: number;
  budget: number;
};

type GenerateTripBody = {
  preferences?: TripPreferences;
  mode?: "initial" | "alternative" | "budget_adjustment";
  previousTrip?: unknown;
  budgetOverride?: number;
};

type TripDayActivity = {
  time: string;
  title: string;
  type: string;
  locationName: string;
  lat: null;
  lng: null;
  durationMin: number;
  distanceFromPreviousKm: number;
  estimatedCost: number;
  notes: string;
};

type TripDay = {
  day: number;
  date: string;
  city: string;
  theme: string;
  estimatedDailyCost: number;
  activities: TripDayActivity[];
};

type TripResponse = {
  tripVersion: string;
  mode: string;
  title: string;
  summary: string;
  budget: {
    target: number;
    estimatedTotal: number;
    currency: string;
  };
  days: TripDay[];
  tips: string[];
  coverImageQuery: string;
};

const router = Router();

function splitStyles(style: string) {
  return (style || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

function getDaysCount(startDate?: string, endDate?: string) {
  if (!startDate || !endDate) return 3;
  const start = new Date(startDate);
  const end = new Date(endDate);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return 3;
  const diff = end.getTime() - start.getTime();
  if (diff < 0) return 3;
  return Math.floor(diff / (1000 * 60 * 60 * 24)) + 1;
}

function addDays(dateStr: string, daysToAdd: number) {
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return "";
  d.setDate(d.getDate() + daysToAdd);
  return d.toISOString().slice(0, 10);
}

function safeJsonStringify(value: unknown, maxLen = 6000) {
  try {
    const s = JSON.stringify(value);
    if (s.length <= maxLen) return s;
    return s.slice(0, maxLen) + "...(truncated)";
  } catch {
    return "";
  }
}

function ensureNotesEverywhere(trip: any) {
  if (!trip || !Array.isArray(trip.days)) return trip;
  for (const day of trip.days) {
    if (!day.activities || !Array.isArray(day.activities)) continue;
    for (const act of day.activities) {
      if (typeof act.notes !== "string") act.notes = "";
    }
  }
  return trip;
}

function computeEstimatedTotal(trip: any) {
  if (!trip || !Array.isArray(trip.days)) return 0;
  return trip.days.reduce((sum: number, d: any) => {
    const v = typeof d.estimatedDailyCost === "number" ? d.estimatedDailyCost : 0;
    return sum + v;
  }, 0);
}

router.post("/generate", async (req, res) => {
  try {
    const body = req.body as GenerateTripBody;
    const prefs = body.preferences;

    if (!prefs) return res.status(400).json({ error: "Missing preferences" });
    if (!prefs.destination?.trim())
      return res.status(400).json({ error: "Destination is required" });

    const mode = body.mode ?? "initial";
    const effectiveBudget =
      typeof body.budgetOverride === "number" ? body.budgetOverride : prefs.budget;

    const daysCount = Math.max(1, Math.min(getDaysCount(prefs.startDate, prefs.endDate), 10));
    const styles = splitStyles(prefs.style);
    const city = prefs.destination.trim();

    const dateList = Array.from({ length: daysCount }, (_, i) =>
      prefs.startDate ? addDays(prefs.startDate, i) : ""
    ).filter(Boolean);

    const previousTripTxt = body.previousTrip ? safeJsonStringify(body.previousTrip) : "";

    const model = process.env.OPENAI_MODEL || "gpt-4.1-mini";

    const outputShape = `
FORMAT DE SORTIE OBLIGATOIRE (JSON strict, aucune autre clé, aucun texte autour):
{
  "tripVersion": "v1",
  "mode": "${mode}",
  "title": "${city} — séjour ${daysCount} jours",
  "summary": "1 phrase max.",
  "budget": { "target": ${effectiveBudget}, "estimatedTotal": 0, "currency": "EUR" },
  "days": [
    {
      "day": 1,
      "date": "${dateList[0] ?? ""}",
      "city": "${city}",
      "theme": "texte court",
      "estimatedDailyCost": 0,
      "activities": [
        {
          "time": "09:30",
          "title": "texte court",
          "type": "${styles[0] ?? "découverte"}",
          "locationName": "texte court",
          "lat": null,
          "lng": null,
          "durationMin": 90,
          "distanceFromPreviousKm": 0,
          "estimatedCost": 0,
          "notes": ""
        }
      ]
    }
  ],
  "tips": ["..."],
  "coverImageQuery": "${city} travel landscape"
}
RÈGLES:
- "days" doit contenir exactement ${daysCount} éléments.
- "activities" : 3 à 6 activités par jour.
- lat/lng toujours null.
- notes doit TOUJOURS exister (string). Mets "" si rien.
- "budget.currency" = "EUR".
- "budget.target" = ${effectiveBudget}.
- "budget.estimatedTotal" = somme des estimatedDailyCost.
`;

    const userPrompt = `
Tu es un agent de voyage.
Génère un itinéraire réaliste.

Données:
- Destination: ${city}
- Nombre de jours: ${daysCount}
- Dates: ${dateList.length ? dateList.join(", ") : "non fournies"}
- Budget total cible: ${effectiveBudget} EUR
- Niveau d'activité (1-5): ${prefs.activityLevel}
- Styles: ${styles.join(", ") || "découverte"}

Mode: ${mode}
${
  mode !== "initial" && previousTripTxt
    ? `Trip précédent (à utiliser pour adapter): ${previousTripTxt}`
    : ""
}
${
  mode === "budget_adjustment"
    ? `Important: adapte l'itinéraire au budget cible ${effectiveBudget} EUR sans casser la structure.`
    : ""
}
${
  mode === "alternative"
    ? `Important: propose une version alternative (quartiers/activités différentes) mais cohérente.`
    : ""
}

${outputShape}
`.trim();

    const completion = await openai.chat.completions.create({
      model,
      temperature: 0.7,
      messages: [
        {
          role: "system",
          content: "Réponds uniquement en JSON valide. Aucune phrase, aucun markdown."
        },
        { role: "user", content: userPrompt }
      ],
      response_format: { type: "json_object" }
    });

    const content = completion.choices?.[0]?.message?.content;
    if (!content) return res.status(502).json({ error: "Empty AI response" });

    const parsed = JSON.parse(content);

    // garde-fous
    ensureNotesEverywhere(parsed);
    if (parsed?.budget && typeof parsed.budget === "object") {
      parsed.budget.target = effectiveBudget;
      parsed.budget.currency = "EUR";
      parsed.budget.estimatedTotal = computeEstimatedTotal(parsed);
    }

    // si l’IA oublie le mode/title/city, on fixe
    parsed.mode = parsed.mode ?? mode;
    parsed.tripVersion = parsed.tripVersion ?? "v1";
    parsed.coverImageQuery = parsed.coverImageQuery ?? `${city} travel landscape`;

    return res.json(parsed as TripResponse);
  } catch (err: any) {
    return res.status(500).json({ error: err?.message ?? "Server error" });
  }
});

export default router;