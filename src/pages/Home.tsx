import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import type { TripPreferences } from "../lib/types";
import "./home.css";

const PRESET_STYLES = [ "Culture",  "Gastronomie",  "Nature",  "Plage",  "Musées",  "Road trip",  "Randonnée",  "Ville",  "Détente",  "Aventure", "Famille",  "Couple",  "Luxe", ];

function normalizeList(styleStr: string) {
  return styleStr
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

function unique(list: string[]) {
  return Array.from(new Set(list));
}

function formatDateFR(dateStr: string) {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;

  return d.toLocaleDateString("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export default function Home() {
  const navigate = useNavigate();

  const [form, setForm] = useState<TripPreferences>(() => {
    const saved = localStorage.getItem("tripPreferencesDraft");
    if (saved) {
      try {
        return JSON.parse(saved) as TripPreferences;
      } catch {
        // ignore JSON parse error and fallback to defaults
      }
    }

    return {
      destination: "",
      startDate: "",
      endDate: "",
      style: "",
      activityLevel: 3,
      budget: 1200,
    };
  });

  const [error, setError] = useState<string>("");
  const [customStyle, setCustomStyle] = useState("");

  const selectedStyles = useMemo(() => normalizeList(form.style), [form.style]);

  function update<K extends keyof TripPreferences>(key: K, value: TripPreferences[K]) {
    setForm((prev) => {
      const next = { ...prev, [key]: value };
      localStorage.setItem("tripPreferencesDraft", JSON.stringify(next));
      return next;
    });
  }

  function toggleStyle(tag: string) {
    const current = normalizeList(form.style);
    const isActive = current.includes(tag);
    const next = isActive ? current.filter((t) => t !== tag) : unique([...current, tag]);
    update("style", next.join(", "));
  }

  function addCustomStyle() {
    const val = customStyle.trim();
    if (!val) return;

    const current = normalizeList(form.style);
    if (!current.includes(val)) {
      update("style", unique([...current, val]).join(", "));
    }

    setCustomStyle("");
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!form.destination.trim()) {
      setError("Ajoute une destination.");
      return;
    }

    if (!form.startDate || !form.endDate) {
      setError("Ajoute des dates.");
      return;
    }

    if (form.endDate < form.startDate) {
      setError("La date de fin doit être après la date de début.");
      return;
    }

    localStorage.setItem("tripPreferences", JSON.stringify(form));
    localStorage.removeItem("tripPreferencesDraft");
    navigate("/trip");
  }

  const previewTitle = form.destination.trim() ? form.destination : "Ta destination";

  const previewDateText =
    form.startDate && form.endDate
      ? `Du ${formatDateFR(form.startDate)} au ${formatDateFR(form.endDate)}`
      : "Choisis des dates pour estimer la durée";

  return (
    <div className="page">
      <div className="shell">
        <header className="hero">
          <div className="heroBadge" aria-hidden>
            ✈︎
          </div>

          <div>
            <h1 className="heroTitle">Agence de voyage IA</h1>
          </div>
        </header>

        <div className="grid">
          <section className="card">
            <div className="cardHead">
              <h2 className="cardTitle">Préférences</h2>
            </div>

            <form onSubmit={handleSubmit} className="form">
              <div className="field">
                <label className="label">Destination</label>
                <input
                  className="input"
                  value={form.destination}
                  onChange={(e) => update("destination", e.target.value)}
                  placeholder="Ex: Lisbonne, Tokyo, Corse..."
                />
              </div>

              <div className="row2">
                <div className="field">
                  <label className="label">Date de début</label>
                  <input
                    className="input"
                    type="date"
                    value={form.startDate}
                    onChange={(e) => update("startDate", e.target.value)}
                  />
                </div>

                <div className="field">
                  <label className="label">Date de fin</label>
                  <input
                    className="input"
                    type="date"
                    value={form.endDate}
                    onChange={(e) => update("endDate", e.target.value)}
                  />
                </div>
              </div>

              <div className="field">
                <label className="label">Style (mots-clés)</label>

                <div className="chips">
                  {PRESET_STYLES.map((tag) => {
                    const active = selectedStyles.includes(tag);

                    return (
                      <button
                        key={tag}
                        type="button"
                        className={`chip ${active ? "active" : ""}`}
                        onClick={() => toggleStyle(tag)}
                        aria-pressed={active}
                      >
                        {tag}
                      </button>
                    );
                  })}
                </div>

                <div className="addTag">
                  <input
                    className="input"
                    value={customStyle}
                    onChange={(e) => setCustomStyle(e.target.value)}
                    placeholder="Ajouter un mot-clé (ex: snorkeling)"
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addCustomStyle();
                      }
                    }}
                  />

                  <button type="button" className="btnSecondary" onClick={addCustomStyle}>
                    Ajouter
                  </button>
                </div>

                {selectedStyles.length > 0 && (
                  <div className="selected">
                    {selectedStyles.map((tag) => (
                      <span key={tag} className="tag">
                        {tag}
                        <button
                          type="button"
                          className="tagX"
                          onClick={() => toggleStyle(tag)}
                          aria-label={`Retirer ${tag}`}
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="row2">
                <div className="field">
                  <label className="label">
                    Niveau d’activité <span className="muted">{form.activityLevel}/5</span>
                  </label>

                  <input
                    className="range"
                    type="range"
                    min={0}
                    max={5}
                    step={1}
                    value={form.activityLevel}
                    onChange={(e) => update("activityLevel", Number(e.target.value))}
                  />
                </div>

                <div className="field">
                  <label className="label">Budget (€)</label>
                  <input
                    className="input"
                    type="number"
                    min={100}
                    step={50}
                    value={form.budget}
                    onChange={(e) => update("budget", Number(e.target.value))}
                  />
                </div>
              </div>

              {error && <div className="error">{error}</div>}

              <button className="btnPrimary" type="submit">
                Générer mon voyage
              </button>
            </form>
          </section>

          <aside className="card preview">
            <div className="cardHead">
              <h2 className="cardTitle">Aperçu</h2>
            </div>

            <div className="previewBox">
              <h3 className="previewTitle">{previewTitle}</h3>
              <p className="previewSub">{previewDateText}</p>

              <div className="miniStats">
                <div className="miniStat">
                  <div className="miniLabel">Budget</div>
                  <div className="miniValue">{Number(form.budget || 0).toLocaleString("fr-FR")} €</div>
                </div>

                <div className="miniStat">
                  <div className="miniLabel">Activité</div>
                  <div className="miniValue">{form.activityLevel}/5</div>
                </div>
              </div>

              <div className="previewTags">
                {selectedStyles.length > 0 ? (
                  selectedStyles.slice(0, 6).map((tag) => (
                    <span key={tag} className="pillTag">
                      {tag}
                    </span>
                  ))
                ) : (
                  <div className="skeletonTags" aria-hidden>
                    <span />
                    <span />
                    <span />
                  </div>
                )}
              </div>

              <div className="hint">
                Astuce : tes choix sont gardés automatiquement pendant que tu remplis.
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}