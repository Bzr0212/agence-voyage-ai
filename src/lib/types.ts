export type TripPreferences = {
  destination: string;
  startDate: string; // YYYY-MM-DD
  endDate: string;   // YYYY-MM-DD
  style: string;     // ex: "culture, food, nature"
  activityLevel: number; // 0..5
  budget: number; // en euros (ex: 800, 1500...)
};