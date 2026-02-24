import { useEffect, useState } from "react";
import type { TripPreferences } from "../lib/types";
import type { TripPlan } from "../lib/tripSchema";
import { generateTrip } from "../lib/api";
import { buildTripPrompt } from "../lib/prompt";

export default function Trip() {
  const [prefs, setPrefs] = useState<TripPreferences | null>(null);
  const [trip, setTrip] = useState<TripPlan | null>(null);
  const [raw, setRaw] = useState<any>(null); // debug JSON brut
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const rawPrefs = localStorage.getItem("tripPreferences");
    if (!rawPrefs) return;
    try {
      setPrefs(JSON.parse(rawPrefs));
    } catch {
      setPrefs(null);
    }
  }, []);

  async function handleGenerate() {
    if (!prefs) return;

    setLoading(true);
    setError(null);

    try {
      const prompt = buildTripPrompt(prefs);
      const result = await generateTrip({ prompt, preferences: prefs });

      // Debug
      setRaw(result);

      // Si le JSON correspond à TripPlan, on le met dans trip
      setTrip(result as TripPlan);
    } catch (e) {
      console.error(e);
      setError("Erreur lors de la génération du voyage (API).");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ maxWidth: 1000, margin: "0 auto", padding: 24 }}>
      <h1>Mon Voyage</h1>

      {!prefs ? (
        <p>Aucune préférence trouvée. Retourne à l’accueil.</p>
      ) : (
        <div
          style={{
            marginTop: 16,
            padding: 16,
            border: "1px solid #ddd",
            borderRadius: 12,
          }}
        >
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

          <button onClick={handleGenerate} disabled={loading}>
            {loading ? "Génération..." : "Générer avec IA"}
          </button>

          {error && <p style={{ color: "red" }}>{error}</p>}
        </div>
      )}

      {/* Résultat */}
      {trip && (
        <>
          <hr style={{ margin: "24px 0" }} />
          <h2>Itinéraire (étape par étape)</h2>

          {trip.days.map((d) => (
            <div
              key={d.day}
              style={{
                marginTop: 12,
                padding: 12,
                border: "1px solid #ddd",
                borderRadius: 12,
              }}
            >
              <h3 style={{ marginTop: 0 }}>
                Jour {d.day} — {d.city} ({d.date})
              </h3>

              {d.lodgingSuggestion && (
                <p>
                  <strong>Logement :</strong> {d.lodgingSuggestion.area} (~
                  {d.lodgingSuggestion.pricePerNight}€/nuit)
                </p>
              )}

              <h4>Activités</h4>
              <ul>
                {d.activities.map((a, idx) => (
                  <li key={idx}>
                    <strong>{a.title}</strong> — {a.type} — {a.durationHours}h —{" "}
                    {a.estimatedCost}€
                    <br />
                    <small>
                      {a.location.name} ({a.location.lat}, {a.location.lng})
                    </small>
                  </li>
                ))}
              </ul>

              <h4>Transports</h4>
              <ul>
                {d.transports.map((t, idx) => (
                  <li key={idx}>
                    {t.from} → {t.to} ({t.mode}) — {t.distanceKm} km —{" "}
                    {t.durationMin} min — {t.estimatedCost}€
                  </li>
                ))}
              </ul>

              <p>
                <strong>Coût estimé du jour :</strong> {d.dayEstimatedCost}€
              </p>
            </div>
          ))}
        </>
      )}

      {/* Debug JSON brut (super utile au début) */}
      {raw && (
        <>
          <hr style={{ margin: "24px 0" }} />
          <details>
            <summary>Afficher le JSON brut (debug)</summary>
            <pre
              style={{
                marginTop: 12,
                padding: 12,
                background: "#f6f6f6",
                borderRadius: 12,
                overflowX: "auto",
              }}
            >
              {JSON.stringify(raw, null, 2)}
            </pre>
          </details>
        </>
      )}
    </div>
  );
}