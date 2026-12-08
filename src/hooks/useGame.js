import { useEffect, useState } from "react";
import {
  ENTITIES,
  ATTRIBUTES,
  MAX_GUESSES,
  compareAttribute,
  findEntityByName,
  getDailyEntity,
  searchEntities,
} from "../data/entities";
import {
  createRandomZoomChallenge,
  isZoomChallengeValid,
} from "../data/zoom";
import {
  createRandomEmojiChallenge,
  isEmojiChallengeValid,
  repairEmojiChallenge,
} from "../data/emojiChallenge";
import {
  CITATION_MAX_GUESSES,
  createCitationChallenge,
  isCitationChallengeValid,
  refreshCitationChallenge,
} from "../data/citationChallenge";
import { getLocalDateKey, getPuzzleNumber, getYesterday } from "../utils/daily";
import { loadStats, recordResult } from "../utils/stats";

const STORAGE_KEY = "exaduodle_game_state_v1";
export const EMOJI_MAX_GUESSES = 6;

const NOT_FOUND_ERROR = "Collègue non trouvé. Sélectionne une suggestion.";
const ALREADY_GUESSED_ERROR = "Déjà deviné !";

function buildSuggestions(query, existingGuesses) {
  return searchEntities(
    query,
    existingGuesses.map((guess) => guess.entity.id)
  );
}

function createInitialState(savedState, target) {
  // Si la réponse du jour a changé (nouvelle version du jeu déployée en cours
  // de journée), on repart d'une partie vierge plutôt que d'afficher un
  // résultat incohérent.
  const sameTarget =
    savedState?.targetId === undefined || savedState.targetId === target.id;
  const mainState = sameTarget ? savedState : null;

  const hasValidSavedZoomChallenge = isZoomChallengeValid(
    savedState?.zoomChallenge,
    ENTITIES
  );
  const zoomChallenge = hasValidSavedZoomChallenge
    ? savedState.zoomChallenge
    : createRandomZoomChallenge(ENTITIES, [target.id]);

  // Chaque défi bonus vise un collègue différent.
  const hasValidSavedEmojiChallenge = isEmojiChallengeValid(
    savedState?.emojiChallenge,
    ENTITIES
  );
  const emojiChallenge = hasValidSavedEmojiChallenge
    ? repairEmojiChallenge(savedState.emojiChallenge)
    : createRandomEmojiChallenge(ENTITIES, [target.id, zoomChallenge?.entityId]);

  const hasValidSavedCitationChallenge = isCitationChallengeValid(
    savedState?.citationChallenge
  );
  const citationChallenge = hasValidSavedCitationChallenge
    ? refreshCitationChallenge(savedState.citationChallenge)
    : createCitationChallenge([
        target.id,
        zoomChallenge?.entityId,
        emojiChallenge?.entityId,
      ]);

  const bonusStatus = (hasValidSaved, challenge, savedStatus) => {
    if (hasValidSaved) return savedStatus || "playing";
    return challenge ? "playing" : "unavailable";
  };

  return {
    guesses: mainState?.guesses || [],
    gameStatus: mainState?.gameStatus || "playing",
    zoomGuesses: hasValidSavedZoomChallenge ? savedState?.zoomGuesses || [] : [],
    zoomStatus: bonusStatus(hasValidSavedZoomChallenge, zoomChallenge, savedState?.zoomStatus),
    zoomChallenge,
    emojiGuesses: hasValidSavedEmojiChallenge ? savedState?.emojiGuesses || [] : [],
    emojiStatus: bonusStatus(hasValidSavedEmojiChallenge, emojiChallenge, savedState?.emojiStatus),
    emojiChallenge,
    citationGuesses: hasValidSavedCitationChallenge ? savedState?.citationGuesses || [] : [],
    citationStatus: bonusStatus(
      hasValidSavedCitationChallenge,
      citationChallenge,
      savedState?.citationStatus
    ),
    citationChallenge,
    // Indices débloqués par les erreurs, mais affichés seulement si on clique.
    citationRevealedHints: hasValidSavedCitationChallenge
      ? savedState?.citationRevealedHints || []
      : [],
  };
}

function loadState(todayKey, target) {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved && saved.date === todayKey) return createInitialState(saved, target);
  } catch {
    // Sauvegarde illisible : on repart de zéro.
  }
  return createInitialState(null, target);
}

/**
 * Résout une saisie libre (touche Entrée sans suggestion) en collègue,
 * ou renvoie le message d'erreur à afficher.
 */
