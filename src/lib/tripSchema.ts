// src/lib/tripSchema.ts

export type LatLng = { name: string; lat: number; lng: number };

export type BudgetCategory = "bas" | "moyen" | "haut";

export type TransportMode =
  | "marche"
  | "metro"
  | "bus"
  | "train"
  | "voiture"
  | "avion"
  | "bateau"
  | "taxi"
  | "autre";

export type ActivityType =
  | "visite"
  | "nourriture"
  | "nature"
  | "musee"
  | "plage"
  | "randonnee"
  | "shopping"
  | "autre";

export type Transport = {
  from: string;
  to: string;
  mode: TransportMode;
  distanceKm: number;
  durationMin: number;
  estimatedCost: number;
};

export type Activity = {
  title: string;
  type: ActivityType;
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
    budgetCategory: BudgetCategory;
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