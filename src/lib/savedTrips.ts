import type { TripPreferences } from "./types";

export type SavedTrip = {
  id: string;
  createdAt: string;
  preferences: TripPreferences;
  trip: any; // TripApiResponse si tu l'exportes
  label?: string;
};

const KEY = "savedTrips";

export function loadSavedTrips(): SavedTrip[] {
  const raw = localStorage.getItem(KEY);
  if (!raw) return [];
  try {
    const data = JSON.parse(raw);
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

export function saveTrip(entry: SavedTrip) {
  const list = loadSavedTrips();
  const next = [entry, ...list];
  localStorage.setItem(KEY, JSON.stringify(next));
}

export function deleteTrip(id: string) {
  const list = loadSavedTrips();
  localStorage.setItem(KEY, JSON.stringify(list.filter((t) => t.id !== id)));
}

export function updateTripLabel(id: string, label: string) {
  const list = loadSavedTrips();
  const next = list.map((t) => (t.id === id ? { ...t, label } : t));
  localStorage.setItem(KEY, JSON.stringify(next));
}