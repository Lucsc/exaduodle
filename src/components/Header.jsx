import { useEffect, useState } from "react";
import { MAX_GUESSES } from "../data/entities";
import { StatsModal } from "./StatsModal";
import "./Header.css";

export function Header({ stats, highlightGuessCount }) {
  const [openModal, setOpenModal] = useState(null); // null | "info" | "stats"
  const close = () => setOpenModal(null);

  useEffect(() => {
    if (openModal !== "info") return undefined;
    const onKey = (e) => e.key === "Escape" && setOpenModal(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [openModal]);

  return (
    <header className="header">
      <div className="header__logo">
        <div className="header__logo-mark">
          <img className="header__logo-img" src="favicon.svg" alt="Exaduo logo" />
        </div>
        <span className="header__title">Exaduodle</span>
      </div>

      <div className="header__actions">
        <button
          className="header__info-btn"
          onClick={() => setOpenModal("stats")}
          aria-label="Statistiques"
          title="Statistiques"
        >
          📊
        </button>
        <button
          className="header__info-btn"
          onClick={() => setOpenModal("info")}
          aria-label="Comment jouer"
          title="Comment jouer"
        >
          ?
        </button>
      </div>

      {openModal === "stats" && (
        <StatsModal stats={stats} onClose={close} highlight={highlightGuessCount} />
      )}

      {openModal === "info" && (
        <div className="info-overlay" onClick={close}>
          <div
            className="info-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="info-title"
            onClick={(e) => e.stopPropagation()}
          >
            <button className="info-modal__close" onClick={close} aria-label="Fermer">
              ✕
            </button>
            <h2 id="info-title">Comment jouer</h2>
            <p>
              Devine <strong>ton collègue Exaduo</strong> du jour en{" "}
              <strong>{MAX_GUESSES} tentatives maximum</strong>.
            </p>
            <ul>
              <li>Tape le nom d&apos;un collègue (les accents sont facultatifs)</li>
              <li>
                Les cases <span className="badge badge--correct">vertes</span> indiquent
                un attribut correct
              </li>
              <li>
                Les cases <span className="badge badge--wrong">grises</span> indiquent
                un attribut différent
              </li>
              <li>
                Les flèches <strong>↑ ↓</strong> t&apos;indiquent si la valeur est
                plus haute ou plus basse (taille, âge, salaire, année)
              </li>
              <li>Une fois le défi terminé, 3 défis bonus se débloquent : image, emojis et « Qui a dit ça ? »</li>
            </ul>
            <p className="info-modal__footer">
              Un nouveau défi chaque jour à minuit 🕛 — partage ton score dans Teams à la pause de 16h ☕
            </p>
          </div>
        </div>
      )}
    </header>
  );
}
