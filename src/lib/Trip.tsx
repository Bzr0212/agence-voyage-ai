import { useEffect, useState } from "react";
import type { TripPreferences } from "../lib/types";
import type { TripPlan } from "../lib/tripSchema";
import { generateTrip } from "../lib/api";
import { buildTripPrompt } from "../lib/prompt";
import { mockTrip } from "../lib/mockTrip";

export default function Trip() {
  const [prefs, setPrefs] = useState<TripPreferences | null>(null);
  const [trip, setTrip] = useState<TripPlan | null>(null);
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
      const prompt = buildTripPrompt(prefs);

      const result = await generateTrip({ prompt });

      setTrip(result);
    } catch (err) {
      console.error(err);
      setError("Erreur lors de la génération du voyage.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ maxWidth: 900, margin: "0 auto", padding: 24 }}>
      <h1>Mon Voyage</h1>

      {!prefs ? (
        <p>
          Aucune préférence trouvée. Retourne à l’accueil pour remplir le
          questionnaire.
        </p>
      ) : (
        <>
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

            <button onClick={handleGenerate} style={{ marginTop: 12 }}>
              Générer avec IA
            </button>

            {loading && <p>Génération en cours...</p>}
            {error && <p style={{ color: "red" }}>{error}</p>}
          </div>
        </>
      )}

      <hr style={{ margin: "24px 0" }} />
    
      {trip && (
        <>
          <h2>Itinéraire généré</h2>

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
              <h3>
                Jour {d.day} — {d.city} ({d.date})
              </h3>

              {d.lodgingSuggestion && (
                <p>
                  <strong>Logement :</strong>{" "}
                  {d.lodgingSuggestion.area} (~
                  {d.lodgingSuggestion.pricePerNight}€/nuit)
                </p>
              )}

              <h4>Activités</h4>
              <ul>
                {d.activities.map((a, idx) => (
                  <li key={idx}>
                    <strong>{a.title}</strong> — {a.type} —{" "}
                    {a.durationHours}h — {a.estimatedCost}€
                    <br />
                    <small>
                      {a.location.name} ({a.location.lat},{" "}
                      {a.location.lng})
                    </small>
                  </li>
                ))}
              </ul>

              <h4>Transports</h4>
              <ul>
                {d.transports.map((t, idx) => (
                  <li key={idx}>
                    {t.from} → {t.to} ({t.mode}) —{" "}
                    {t.distanceKm} km — {t.durationMin} min —{" "}
                    {t.estimatedCost}€
                  </li>
                ))}
              </ul>

              <p>
                <strong>Coût estimé du jour :</strong>{" "}
                {d.dayEstimatedCost}€
              </p>
            </div>
          ))}
        </>
      )}

      {!trip && (
        <>
          <h2>Itinéraire exemple (mock)</h2>
          {mockTrip.days.map((d) => (
            <div
              key={d.day}
              style={{
                marginTop: 12,
                padding: 12,
                border: "1px solid #ddd",
                borderRadius: 12,
              }}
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