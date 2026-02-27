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

router.post("/generate", (req, res) => {
  const body = req.body as GenerateTripBody;
  const prefs = body.preferences;

  if (!prefs) return res.status(400).json({ error: "Missing preferences" });
  if (!prefs.destination?.trim()) return res.status(400).json({ error: "Destination is required" });

  const mode = body.mode ?? "initial";
  const effectiveBudget =
    typeof body.budgetOverride === "number" ? body.budgetOverride : prefs.budget;

  const daysCount = Math.max(1, Math.min(getDaysCount(prefs.startDate, prefs.endDate), 10));
  const styles = splitStyles(prefs.style);
  const city = prefs.destination.trim();

  const dayTemplates =
    mode === "alternative"
      ? [
          ["Brunch local", "Visite d’un quartier moins touristique", "Spot coucher de soleil"],
          ["Marché / artisans", "Pause café", "Expérience culinaire"],
          ["Balade nature", "Temps libre", "Dîner ambiance locale"],
        ]
      : [
          ["Installation et repérage", "Balade centre-ville", "Dîner typique"],
          ["Visite culturelle", "Déjeuner local", "Activité au choix"],
          ["Excursion nature", "Temps libre", "Soirée détente"],
        ];

  const generatedDays = Array.from({ length: daysCount }, (_, i) => {
    const template = dayTemplates[i % dayTemplates.length];
    const baseCost = Math.round(effectiveBudget / daysCount);
    const variation = (i % 3) * 15;

    return {
      day: i + 1,
      date: prefs.startDate ? addDays(prefs.startDate, i) : undefined,
      city,
      theme:
        i === 0
          ? "Arrivée & découverte"
          : i === daysCount - 1
          ? "Dernière journée & temps libre"
          : "Découverte & activités",
      estimatedDailyCost: Math.max(40, baseCost - 30 + variation),
      activities: template.map((label, idx) => ({
        time: ["09:30", "13:00", "17:30"][idx] ?? undefined,
        title: label,
        type: styles[idx] ?? "découverte",
        locationName:
          idx === 0
            ? `Centre de ${city}`
            : idx === 1
            ? `Quartier principal de ${city}`
            : `Vue panoramique - ${city}`,
        lat: null,
        lng: null,
        durationMin: [90, 120, 75][idx] ?? 60,
        distanceFromPreviousKm: idx === 0 ? 0 : idx === 1 ? 2.4 : 3.8,
        estimatedCost: idx === 0 ? 0 : idx === 1 ? 25 : 15,
        notes: idx === 1 ? "Réservation conseillée" : undefined,
      })),
    };
  });

  const totalEstimated = generatedDays.reduce(
    (sum, day) => sum + (day.estimatedDailyCost ?? 0),
    0
  );

  return res.json({
    tripVersion: mode === "alternative" ? "v2" : "v1",
    mode,
    title: `${city} — séjour ${daysCount} jour${daysCount > 1 ? "s" : ""}`,
    summary: `Itinéraire ${daysCount} jours pour ${city} avec un rythme ${prefs.activityLevel}/5, orienté ${
      styles.slice(0, 2).join(" + ") || "découverte"
    }.`,
    budget: {
      target: effectiveBudget,
      estimatedTotal: totalEstimated,
      currency: "EUR",
    },
    days: generatedDays,
    tips: [
      "Prévoir une marge de 10% pour les imprévus.",
      "Réserver les activités populaires à l’avance.",
      "Regrouper les visites par zone pour limiter les trajets.",
    ],
    coverImageQuery: `${city} travel landscape`,
  });
});

export default router;