import { useEffect, useState } from "react";
import type { TripPreferences } from "../lib/types";
import { mockTrip } from "../lib/mockTrip";

type TripDayUI = {
  day: number;
  city?: string;
  date?: string;
  theme?: string;
  estimatedDailyCost?: number;
  activities?: { title?: string; type?: string; estimatedCost?: number }[];
};

type TripOldResponse = {
  title?: string;
  summary?: string;
  budget?: { target?: number; estimatedTotal?: number; currency?: string };
  days?: TripDayUI[];
  tips?: string[];
};

export default function TripOld() {
  const [prefs, setPrefs] = useState<TripPreferences | null>(null);
  const [trip, setTrip] = useState<TripOldResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const raw = localStorage.getItem("tripPreferences");
    if (raw) {
      try {
        setPrefs(JSON.parse(raw));
      } catch {
        setPrefs(null);
      }
    }
  }, []);

  async function handleGenerate() {
    if (!prefs) return;

    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/trip/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          preferences: prefs,
          mode: "initial",
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data?.error || "Erreur API");
      }

      setTrip(data);
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : "Erreur lors de la génération du voyage.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ maxWidth: 900, margin: "0 auto", padding: 24 }}>
      <h1>Mon Voyage (version old)</h1>

      {!prefs ? (
        <p>Aucune préférence trouvée. Retourne à l’accueil pour remplir le questionnaire.</p>
      ) : (
        <div style={{ marginTop: 16, padding: 16, border: "1px solid #ddd", borderRadius: 12 }}>
          <h2 style={{ marginTop: 0 }}>Préférences</h2>
          <ul>
            <li>
              <strong>Destination :</strong> {prefs.destination}
            </li>
            <li>
              <strong>Dates :</strong> {prefs.startDate} → {prefs.endDate}
            </li>
            <li>
              <strong>Style :</strong> {prefs.style || "—"}
            </li>
            <li>
              <strong>Activité :</strong> {prefs.activityLevel}/5
            </li>
            <li>
              <strong>Budget :</strong> {prefs.budget} €
            </li>
          </ul>

          <button onClick={handleGenerate} style={{ marginTop: 12 }}>
            Générer avec IA
          </button>

          {loading && <p>Génération en cours...</p>}
          {error && <p style={{ color: "red" }}>{error}</p>}
        </div>
      )}

      <hr style={{ margin: "24px 0" }} />

      {trip ? (
        <>
          <h2>Itinéraire généré</h2>
          <p style={{ opacity: 0.8 }}>{trip.summary}</p>

          {trip.days?.map((d) => (
            <div
              key={d.day}
              style={{ marginTop: 12, padding: 12, border: "1px solid #ddd", borderRadius: 12 }}
            >
              <h3>
                Jour {d.day} — {d.city ?? ""} ({d.date ?? ""})
              </h3>
              <p>
                <strong>Thème :</strong> {d.theme ?? "—"}
              </p>
              <p>
                <strong>Coût estimé :</strong> {d.estimatedDailyCost ?? "—"} €
              </p>

              <h4>Activités</h4>
              <ul>
                {(d.activities ?? []).map((a, idx) => (
                  <li key={idx}>
                    <strong>{a.title ?? "—"}</strong> — {a.type ?? "—"} — {a.estimatedCost ?? 0} €
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </>
      ) : (
        <>
          <h2>Itinéraire exemple (mock)</h2>
          {mockTrip.days.map((d) => (
            <div
              key={d.day}
              style={{ marginTop: 12, padding: 12, border: "1px solid #ddd", borderRadius: 12 }}
            >
              <h3>
                Jour {d.day} — {d.city} ({d.date})
              </h3>
              <ul>
                {d.activities.map((a, idx) => (
                  <li key={idx}>
                    {a.title} — {a.type}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </>
      )}
    </div>
  );
}