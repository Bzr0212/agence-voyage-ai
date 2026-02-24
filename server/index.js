import express from "express";

const app = express();
app.use(express.json());

app.post("/api/trip/generate", (req, res) => {
  const { prompt, preferences } = req.body;

  const destination = preferences?.destination || "Destination inconnue";
  const startDate = preferences?.startDate || "2026-04-12";
  const endDate = preferences?.endDate || "2026-04-14";
  const styleRaw = preferences?.style || "";
  const styles = styleRaw
    ? styleRaw.split(",").map((s) => s.trim()).filter(Boolean)
    : ["culture"];

  const activityLevel = Number(preferences?.activityLevel ?? 3);
  const budget = Number(preferences?.budget ?? 1200);

  console.log("Destination reçue:", destination);
  console.log("Prompt reçu (début):", (prompt || "").slice(0, 80));

  // mini logique budget => catégorie
  const budgetCategory = budget < 800 ? "bas" : budget < 1800 ? "moyen" : "haut";

  res.json({
    meta: {
      destination,
      startDate,
      endDate,
      style: styles,
      activityLevel,
      budgetCategory,
      currency: "EUR",
      assumptions: ["mock dynamique basé sur les préférences"],
    },
    summary: {
      totalEstimatedCost: Math.round(budget * 0.7),
      totalDistanceKm: 12,
      highlights: [`Découverte de ${destination}`, "Balade + spécialités locales"],
    },
    days: [
      {
        day: 1,
        date: startDate,
        city: destination,
        lodgingSuggestion: { area: "Centre", pricePerNight: Math.round(budget / 10) },
        activities: [
          {
            title: `Visite du centre de ${destination}`,
            type: "visite",
            durationHours: 2,
            estimatedCost: 0,
            location: { name: "Centre", lat: 48.8566, lng: 2.3522 },
            tips: ["y aller tôt"],
          },
          {
            title: `Pause gastronomie locale (${destination})`,
            type: "nourriture",
            durationHours: 1.5,
            estimatedCost: Math.round(budget / 30),
            location: { name: "Marché / quartier food", lat: 48.857, lng: 2.35 },
          },
        ],
        transports: [],
        dayEstimatedCost: Math.round(budget / 20),
      },
    ],
  });
});

app.listen(3001, () => {
  console.log("✅ Backend API lancé sur http://localhost:3001");
});

app.get("/", (req, res) => {
  res.send("API OK ✅");
});