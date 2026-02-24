export type LatLng = { name: string; lat: number; lng: number };

export type Transport = {
  from: string;
  to: string;
  mode: "marche" | "metro" | "bus" | "train" | "voiture" | "avion" | "bateau" | "taxi" | "autre";
  distanceKm: number;
  durationMin: number;
  estimatedCost: number;
};

export type Activity = {
  title: string;
  type: "visite" | "nourriture" | "nature" | "musée" | "plage" | "randonnée" | "shopping" | "autre";
  durationHours: number;
  estimatedCost: number;
  location: LatLng;
  tips?: string[];
};

export type DayPlan = {
  day: number;
  date: string;
  city: string;
  lodgingSuggestion?: { area: string; pricePerNight: number };
  activities: Activity[];
  transports: Transport[];
  dayEstimatedCost: number;
};

export type TripPlan = {
  meta: {
    destination: string;
    startDate: string;
    endDate: string;
    style: string[];
    activityLevel: number;
    budgetCategory: "bas" | "moyen" | "haut";
    currency: "EUR";
    assumptions: string[];
  };
  summary: {
    totalEstimatedCost: number;
    totalDistanceKm: number;
    highlights: string[];
  };
  days: DayPlan[];
};