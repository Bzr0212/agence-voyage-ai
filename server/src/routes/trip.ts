import { Router } from "express";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

type TripPreferences = {
  destination: string;
  startDate: string;
  endDate: string;
  style: string;
  activityLevel: number;
  budget: number;
};

type StoredTrip = {
  id: string;
  createdAt: string;
  label?: string;
  preferences: TripPreferences;
  trip: unknown; // la réponse brute de /api/trip/generate (ou format adapté)
};

const router = Router();

// Fichier JSON de stockage (dans server/)
const DB_PATH = path.join(process.cwd(), "data.trips.json");

function readDb(): StoredTrip[] {
  if (!fs.existsSync(DB_PATH)) return [];
  try {
    const raw = fs.readFileSync(DB_PATH, "utf-8");
    const data = JSON.parse(raw || "[]");
    return Array.isArray(data) ? (data as StoredTrip[]) : [];
  } catch {
    return [];
  }
}

function writeDb(data: StoredTrip[]) {
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), "utf-8");
}

/**
 * GET /api/trips
 * Liste tous les voyages enregistrés
 */
router.get("/", (_req, res) => {
  const db = readDb();
  res.json(db);
});

/**
 * GET /api/trips/:id
 * Récupère un voyage
 */
router.get("/:id", (req, res) => {
  const db = readDb();
  const found = db.find((t) => t.id === req.params.id);
  if (!found) return res.status(404).json({ error: "Trip not found" });
  res.json(found);
});

/**
 * POST /api/trips
 * Enregistre un voyage
 * Body attendu: { preferences, trip, label? }
 */
router.post("/", (req, res) => {
  const { preferences, trip, label } = req.body ?? {};

  if (!preferences || !trip) {
    return res.status(400).json({ error: "Missing preferences or trip" });
  }

  if (!preferences.destination?.trim()) {
    return res.status(400).json({ error: "Destination is required" });
  }

  const entry: StoredTrip = {
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
    label: typeof label === "string" ? label : undefined,
    preferences,
    trip,
  };

  const db = readDb();
  db.unshift(entry);
  writeDb(db);

  res.status(201).json(entry);
});

/**
 * PATCH /api/trips/:id
 * Met à jour le label (ex: renommer un voyage)
 * Body: { label: string }
 */
router.patch("/:id", (req, res) => {
  const { label } = req.body ?? {};
  if (typeof label !== "string") {
    return res.status(400).json({ error: "label must be a string" });
  }

  const db = readDb();
  const idx = db.findIndex((t) => t.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: "Trip not found" });

  db[idx] = { ...db[idx], label };
  writeDb(db);

  res.json(db[idx]);
});

/**
 * DELETE /api/trips/:id
 * Supprime un voyage
 */
router.delete("/:id", (req, res) => {
  const db = readDb();
  const before = db.length;
  const next = db.filter((t) => t.id !== req.params.id);

  if (next.length === before) {
    return res.status(404).json({ error: "Trip not found" });
  }

  writeDb(next);
  res.json({ ok: true });
});

export default router;