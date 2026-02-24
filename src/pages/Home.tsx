import { useState } from "react";
import { useNavigate } from "react-router-dom";
import type { TripPreferences } from "../lib/types";

export default function Home() {
  const navigate = useNavigate();

  const [form, setForm] = useState<TripPreferences>({
    destination: "",
    startDate: "",
    endDate: "",
    style: "",
    activityLevel: 3,
    budget: 1200,
  });

  const [error, setError] = useState<string>("");

  function update<K extends keyof TripPreferences>(key: K, value: TripPreferences[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!form.destination.trim()) return setError("Ajoute une destination.");
    if (!form.startDate || !form.endDate) return setError("Ajoute des dates.");
    if (form.endDate < form.startDate) return setError("La date de fin doit être après la date de début.");


    localStorage.setItem("tripPreferences", JSON.stringify(form));
    navigate("/trip");
  }

  return (
    <div style={{ maxWidth: 900, margin: "0 auto", padding: 24 }}>
      <header style={{ marginBottom: 24 }}>
        <h1 style={{ margin: 0 }}>Agence de voyage IA ✈️</h1>
        <p style={{ marginTop: 8, opacity: 0.8 }}>
          Réponds à quelques questions et je te génère un itinéraire jour par jour.
        </p>
      </header>

      <form onSubmit={handleSubmit} style={{ display: "grid", gap: 16 }}>
        <div style={{ display: "grid", gap: 6 }}>
          <label>Destination</label>
          <input
            value={form.destination}
            onChange={(e) => update("destination", e.target.value)}
            placeholder="Ex: Portugal, Japon, Corse..."
            style={{ padding: 12, borderRadius: 10, border: "1px solid #ccc" }}
          />
        </div>

        <div style={{ display: "grid", gap: 12, gridTemplateColumns: "1fr 1fr" }}>
          <div style={{ display: "grid", gap: 6 }}>
            <label>Date de début</label>
            <input
              type="date"
              value={form.startDate}
              onChange={(e) => update("startDate", e.target.value)}
              style={{ padding: 12, borderRadius: 10, border: "1px solid #ccc" }}
            />
          </div>

          <div style={{ display: "grid", gap: 6 }}>
            <label>Date de fin</label>
            <input
              type="date"
              value={form.endDate}
              onChange={(e) => update("endDate", e.target.value)}
              style={{ padding: 12, borderRadius: 10, border: "1px solid #ccc" }}
            />
          </div>
        </div>

        <div style={{ display: "grid", gap: 6 }}>
          <label>Style (mots-clés)</label>
          <input
            value={form.style}
            onChange={(e) => update("style", e.target.value)}
            placeholder="Ex: culture, gastronomie, nature, plage..."
            style={{ padding: 12, borderRadius: 10, border: "1px solid #ccc" }}
          />
        </div>

        <div style={{ display: "grid", gap: 12, gridTemplateColumns: "1fr 1fr" }}>
          <div style={{ display: "grid", gap: 6 }}>
            <label>Niveau d’activité : {form.activityLevel}/5</label>
            <input
              type="range"
              min={0}
              max={5}
              step={1}
              value={form.activityLevel}
              onChange={(e) => update("activityLevel", Number(e.target.value))}
            />
          </div>

          <div style={{ display: "grid", gap: 6 }}>
            <label>Budget estimé (€)</label>
            <input
              type="number"
              min={100}
              step={50}
              value={form.budget}
              onChange={(e) => update("budget", Number(e.target.value))}
              style={{ padding: 12, borderRadius: 10, border: "1px solid #ccc" }}
            />
          </div>
        </div>

        {error && (
          <div style={{ background: "#ffe5e5", padding: 12, borderRadius: 10 }}>
            {error}
          </div>
        )}

        <button
          type="submit"
          style={{
            padding: 14,
            borderRadius: 12,
            border: "none",
            cursor: "pointer",
            fontWeight: 600,
          }}
        >
          Générer mon voyage
        </button>
      </form>
    </div>
  );
}