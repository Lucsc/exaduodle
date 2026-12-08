import { useEffect } from "react";
import { ShareButton } from "./ShareButton";
import "./BonusSelector.css";

const CARDS = [
  {
    key: "zoom",
    icon: "🔍",
    title: "Trouve avec l'image",
    desc: "L'image démarre zoomée et se dévoile progressivement",
  },
  {
    key: "emoji",
    icon: "😊",
    title: "Trouve avec les emojis",
    desc: "Devine le collègue avec les emojis",
  },
  {
    key: "citation",
    icon: "💬",
    title: "Qui a dit ça ?",
    desc: "Retrouve l'auteur d'une phrase postée sur Teams",
  },
];

function StatusPill({ bonus }) {
  if (bonus.status === "won") {
    return (
      <span className="bonus-card__status bonus-card__status--won">
        ✓ Trouvé en {bonus.guessCount}
      </span>
    );
  }
  if (bonus.status === "lost") {
    return <span className="bonus-card__status bonus-card__status--lost">✗ Raté</span>;
  }
  if (bonus.guessCount > 0) {
    return <span className="bonus-card__status">En cours…</span>;
  }
  return null;
}

/**
 * bonuses : [{ key: "zoom" | "emoji" | "citation", status, guessCount, onSelect }]
 */
export function BonusSelector({ isOpen, onClose, bonuses, allDone, getShareText }) {
  useEffect(() => {
    if (!isOpen) return undefined;
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  const available = bonuses.filter((b) => b.status !== "unavailable");

  return (
    <div className="bonus-overlay" onClick={onClose}>
      <div
        className="bonus-modal"
        role="dialog"
        aria-modal="true"
        aria-label="Défis bonus"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          className="bonus-modal__close"
          onClick={onClose}
          aria-label="Fermer"
        >
          ✕
        </button>

        {allDone ? (
          <div className="bonus-modal__done">
            <div className="bonus-modal__done-icon">🎉</div>
            <h2>Bravo !</h2>
            <p>Tu as terminé tous les défis du jour.</p>
            <div className="bonus-modal__share">
              <ShareButton getText={getShareText} />
            </div>
            <p className="bonus-modal__done-subtitle">Reviens demain pour de nouveaux défis !</p>
          </div>
        ) : (
          <>
            <div className="bonus-modal__header">
              <h2>Défis bonus</h2>
              <p>Continue avec un défi supplémentaire</p>
            </div>

            <div className="bonus-grid">
              {available.map((bonus) => {
                const card = CARDS.find((c) => c.key === bonus.key);
                const done = bonus.status === "won" || bonus.status === "lost";
                return (
                  <button
                    key={bonus.key}
                    className={`bonus-card ${done ? "bonus-card--done" : ""}`}
                    onClick={bonus.onSelect}
                  >
                    <div className="bonus-card__icon">{card.icon}</div>
                    <div className="bonus-card__title">{card.title}</div>
                    <div className="bonus-card__desc">{card.desc}</div>
                    <StatusPill bonus={bonus} />
                  </button>
                );
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