function resolveTypedGuess(input, existingGuesses) {
  const match = findEntityByName(input);
  if (!match) return { error: NOT_FOUND_ERROR };
  if (existingGuesses.some((guess) => guess.entity.id === match.id)) {
    return { error: ALREADY_GUESSED_ERROR };
  }
  return { match };
}

export function useGame() {
  const [todayKey] = useState(() => getLocalDateKey());
  const [target] = useState(() => getDailyEntity());
  const [yesterdayTarget] = useState(() => getDailyEntity(getYesterday()));
  const [puzzleNumber] = useState(() => getPuzzleNumber());
  const [saved] = useState(() => loadState(todayKey, target));

  const [guesses, setGuesses] = useState(saved.guesses);
  const [gameStatus, setGameStatus] = useState(saved.gameStatus); // playing | won | lost
  const [input, setInput] = useState("");
  const [error, setError] = useState("");
  const [stats, setStats] = useState(loadStats);

  const [zoomGuesses, setZoomGuesses] = useState(saved.zoomGuesses);
  const [zoomStatus, setZoomStatus] = useState(saved.zoomStatus);
  const [zoomChallenge] = useState(saved.zoomChallenge || null);
  const [zoomInput, setZoomInput] = useState("");
  const [zoomError, setZoomError] = useState("");

  const [emojiGuesses, setEmojiGuesses] = useState(saved.emojiGuesses);
  const [emojiStatus, setEmojiStatus] = useState(saved.emojiStatus);
  const [emojiChallenge] = useState(saved.emojiChallenge || null);
  const [emojiInput, setEmojiInput] = useState("");
  const [emojiError, setEmojiError] = useState("");

  const [citationGuesses, setCitationGuesses] = useState(saved.citationGuesses);
  const [citationStatus, setCitationStatus] = useState(saved.citationStatus);
  const [citationChallenge] = useState(saved.citationChallenge || null);
  const [citationRevealedHints, setCitationRevealedHints] = useState(saved.citationRevealedHints);
  const [citationInput, setCitationInput] = useState("");
  const [citationError, setCitationError] = useState("");

  const zoomTarget = ENTITIES.find((entity) => entity.id === zoomChallenge?.entityId) || null;
  const emojiTarget = ENTITIES.find((entity) => entity.id === emojiChallenge?.entityId) || null;
  const citationTarget =
    ENTITIES.find((entity) => entity.id === citationChallenge?.entityId) || null;

  // Persist state
  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          date: todayKey,
          targetId: target.id,
          guesses,
          gameStatus,
          zoomGuesses,
          zoomStatus,
          zoomChallenge,
          emojiGuesses,
          emojiStatus,
          emojiChallenge,
          citationGuesses,
          citationStatus,
          citationChallenge,
          citationRevealedHints,
        })
      );
    } catch {
      // Stockage indisponible (navigation privée…) : le jeu reste jouable.
    }
  }, [guesses, gameStatus, todayKey, target.id, zoomGuesses, zoomStatus, zoomChallenge, emojiGuesses, emojiStatus, emojiChallenge, citationGuesses, citationStatus, citationChallenge, citationRevealedHints]);

  // Enregistre la partie dans les statistiques une fois terminée.
  const finishGame = (status, guessCount) => {
    setGameStatus(status);
    setStats(recordResult(todayKey, { won: status === "won", guessCount }));
  };

  const suggestions = buildSuggestions(input, guesses);
  const zoomSuggestions = buildSuggestions(zoomInput, zoomGuesses);
  const emojiSuggestions = buildSuggestions(emojiInput, emojiGuesses);
  const citationSuggestions = buildSuggestions(citationInput, citationGuesses);

  // ── Défi principal ────────────────────────────────────────────────────────

  const submitGuess = (entity) => {
    if (gameStatus !== "playing") return;
    if (guesses.some((guess) => guess.entity.id === entity.id)) return;
    setError("");
    setInput("");

    const result = ATTRIBUTES.map(({ key }) => ({
      key,
      guessVal: entity[key],
      targetVal: target[key],
      ...compareAttribute(key, entity[key], target[key]),
    }));

    const newGuesses = [...guesses, { entity, result }];
    setGuesses(newGuesses);

    if (entity.id === target.id) {
      finishGame("won", newGuesses.length);
    } else if (newGuesses.length >= MAX_GUESSES) {
      finishGame("lost", newGuesses.length);
    }
  };

  const handleInputChange = (val) => {
    setInput(val);
    setError("");
  };

  const handleSubmit = () => {
    if (!input.trim()) return;
    const { match, error: submitError } = resolveTypedGuess(input, guesses);
    if (submitError) {
      setError(submitError);
      return;
    }
    submitGuess(match);
  };

  // ── Défi zoom ─────────────────────────────────────────────────────────────

  const submitZoomGuess = (entity) => {
    if (gameStatus === "playing" || zoomStatus !== "playing" || !zoomTarget) {
      return;
    }
    if (zoomGuesses.some((guess) => guess.entity.id === entity.id)) return;

    setZoomError("");
    setZoomInput("");

    const isCorrect = entity.id === zoomTarget.id;
    setZoomGuesses([...zoomGuesses, { entity, correct: isCorrect }]);

    if (isCorrect) {
      setZoomStatus("won");
    }
  };

  const handleZoomInputChange = (val) => {
    setZoomInput(val);
    setZoomError("");
  };

  const handleZoomSubmit = () => {
    if (!zoomInput.trim() || zoomStatus !== "playing") return;
    const { match, error: submitError } = resolveTypedGuess(zoomInput, zoomGuesses);
    if (submitError) {
      setZoomError(submitError);
      return;
    }
    submitZoomGuess(match);
  };

  // ── Défi emoji ────────────────────────────────────────────────────────────

  const handleEmojiInputChange = (val) => {
    setEmojiInput(val);
    setEmojiError("");
  };

  const submitEmojiGuess = (entity) => {
    if (gameStatus === "playing" || emojiStatus !== "playing" || !emojiTarget) {
      return;
    }
    if (emojiGuesses.some((guess) => guess.entity.id === entity.id)) return;

    setEmojiError("");
    setEmojiInput("");

    const isCorrect = entity.id === emojiTarget.id;
    const newGuesses = [...emojiGuesses, { entity, correct: isCorrect }];
    setEmojiGuesses(newGuesses);

    if (isCorrect) {
      setEmojiStatus("won");
      return;
    }

    if (newGuesses.length >= EMOJI_MAX_GUESSES) {
      setEmojiStatus("lost");
    }
  };

  const handleEmojiSubmit = () => {
    if (!emojiInput.trim() || emojiStatus !== "playing") return;
    const { match, error: submitError } = resolveTypedGuess(emojiInput, emojiGuesses);
    if (submitError) {
      setEmojiError(submitError);
      return;
    }
    submitEmojiGuess(match);
  };

  // ── Défi citation ─────────────────────────────────────────────────────────

  const handleCitationInputChange = (val) => {
    setCitationInput(val);
    setCitationError("");
  };

  const submitCitationGuess = (entity) => {
    if (gameStatus === "playing" || citationStatus !== "playing" || !citationTarget) {
      return;
    }
    if (citationGuesses.some((guess) => guess.entity.id === entity.id)) return;

    setCitationError("");
    setCitationInput("");

    const isCorrect = entity.id === citationTarget.id;
    const newGuesses = [...citationGuesses, { entity, correct: isCorrect }];
    setCitationGuesses(newGuesses);

    if (isCorrect) {
      setCitationStatus("won");
    } else if (newGuesses.length >= CITATION_MAX_GUESSES) {
      setCitationStatus("lost");
    }
  };

  // L'indice n°index se débloque après index + 1 erreurs.
  const revealCitationHint = (index) => {
    if (citationStatus !== "playing" || citationGuesses.length <= index) return;
    if (citationRevealedHints.includes(index)) return;
    setCitationRevealedHints([...citationRevealedHints, index]);
  };

  const handleCitationSubmit = () => {
    if (!citationInput.trim() || citationStatus !== "playing") return;
    const { match, error: submitError } = resolveTypedGuess(citationInput, citationGuesses);
    if (submitError) {
      setCitationError(submitError);
      return;
    }
    submitCitationGuess(match);
  };

  return {
    target,
    yesterdayTarget,
    puzzleNumber,
    stats,
    guesses,
    gameStatus,
    input,
    suggestions,
    error,
    handleInputChange,
    handleSubmit,
    submitGuess,
    zoomTarget,
    zoomGuesses,
    zoomStatus,
    zoomChallenge,
    zoomInput,
    zoomSuggestions,
    zoomError,
    handleZoomInputChange,
    handleZoomSubmit,
    submitZoomGuess,
    emojiTarget,
    emojiGuesses,
    emojiStatus,
    emojiChallenge,
    emojiInput,
    emojiSuggestions,
    emojiError,
    handleEmojiInputChange,
    handleEmojiSubmit,
    submitEmojiGuess,
    citationTarget,
    citationGuesses,
    citationStatus,
    citationChallenge,
    citationRevealedHints,
    revealCitationHint,
    citationInput,
    citationSuggestions,
    citationError,
    handleCitationInputChange,
    handleCitationSubmit,
    submitCitationGuess,
  };
}
