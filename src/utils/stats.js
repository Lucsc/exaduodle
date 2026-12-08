// Statistiques du joueur, stockées dans le navigateur (localStorage).
import { getLocalDateKey, getYesterday } from "./daily.js";

const STATS_KEY = "exaduodle_stats_v1";

export function createEmptyStats() {
  return {
    played: 0,
    wins: 0,
    currentStreak: 0,
    maxStreak: 0,
    distribution: {}, // { "3": 5 } → 5 victoires en 3 essais
    lastPlayedKey: null,
    lastWonKey: null,
  };
}

export function loadStats() {
  try {
    const saved = JSON.parse(localStorage.getItem(STATS_KEY));
    return saved ? { ...createEmptyStats(), ...saved } : createEmptyStats();
  } catch {
    return createEmptyStats();
  }
}

/**
 * Enregistre le résultat du défi principal. Idempotent : un même jour n'est
 * compté qu'une fois, même si l'effet React se déclenche plusieurs fois.
 */
export function recordResult(dayKey, { won, guessCount }, date = new Date()) {
  const stats = loadStats();
  if (stats.lastPlayedKey === dayKey) return stats;

  const yesterdayKey = getLocalDateKey(getYesterday(date));
  const next = {
    ...stats,
    played: stats.played + 1,
    lastPlayedKey: dayKey,
    distribution: { ...stats.distribution },
  };

  if (won) {
    next.wins = stats.wins + 1;
    next.currentStreak = stats.lastWonKey === yesterdayKey ? stats.currentStreak + 1 : 1;
    next.maxStreak = Math.max(stats.maxStreak, next.currentStreak);
    next.lastWonKey = dayKey;
    next.distribution[guessCount] = (next.distribution[guessCount] || 0) + 1;
  } else {
    next.currentStreak = 0;
  }

  try {
    localStorage.setItem(STATS_KEY, JSON.stringify(next));
  } catch {
    // Stockage plein ou désactivé : on n'empêche pas de jouer.
  }
  return next;
}

/** La série affichée retombe à 0 si on a sauté un jour. */
export function getDisplayedStreak(stats, date = new Date()) {
  const todayKey = getLocalDateKey(date);
  const yesterdayKey = getLocalDateKey(getYesterday(date));
  if (stats.lastWonKey === todayKey || stats.lastWonKey === yesterdayKey) {
    return stats.currentStreak;
  }
  return 0;
}
