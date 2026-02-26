export type TripPreferences = {
  destination: string;
  startDate: string;
  endDate: string;
  style: string;
  activityLevel: number;
  budget: number;
};

export type GenerateTripMode = "initial" | "alternative" | "budget_adjustment";

export type GenerateTripRequest = {
  preferences: TripPreferences;
  mode?: GenerateTripMode;
  previousTrip?: unknown;
  budgetOverride?: number;
};

export async function generateTrip(payload: GenerateTripRequest) {
  const res = await fetch("http://localhost:3001/api/trip/generate", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data?.error || "Erreur serveur");
  }

  return data;
}