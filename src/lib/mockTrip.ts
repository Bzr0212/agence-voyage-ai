import type { TripPlan } from "./tripSchema";

export const mockTrip: TripPlan = {
  meta: {
    destination: "Lisbonne (Portugal)",
    startDate: "2026-04-12",
    endDate: "2026-04-14",
    style: ["culture", "nourriture"],
    activityLevel: 3,
    budgetCategory: "moyen",
    currency: "EUR",
    assumptions: ["prix estimatifs", "horaires indicatifs"],
  },
  summary: {
    totalEstimatedCost: 420,
    totalDistanceKm: 18,
    highlights: ["Alfama", "Belém"],
  },
  days: [
    {
      day: 1,
      date: "2026-04-12",
      city: "Lisbonne",
      lodgingSuggestion: { area: "Baixa", pricePerNight: 120 },
      activities: [
        {
          title: "Balade à Alfama",
          type: "visite",
          durationHours: 2.5,
          estimatedCost: 0,
          location: { name: "Alfama", lat: 38.711, lng: -9.129 },
          tips: ["Chaussures confort", "Y aller tôt"],
        },
      ],
      transports: [
        {
          from: "Aéroport LIS",
          to: "Baixa",
          mode: "metro",
          distanceKm: 8,
          durationMin: 35,
          estimatedCost: 2,
        },
      ],
      dayEstimatedCost: 50,
    },
    {
      day: 2,
      date: "2026-04-13",
      city: "Lisbonne",
      activities: [
        {
          title: "Tour de Belém",
          type: "visite",
          durationHours: 3,
          estimatedCost: 15,
          location: { name: "Belém", lat: 38.697, lng: -9.206 },
        },
        {
          title: "Pasteis + pause café",
          type: "nourriture",
          durationHours: 1,
          estimatedCost: 12,
          location: { name: "Pastéis de Belém", lat: 38.6979, lng: -9.2066 },
        },
      ],
      transports: [
        {
          from: "Baixa",
          to: "Belém",
          mode: "train",
          distanceKm: 6,
          durationMin: 20,
          estimatedCost: 3,
        },
      ],
      dayEstimatedCost: 80,
    },
  ],
};