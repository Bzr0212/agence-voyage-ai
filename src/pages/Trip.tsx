import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import type { TripPreferences } from "../lib/types";
import "./trip.css";

type TripDay = {
  day: number;
  title: string;
  activities: string[];
  estimatedCost?: number;
};

type TripApiResponse = {
  summary?: string;
  days?: TripDay[];
  budgetEstimate?: number;
  tips?: string[];
  raw?: unknown;
};

function parseStoredPreferences(): TripPreferences | null {
  const raw = localStorage.getItem("tripPreferences");
  if (!raw) return null;

  try {
    return JSON.parse(raw) as TripPreferences;
  } catch {
    return null;
  }
}

function formatDateFR(dateStr?: string) {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;

  return d.toLocaleDateString("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function getTripDaysCount(startDate?: string, endDate?: string) {
  if (!startDate || !endDate) return null;
  const start = new Date(startDate);
  const end = new Date(endDate);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return null;

  const diff = end.getTime() - start.getTime();
  if (diff < 0) return null;

  return Math.floor(diff / (1000 * 60 * 60 * 24)) + 1;
}

function styleToTags(style?: string) {
  if (!style) return [];
  return style
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

function budgetBadgeLabel(budget: number) {
  if (budget < 800) return "Budget léger";
  if (budget < 1800) return "Budget moyen";
  return "Budget confort";
}

export default function Trip() {
  const navigate = useNavigate();

  const prefs = useMemo(() => parseStoredPreferences(), []);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>("");
  const [trip, setTrip] = useState<TripApiResponse | null>(null);

  if (!prefs) {
    return (
      <div className="tripPage">
        <div className="tripShell">
          <div className="emptyState">
            <h1 className="tripTitle">Mon voyage</h1>
            <p className="tripMuted">Aucune préférence trouvée. Reviens à l’accueil pour remplir le formulaire.</p>
            <button className="tripBtnPrimary" onClick={() => navigate("/")}>
              Retour à l’accueil
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Après ce guard, prefs n'est plus null
  const safePrefs = prefs;

  const styleTags = styleToTags(safePrefs.style);
  const daysCount = getTripDaysCount(safePrefs.startDate, safePrefs.endDate);

  async function generateTrip() {
    setLoading(true);
    setError("");

    try {
      // TODO: brancher ton vrai backend Express ici
      // Exemple:
      // const res = await fetch("http://localhost:3001/api/trip", {
      //   method: "POST",
      //   headers: { "Content-Type": "application/json" },
      //   body: JSON.stringify({ preferences: safePrefs }),
      // });
      //
      // if (!res.ok) throw new Error("API error");
      // const data = (await res.json()) as TripApiResponse;
      // setTrip(data);

      // MOCK visuel temporaire pour tester l'UI (remplace quand l'API est branchée)
      await new Promise((r) => setTimeout(r, 900));

      const mock: TripApiResponse = {
        summary: `Séjour ${daysCount ?? 4} jours orienté ${
          styleTags.slice(0, 2).join(" + ") || "découverte"
        } avec un rythme ${safePrefs.activityLevel}/5.`,
        budgetEstimate: safePrefs.budget,
        days: [
          {
            day: 1,
            title: "Arrivée & découverte du centre",
            activities: [
              "Installation et repérage du quartier",
              "Déjeuner local",
              "Balade de fin de journée",
            ],
            estimatedCost: 120,
          },
          {
            day: 2,
            title: "Journée culture & gastronomie",
            activities: ["Visite d’un lieu emblématique", "Pause café", "Dîner typique"],
            estimatedCost: 160,
          },
          {
            day: 3,
            title: "Nature / détente",
            activities: ["Excursion nature", "Temps libre", "Coucher de soleil"],
            estimatedCost: 140,
          },
        ],
        tips: ["Réserver les activités populaires à l’avance", "Prévoir une marge de 10-15% sur le budget"],
      };

      setTrip(mock);
    } catch {
      setTrip(null);
      setError("Erreur lors de la génération du voyage (API).");
    } finally {
      setLoading(false);
    }
  }

  function resetTrip() {
    setTrip(null);
    setError("");
  }

  function editPreferences() {
    navigate("/");
  }

  return (
    <div className="tripPage">
      <div className="tripShell">
        {/* Header */}
        <header className="tripHeader">
          <div>
            <h1 className="tripTitle">Mon Voyage</h1>
            <p className="tripSubtitle">
              {safePrefs.destination || "Destination"}{" "}
              {safePrefs.startDate && safePrefs.endDate
                ? `· ${formatDateFR(safePrefs.startDate)} → ${formatDateFR(safePrefs.endDate)}`
                : ""}
            </p>
          </div>

          <div className="tripHeaderStats">
            <div className="headerStat">
              <span>Budget</span>
              <strong>{Number(safePrefs.budget || 0).toLocaleString("fr-FR")} €</strong>
            </div>
            <div className="headerStat">
              <span>Activité</span>
              <strong>{safePrefs.activityLevel}/5</strong>
            </div>
            <div className="headerStat">
              <span>Durée</span>
              <strong>{daysCount ? `${daysCount} j` : "—"}</strong>
            </div>
          </div>
        </header>

        {/* Layout */}
        <div className="tripGrid">
          {/* Colonne gauche */}
          <aside className="tripCard tripSidebar">
            <div className="cardTop">
              <h2>Préférences</h2>
              <span className="softBadge">Récap</span>
            </div>

            <dl className="tripMeta">
              <div className="tripMetaRow">
                <dt>Destination</dt>
                <dd>{safePrefs.destination || "—"}</dd>
              </div>
              <div className="tripMetaRow">
                <dt>Dates</dt>
                <dd>
                  {safePrefs.startDate && safePrefs.endDate
                    ? `${formatDateFR(safePrefs.startDate)} → ${formatDateFR(safePrefs.endDate)}`
                    : "—"}
                </dd>
              </div>
              <div className="tripMetaRow">
                <dt>Style</dt>
                <dd>{safePrefs.style || "—"}</dd>
              </div>
              <div className="tripMetaRow">
                <dt>Activité</dt>
                <dd>{safePrefs.activityLevel}/5</dd>
              </div>
              <div className="tripMetaRow">
                <dt>Budget</dt>
                <dd>{Number(safePrefs.budget || 0).toLocaleString("fr-FR")} €</dd>
              </div>
            </dl>

            <div className="tagWrap">
              <span className="tagPill">{budgetBadgeLabel(Number(safePrefs.budget || 0))}</span>
              <span className="tagPill">Niveau {safePrefs.activityLevel}/5</span>
              {styleTags.slice(0, 6).map((tag) => (
                <span key={tag} className="tagPill">
                  {tag}
                </span>
              ))}
            </div>

            <div className="actionsStack">
              <button className="tripBtnPrimary" onClick={generateTrip} disabled={loading}>
                {loading ? "Génération..." : "Générer avec IA"}
              </button>

              <div className="actionsRow">
                <button className="tripBtnGhost" onClick={resetTrip} disabled={loading}>
                  Réinitialiser
                </button>
                <button className="tripBtnGhost" onClick={editPreferences} disabled={loading}>
                  Modifier mes choix
                </button>
              </div>
            </div>

            {error && <div className="tripError">{error}</div>}

            <p className="tripHint">Astuce : on gardera ici aussi le bouton “Régénérer” + “Ajuster budget”.</p>
          </aside>

          {/* Colonne droite */}
          <section className="tripCard tripMain">
            <div className="cardTop">
              <h2>Itinéraire</h2>
              <span className="softBadge">{trip ? "Généré" : "En attente"}</span>
            </div>

            {!trip && !loading && !error && (
              <div className="stateBox">
                <div className="stateIcon" aria-hidden>
                  ✨
                </div>
                <div>
                  <h3>Prête à générer ton voyage</h3>
                  <p>
                    Clique sur <strong>“Générer avec IA”</strong> pour créer un itinéraire jour par jour avec
                    activités et budget estimatif.
                  </p>
                </div>
              </div>
            )}

            {loading && (
              <div className="loadingWrap" aria-live="polite">
                <div className="skeleton skeletonLg" />
                <div className="skeleton skeletonMd" />
                <div className="skeletonGrid">
                  <div className="skeleton cardSkel" />
                  <div className="skeleton cardSkel" />
                  <div className="skeleton cardSkel" />
                </div>
              </div>
            )}

            {trip && (
              <div className="tripResult">
                {trip.summary && (
                  <div className="summaryCard">
                    <h3>Résumé IA</h3>
                    <p>{trip.summary}</p>
                    <div className="summaryStats">
                      <div>
                        <span>Budget cible</span>
                        <strong>{Number(safePrefs.budget || 0).toLocaleString("fr-FR")} €</strong>
                      </div>
                      <div>
                        <span>Budget estimé</span>
                        <strong>
                          {Number(trip.budgetEstimate ?? safePrefs.budget ?? 0).toLocaleString("fr-FR")} €
                        </strong>
                      </div>
                    </div>
                  </div>
                )}

                {trip.days?.length ? (
                  <div className="daysList">
                    {trip.days.map((day) => (
                      <article key={day.day} className="dayCard">
                        <div className="dayHeader">
                          <div className="dayNumber">Jour {day.day}</div>
                          {typeof day.estimatedCost === "number" && (
                            <div className="dayCost">~ {day.estimatedCost} €</div>
                          )}
                        </div>

                        <h4>{day.title}</h4>

                        <ul>
                          {day.activities.map((activity, idx) => (
                            <li key={`${day.day}-${idx}`}>{activity}</li>
                          ))}
                        </ul>
                      </article>
                    ))}
                  </div>
                ) : null}

                {trip.tips?.length ? (
                  <div className="tipsCard">
                    <h3>Conseils</h3>
                    <ul>
                      {trip.tips.map((tip, i) => (
                        <li key={i}>{tip}</li>
                      ))}
                    </ul>
                  </div>
                ) : null}

                <div className="footerActions">
                  <button className="tripBtnGhost" onClick={generateTrip} disabled={loading}>
                    Régénérer
                  </button>
                  <button className="tripBtnGhost" onClick={editPreferences} disabled={loading}>
                    Ajuster mes critères
                  </button>
                </div>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}