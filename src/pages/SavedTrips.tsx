import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  deleteTrip,
  loadSavedTrips,
  updateTripLabel,
  type SavedTrip,
} from "../lib/savedTrips";
import "./trip.css"; // ✅ on réutilise ton design Trip

function formatDateFR(iso: string) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString("fr-FR", { dateStyle: "medium", timeStyle: "short" });
}

export default function SavedTrips() {
  const navigate = useNavigate();
  const [items, setItems] = useState<SavedTrip[]>([]);

  useEffect(() => {
    setItems(loadSavedTrips());
  }, []);

  const count = useMemo(() => items.length, [items]);

  function refresh() {
    setItems(loadSavedTrips());
  }

  function handleOpen(t: SavedTrip) {
    localStorage.setItem("tripPreferences", JSON.stringify(t.preferences));
    localStorage.setItem("tripLastResult", JSON.stringify(t.trip)); // optionnel
    navigate("/trip");
  }

  function handleDelete(id: string) {
    deleteTrip(id);
    refresh();
  }

  function handleRename(id: string) {
    const label = prompt("Nouveau nom du voyage ?");
    if (!label) return;
    updateTripLabel(id, label);
    refresh();
  }

  return (
    <div className="tripPage">
      <div className="tripShell">
        <header className="tripHeader">
          <div>
            <h1 className="tripTitle">Mes voyages enregistrés</h1>
            <p className="tripSubtitle">{count} voyage{count > 1 ? "s" : ""}</p>
          </div>

          <div className="tripHeaderStats">
            <button className="tripBtnGhost" onClick={() => navigate("/")}>
              Accueil
            </button>
            <button className="tripBtnGhost" onClick={() => navigate("/trip")}>
              Voyage en cours
            </button>
          </div>
        </header>

        <div className="tripGrid">
          <section className="tripCard tripMain" style={{ gridColumn: "1 / -1" as any }}>
            <div className="cardTop">
              <h2>Historique</h2>
              <span className="softBadge">LocalStorage</span>
            </div>

            {items.length === 0 ? (
              <div className="stateBox">
                <div className="stateIcon" aria-hidden>
                  📌
                </div>
                <div>
                  <h3>Aucun voyage enregistré</h3>
                  <p>
                    Génère un voyage puis clique sur <strong>“Enregistrer ce voyage”</strong>.
                  </p>
                  <div className="footerActions">
                    <button className="tripBtnPrimary" onClick={() => navigate("/trip")}>
                      Aller à mon voyage
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="daysList">
                {items.map((t) => {
                  const title = t.label || t.preferences.destination || "Voyage";
                  const subtitle = `${t.preferences.destination} · ${t.preferences.startDate} → ${t.preferences.endDate} · ${t.preferences.budget} €`;
                  return (
                    <article key={t.id} className="dayCard">
                      <div className="dayHeader">
                        <div className="dayNumber">{title}</div>
                        <div className="dayCost">{formatDateFR(t.createdAt)}</div>
                      </div>

                      <h4 style={{ marginTop: 6 }}>{subtitle}</h4>

                      <ul style={{ marginTop: 8 }}>
                        <li>Style : {t.preferences.style || "—"}</li>
                        <li>Niveau activité : {t.preferences.activityLevel}/5</li>
                      </ul>

                      <div className="footerActions" style={{ marginTop: 12 }}>
                        <button className="tripBtnPrimary" onClick={() => handleOpen(t)}>
                          Ouvrir
                        </button>
                        <button className="tripBtnGhost" onClick={() => handleRename(t.id)}>
                          Renommer
                        </button>
                        <button className="tripBtnGhost" onClick={() => handleDelete(t.id)}>
                          Supprimer
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}