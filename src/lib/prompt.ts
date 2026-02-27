import type { TripPreferences } from "./types";
import type { BudgetCategory } from "./tripSchema";

export function budgetCategoryFromAmount(amount: number): BudgetCategory {
  if (amount < 800) return "bas";
  if (amount < 1800) return "moyen";
  return "haut";
}

export function buildTripPrompt(prefs: TripPreferences) {
  const budgetCategory = budgetCategoryFromAmount(prefs.budget);

  return `
Tu es une agence de voyage. Génère un itinéraire jour par jour.

IMPORTANT : tu dois répondre UNIQUEMENT en JSON valide (sans texte autour, sans markdown).

VALEURS AUTORISÉES (à respecter exactement) :
- meta.budgetCategory: "bas" | "moyen" | "haut"
- transports[].mode: "marche" | "metro" | "bus" | "train" | "voiture" | "avion" | "bateau" | "taxi" | "autre"
- activities[].type: "visite" | "nourriture" | "nature" | "musee" | "plage" | "randonnee" | "shopping" | "autre"

SCHÉMA OBLIGATOIRE :
{
  "meta": {
    "destination": string,
    "startDate": "YYYY-MM-DD",
    "endDate": "YYYY-MM-DD",
    "style": string[],
    "activityLevel": number,
    "budgetCategory": "bas"|"moyen"|"haut",
    "currency": "EUR",
    "assumptions": string[]
  },
  "summary": {
    "totalEstimatedCost": number,
    "totalDistanceKm": number,
    "highlights": string[]
  },
  "days": [
    {
      "day": number,
      "date": "YYYY-MM-DD",
      "city": string,
      "lodgingSuggestion": { "area": string, "pricePerNight": number },
      "activities": [
        {
          "title": string,
          "type": "visite"|"nourriture"|"nature"|"musee"|"plage"|"randonnee"|"shopping"|"autre",
          "durationHours": number,
          "estimatedCost": number,
          "location": { "name": string, "lat": number, "lng": number },
          "tips": string[]
        }
      ],
      "transports": [
        {
          "from": string,
          "to": string,
          "mode": "marche"|"metro"|"bus"|"train"|"voiture"|"avion"|"bateau"|"taxi"|"autre",
          "distanceKm": number,
          "durationMin": number,
          "estimatedCost": number
        }
      ],
      "dayEstimatedCost": number
    }
  ]
}

CONTRAINTES :
- Chaque activité DOIT contenir location {name, lat, lng}.
- Donne des coûts estimatifs en EUR.
- Donne des distances entre lieux (distanceKm) dans transports[].
- notes doit toujours exister (string) : mets "" si rien à ajouter.
- Respecte le niveau d’activité: ${prefs.activityLevel}/5
- Respecte le budget: ${prefs.budget} EUR (catégorie: ${budgetCategory})

INPUT UTILISATEUR :
- Destination: ${prefs.destination}
- Dates: ${prefs.startDate} -> ${prefs.endDate}
- Style (mots-clés): ${prefs.style || "aucun"}

RAPPEL FINAL : JSON uniquement.
`.trim();
}