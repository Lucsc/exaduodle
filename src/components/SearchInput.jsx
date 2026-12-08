import { useEffect, useRef, useState } from "react";
import "./SearchInput.css";

export function SearchInput({ input, suggestions, error, onInputChange, onSubmit, onSelect, disabled }) {
  const inputRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(-1);

  useEffect(() => {
    if (!disabled) inputRef.current?.focus();
  }, [disabled]);

  const handleChange = (value) => {
    // On remet la sélection à zéro quand le texte change (et non à chaque
    // rendu : avant, les flèches ↑ ↓ étaient annulées immédiatement).
    setActiveIndex(-1);
    onInputChange(value);
  };

  const select = (entity) => {
    setActiveIndex(-1);
    onSelect(entity);
  };

  // Entrée ou bouton « Deviner » : suggestion surlignée, sinon la première,
  // sinon on tente le texte tapé tel quel.
  const submit = () => {
    if (activeIndex >= 0 && suggestions[activeIndex]) {
      select(suggestions[activeIndex]);
    } else if (suggestions.length > 0) {
      select(suggestions[0]);
    } else {
      onSubmit();
    }
  };

  const handleKey = (e) => {
    if (suggestions.length > 0) {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setActiveIndex((i) => (i < suggestions.length - 1 ? i + 1 : 0));
        return;
      }
      if (e.key === "ArrowUp") {
        e.preventDefault();
        setActiveIndex((i) => (i > 0 ? i - 1 : suggestions.length - 1));
        return;
      }
    }
    if (e.key === "Escape") {
      handleChange("");
      return;
    }
    if (e.key === "Enter") {
      e.preventDefault();
      submit();
    }
  };

  return (
    <div className="search-wrapper">
      <div className="search-bar">
        <input
          ref={inputRef}
          type="text"
          className="search-input"
          placeholder="Tape le nom d'un collègue…"
          value={input}
          onChange={(e) => handleChange(e.target.value)}
          onKeyDown={handleKey}
          disabled={disabled}
          autoComplete="off"
          spellCheck={false}
          role="combobox"
          aria-expanded={suggestions.length > 0}
          aria-controls="suggestions-list"
          aria-autocomplete="list"
          aria-activedescendant={activeIndex >= 0 ? `suggestion-${activeIndex}` : undefined}
        />
        <button
          className="search-btn"
          onClick={submit}
          disabled={disabled || !input.trim()}
        >
          Deviner
        </button>
      </div>

      {error && <p className="search-error" role="alert">{error}</p>}

      {suggestions.length > 0 && (
        <ul className="suggestions" role="listbox" id="suggestions-list">
          {suggestions.map((s, i) => (
            <li key={s.id} id={`suggestion-${i}`} role="option" aria-selected={i === activeIndex}>
              <button
                className={`suggestion-item${i === activeIndex ? " suggestion-item--active" : ""}`}
                onClick={() => select(s)}
                onMouseEnter={() => setActiveIndex(i)}
                tabIndex={-1}
              >
                <img className="suggestion-photo" src={s.photo} alt="" />
                <span>{s.name}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
