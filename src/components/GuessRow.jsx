import { ATTRIBUTES, formatAttributeValue } from "../data/entities";
import "./GuessRow.css";

export function GuessRow({ guess, isNew, isCorrect }) {
  // Défis bonus : pas d'attributs, juste bon / pas bon.
  if (!guess.result) {
    const verdict =
      isCorrect === undefined ? "" : isCorrect ? "guess-row--correct" : "guess-row--wrong";
    return (
      <div className={`guess-row guess-row--simple ${verdict} ${isNew ? "guess-row--new" : ""}`}>
        <div className="guess-name">
          <img
            className="guess-photo"
            src={guess.entity.photo}
            alt=""
          />
          <span>{guess.entity.name}</span>
        </div>
        {isCorrect !== undefined && (
          <span className="guess-row__verdict" aria-label={isCorrect ? "Correct" : "Incorrect"}>
            {isCorrect ? "✓" : "✗"}
          </span>
        )}
      </div>
    );
  }

  return (
    <div className={`guess-row ${isNew ? "guess-row--new" : ""}`}>
      <div className="guess-name">
        <img
          className="guess-photo"
          src={guess.entity.photo}
          alt=""
        />
        <span>{guess.entity.name}</span>
      </div>
      <div className="guess-cells">
        {guess.result.map((r, i) => {
          const attr = ATTRIBUTES.find((a) => a.key === r.key) || ATTRIBUTES[i];
          const display = formatAttributeValue(r.key, r.guessVal);

          return (
            <div
              key={r.key}
              className={`guess-cell guess-cell--${r.status}`}
              style={{ animationDelay: `${i * 80}ms` }}
            >
              <span className="guess-cell__label">{attr.label}</span>
              <span className="guess-cell__value">
                {display}
                {r.hint && (
                  <span
                    className="guess-cell__hint"
                    aria-label={r.hint === "↑" ? "plus haut" : "plus bas"}
                  >
                    {r.hint}
                  </span>
                )}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
