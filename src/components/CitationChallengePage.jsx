import { SearchInput } from "./SearchInput";
import { GuessRow } from "./GuessRow";
import { ActionFooter } from "./ActionFooter";
import {
  CITATION_MAX_GUESSES,
  formatCitationSource,
  getCitationHints,
} from "../data/citationChallenge";
import "./EmojiChallengePage.css";
import "./CitationChallengePage.css";

function plural(count, word) {
  return `${count} ${word}${count > 1 ? "s" : ""}`;
}

export function CitationChallengePage({
  citationChallenge,
  citationTarget,
  citationStatus,
  citationGuesses,
  citationInput,
  citationSuggestions,
  citationError,
  citationRevealedHints = [],
  onCitationInputChange,
  onCitationSubmit,
  onCitationSelect,
  onRevealHint,
  onBack,
}) {
  const header = (
    <header className="emoji-page__header">
      <button className="emoji-page__back" onClick={onBack} aria-label="Retour">
        ← Retour
      </button>
    </header>
  );

  if (!citationChallenge || !citationTarget) {
    return (
      <div className="emoji-page">
        {header}
        <main className="emoji-page__main">
          <div className="emoji-panel">
            <div className="emoji-modal__header">
              <p className="emoji-modal__eyebrow">Erreur</p>
              <h2>Impossible de charger le défi</h2>
              <p>Rafraîchis la page et réessaie.</p>
            </div>
          </div>
        </main>
      </div>
    );
  }

  const isComplete = citationStatus !== "playing";
  const remaining = CITATION_MAX_GUESSES - citationGuesses.length;
  const hints = getCitationHints(citationTarget);

  return (
    <div className="emoji-page">
      {header}

      <main className="emoji-page__main">
        <div className="emoji-panel">
          <div className="emoji-modal__header">
            <p className="emoji-modal__eyebrow">Round bonus</p>
            <h2>Qui a dit ça ?</h2>
            <p>
              Une vraie phrase postée sur Teams. Chaque mauvaise réponse débloque un indice (
              {CITATION_MAX_GUESSES} essais maximum).
            </p>
          </div>

          <figure className="citation-card">
            <blockquote className="citation-card__text">{citationChallenge.quote.text}</blockquote>
            <figcaption className="citation-card__author">
              —{" "}
              {isComplete ? (
                <>
                  <strong>{citationTarget.name}</strong>
                  <span className="citation-card__source">
                    , {formatCitationSource(citationChallenge.quote)}
                  </span>
                </>
              ) : (
                <span className="citation-card__mystery">???</span>
              )}
            </figcaption>
          </figure>

          <ul className="citation-hints" aria-label="Indices">
            {hints.map((hint, index) => {
              // Débloqué après index + 1 erreurs, mais visible seulement si
              // le joueur clique dessus (ou une fois le défi terminé).
              const unlocked = isComplete || citationGuesses.length > index;
              const revealed = isComplete || citationRevealedHints.includes(index);

              if (unlocked && !revealed) {
                return (
                  <li key={hint.label}>
                    <button
                      type="button"
                      className="citation-hint citation-hint--available"
                      onClick={() => onRevealHint?.(index)}
                      aria-label={`Révéler l'indice ${hint.label}`}
                    >
                      <span className="citation-hint__label">{hint.label}</span>
                      <span className="citation-hint__value">👆 Voir l’indice</span>
                    </button>
                  </li>
                );
              }

              return (
                <li
                  key={hint.label}
                  className={`citation-hint ${revealed ? "citation-hint--unlocked" : ""}`}
                >
                  <span className="citation-hint__label">{hint.label}</span>
                  <span className="citation-hint__value">
                    {revealed ? hint.value : `🔒 après ${plural(index + 1, "erreur")}`}
                  </span>
                </li>
              );
            })}
          </ul>

          <div className="emoji-stage__meta citation-meta">
            <span>
              {citationStatus === "playing"
                ? `${plural(remaining, "essai")} restant${remaining > 1 ? "s" : ""}`
                : citationStatus === "won"
                  ? "Trouvé !"
                  : `C'était ${citationTarget.name}`}
            </span>
          </div>

          {citationStatus === "playing" ? (
            <div className="emoji-modal__search">
              <SearchInput
                input={citationInput}
                suggestions={citationSuggestions}
                error={citationError}
                onInputChange={onCitationInputChange}
                onSubmit={onCitationSubmit}
                onSelect={onCitationSelect}
                disabled={false}
              />
            </div>
          ) : (
            <div className={`emoji-result emoji-result--${citationStatus}`}>
              <div className="emoji-result__photo-wrap">
                <img
                  className="emoji-result__photo"
                  src={citationTarget.photo}
                  alt={citationTarget.name}
                />
              </div>
              <h3>{citationStatus === "won" ? "Bravo !" : "Dommage…"}</h3>
              <p>
                {citationStatus === "won"
                  ? `Tu as reconnu ${citationTarget.name} en ${plural(citationGuesses.length, "essai")} !`
                  : `C'était ${citationTarget.name}.`}
              </p>
            </div>
          )}

          {citationGuesses.length > 0 && (
            <div className="emoji-guesses-section">
              <div className="emoji-guesses-list">
                {[...citationGuesses].reverse().map((guess, i) => (
                  <GuessRow
                    key={guess.entity.id}
                    guess={guess}
                    isNew={i === 0}
                    isCorrect={guess.entity.id === citationTarget.id}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </main>

      <ActionFooter showBackButton={true} onBack={onBack} />
    </div>
  );
}
