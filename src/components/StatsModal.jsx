import { useEffect } from "react";
import { MAX_GUESSES } from "../data/entities";
import { getDisplayedStreak } from "../utils/stats";
import "./StatsModal.css";

export function StatsModal({ stats, onClose, highlight }) {
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const winRate = stats.played ? Math.round((stats.wins / stats.played) * 100) : 0;
  const maxCount = Math.max(1, ...Object.values(stats.distribution));
  const rows = Array.from({ length: MAX_GUESSES }, (_, i) => i + 1);

  return (
    <div className="info-overlay" onClick={onClose}>
      <div
        className="info-modal stats-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="stats-title"
        onClick={(e) => e.stopPropagation()}
      >
        <button className="info-modal__close" onClick={onClose} aria-label="Fermer">
          ✕
        </button>
        <h2 id="stats-title">Statistiques</h2>

        <div className="stats-grid">
          <div className="stats-grid__item">
            <span className="stats-grid__value">{stats.played}</span>
            <span className="stats-grid__label">Parties</span>
          </div>
          <div className="stats-grid__item">
            <span className="stats-grid__value">{winRate}%</span>
            <span className="stats-grid__label">Victoires</span>
          </div>
          <div className="stats-grid__item">
            <span className="stats-grid__value">{getDisplayedStreak(stats)}</span>
            <span className="stats-grid__label">Série 🔥</span>
          </div>
          <div className="stats-grid__item">
            <span className="stats-grid__value">{stats.maxStreak}</span>
            <span className="stats-grid__label">Record</span>
          </div>
        </div>

        <h3 className="stats-modal__subtitle">Nombre d&apos;essais</h3>
        {stats.wins === 0 ? (
          <p className="stats-modal__empty">Gagne ta première partie pour voir ta répartition.</p>
        ) : (
          <div className="stats-dist">
            {rows.map((n) => {
              const count = stats.distribution[n] || 0;
              return (
                <div key={n} className="stats-dist__row">
                  <span className="stats-dist__label">{n}</span>
                  <div
                    className={`stats-dist__bar ${highlight === n ? "stats-dist__bar--highlight" : ""}`}
                    style={{ width: `${Math.max(8, (count / maxCount) * 100)}%` }}
                  >
                    {count}
                  </div>
                </div>
              );
            })}
          </div>
        )}
        <p className="info-modal__footer">Les statistiques sont gardées dans ce navigateur.</p>
      </div>
    </div>
  );
}
