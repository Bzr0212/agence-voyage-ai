import { useEffect, useState } from "react";
import type { TripPreferences } from "../lib/types";

export default function Trip() {
  const [prefs, setPrefs] = useState<TripPreferences | null>(null);

  useEffect(() => {
    const raw = localStorage.getItem("tripPreferences");
    if (raw) setPrefs(JSON.parse(raw));
  }, []);

  return (
    <div style={{ maxWidth: 900, margin: "0 auto", padding: 24 }}>
      <h1>Mon Voyage</h1>

      {!prefs ? (
        <p>Aucune préférence trouvée. Retourne à l’accueil pour remplir le questionnaire.</p>
      ) : (
        <div style={{ marginTop: 16, padding: 16, border: "1px solid #ddd", borderRadius: 12 }}>
          <h2 style={{ marginTop: 0 }}>Préférences</h2>
          <ul>
            <li><strong>Destination :</strong> {prefs.destination}</li>
            <li><strong>Dates :</strong> {prefs.startDate} → {prefs.endDate}</li>
            <li><strong>Style :</strong> {prefs.style || "—"}</li>
            <li><strong>Activité :</strong> {prefs.activityLevel}/5</li>
            <li><strong>Budget :</strong> {prefs.budget} €</li>
          </ul>

          <p style={{ opacity: 0.8 }}>
            Prochaine étape : appeler l’API pour générer l’itinéraire en JSON.
          </p>
        </div>
      )}
    </div>
  );
}