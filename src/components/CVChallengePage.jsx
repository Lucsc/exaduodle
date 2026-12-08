import { SearchInput } from "./SearchInput";
import { GuessRow } from "./GuessRow";
import { ActionFooter } from "./ActionFooter";
import { getCVFields } from "../data/cvChallenge";
import "./CVChallengePage.css";

// ─── Sub-components ───────────────────────────────────────────────────────────

function RedactedBlock({ width = "100%", height = 13 }) {
  return (
    <span
      className="cv-redacted"
      style={{ width, height }}
    />
  );
}

function CVSection({ title, fields, revealedKeys }) {
  const sectionFields = fields.filter((f) => f.section === title);
  if (!sectionFields.length) return null;

  const hasAnyRevealed = sectionFields.some((f) => revealedKeys.has(f.key));
  if (!hasAnyRevealed) return null;

  return (
    <div className="cv-section">
      <div className="cv-section__title">{title}</div>
      <div className="cv-section__rows">
        {sectionFields.map((f) => (
          <div key={f.key} className="cv-section__row">
            <span className="cv-section__label">{f.label}</span>
            {revealedKeys.has(f.key) ? (
              <span className="cv-section__value">{f.value}</span>
            ) : (
              <RedactedBlock width={`${60 + ((f.key.length * 7) % 100)}px`} />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function CVTemplate({ entity, fields, revealedKeys }) {
  const allSections = [...new Set(fields.map((f) => f.section))];
  const revealedCount = revealedKeys.size;
  const total = fields.length + 2; // +2 for _name and _photo
  const pct = Math.round((revealedCount / total) * 100);

  const nameRevealed = revealedKeys.has("_name");
  const photoRevealed = revealedKeys.has("_photo");

  return (
    <div className="cv-template">
      {/* Progress bar at top */}
      <div className="cv-template__progress-track">
        <div className="cv-template__progress-fill" style={{ width: `${pct}%` }} />
      </div>

      {/* Pip bar */}
      <div className="cv-template__pips">
        {[...Array(total)].map((_, i) => (
          <div
            key={i}
            className={`cv-template__pip ${i < revealedCount ? "cv-template__pip--on" : ""}`}
          />
        ))}
      </div>

      {/* Identity header */}
      <div className="cv-identity">
        <div className={`cv-identity__avatar ${photoRevealed ? "cv-identity__avatar--revealed" : ""}`}>
          {photoRevealed ? (
            <img src={entity.photo} alt={entity.name} className="cv-identity__photo" />
          ) : "?"}
        </div>
        <div className="cv-identity__info">
          {nameRevealed ? (
            <span className="cv-identity__name">{entity.name}</span>
          ) : (
            <RedactedBlock width={160} height={16} />
          )}
          <div style={{ marginTop: 6 }}>
            <RedactedBlock width={110} height={11} />
          </div>
        </div>
      </div>

      {/* CV sections */}
      {allSections.map((s) => (
        <CVSection key={s} title={s} fields={fields} revealedKeys={revealedKeys} />
      ))}

      {revealedCount === 0 && (
        <div className="cv-template__empty">
          Lance le jeu pour révéler le premier indice…
        </div>
      )}
    </div>
  );
}

// ─── Main page ────────────────────────────────────────────────────────────────

export function CVChallengePage({
  cvChallenge,
  cvTarget,
  cvStatus,
  cvGuesses,
  cvRevealedCount,
  cvInput,
  cvSuggestions,
  cvError,
  onCVInputChange,
  onCVSubmit,
  onCVSelect,
  onBack,
}) {
  if (!cvChallenge) {
    return (
      <div className="cv-page">
        <header className="cv-page__header">
          <button className="cv-page__back" onClick={onBack} aria-label="Retour">
            ← Retour
          </button>
        </header>
        <main className="cv-page__main">
          <div className="cv-panel">
            <p className="cv-modal__eyebrow">Erreur</p>
            <h2>Impossible de charger le défi</h2>
          </div>
        </main>
      </div>
    );
  }

  if (!cvTarget) {
    return (
      <div className="cv-page">
        <header className="cv-page__header">
          <button className="cv-page__back" onClick={onBack} aria-label="Retour">
            ← Retour
          </button>
        </header>
        <main className="cv-page__main">
          <div className="cv-panel">
            <p className="cv-modal__eyebrow">Erreur</p>
            <h2>Cible introuvable</h2>
          </div>
        </main>
      </div>
    );
  }

  const fields = getCVFields(cvChallenge.entityId);
  const totalFields = cvChallenge.shuffledFieldKeys.length;
  const allFieldsRevealed = cvRevealedCount >= totalFields;

  // Build the set of revealed keys
  const revealedKeys = new Set([
    ...cvChallenge.shuffledFieldKeys.slice(0, cvRevealedCount),
    ...(cvStatus === "won" ? ["_name", "_photo"] : []),
  ]);

  return (
    <div className="cv-page">
      <header className="cv-page__header">
        <button className="cv-page__back" onClick={onBack} aria-label="Retour">
          ← Retour
        </button>
      </header>

      <main className="cv-page__main">
        <div className="cv-panel">
          <div className="cv-modal__header">
            <p className="cv-modal__eyebrow">Round bonus</p>
            <h2>CV Exaduo</h2>
            <p>Trouve à qui correspond le CV. Un nouvel indice se révèle à chaque essai.</p>
          </div>

          {/* CV template */}
          <div className="cv-stage">
            <CVTemplate
              entity={cvTarget}
              fields={fields}
              revealedKeys={revealedKeys}
            />
          </div>

          {/* Input or result */}
          {cvStatus === "playing" ? (
            <div className="cv-modal__search">
              {allFieldsRevealed && (
                <p className="cv-modal__all-revealed">
                  Tous les indices sont révélés — c&apos;est maintenant ou jamais !
                </p>
              )}
              <SearchInput
                input={cvInput}
                suggestions={cvSuggestions}
                error={cvError}
                onInputChange={onCVInputChange}
                onSubmit={onCVSubmit}
                onSelect={onCVSelect}
                disabled={false}
              />
            </div>
          ) : (
            <div className={`cv-result cv-result--${cvStatus}`}>
              {cvStatus === "won" && (
                <div className="cv-result__photo-wrap">
                  <img
                    className="cv-result__photo"
                    src={cvTarget.photo}
                    alt={cvTarget.name}
                  />
                </div>
              )}
              <h3>{cvStatus === "won" ? "Bravo !" : "Dommage…"}</h3>
              <p>
                {cvStatus === "won"
                  ? `Tu as trouvé en ${cvGuesses.length} essai${cvGuesses.length > 1 ? "s" : ""} !`
                  : `C'était ${cvTarget.name}.`}
              </p>
            </div>
          )}

          {/* Guess history */}
          {cvGuesses.length > 0 && (
            <div className="cv-guesses-section">
              <div className="cv-guesses-list">
                {[...cvGuesses].reverse().map((guess, i) => (
                  <GuessRow
                    key={guess.entity.id}
                    guess={guess}
                    isNew={i === 0}
                    isCorrect={guess.entity.id === cvTarget.id}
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
