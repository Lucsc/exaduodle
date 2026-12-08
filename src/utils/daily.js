// ─── Helpers partagés pour tout ce qui dépend du « jour » ────────────────────
// Toutes les dates sont calculées en heure LOCALE : le défi change à minuit
// heure de Paris, pas à 1h/2h du matin (minuit UTC) comme avant.

const MS_PER_DAY = 1000 * 60 * 60 * 24;

/** Date du premier Exaduodle (sert à numéroter les défis : #1, #2, …). */
export const LAUNCH_DATE = new Date(2026, 5, 23); // 23 juin 2026

/** "2026-12-08" en heure locale (et non UTC comme toISOString()). */
export function getLocalDateKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/** Nombre de jours écoulés depuis le 1er janvier 1970, en heure locale. */
export function getLocalDayNumber(date = new Date()) {
  return Math.round(
    Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / MS_PER_DAY
  );
}

/**
 * N° du jour dans l'année (1er janvier = 1). Calculé sur les dates seules :
 * l'ancienne formule (différence en millisecondes) renvoyait la veille entre
 * minuit et 1h du matin à l'heure d'été.
 */
export function getDayOfYear(date = new Date()) {
  return getLocalDayNumber(date) - getLocalDayNumber(new Date(date.getFullYear(), 0, 0));
}

/** Numéro du défi affiché dans le partage (#1 le jour du lancement). */
export function getPuzzleNumber(date = new Date()) {
  return getLocalDayNumber(date) - getLocalDayNumber(LAUNCH_DATE) + 1;
}

/** Graine du jour, identique à l'ancienne formule des défis bonus. */
export function getDaySeed(date = new Date()) {
  return (date.getFullYear() * 1000 + getDayOfYear(date)) >>> 0;
}

/**
 * Générateur du jour pour un tirage donné (salt différent par tirage). Basé sur
 * le n° du jour, et bien mélangé : deux jours qui se suivent donnent des
 * tirages sans rapport, donc pas de cycle « tous les N jours ».
 */
export function createDayRandom(date, salt) {
  return createRandom((Math.imul(getLocalDayNumber(date), 0x9e3779b1) ^ salt) >>> 0);
}

export function lcgNext(s) {
  return ((s * 1664525 + 1013904223) & 0xffffffff) >>> 0;
}

/** Petit générateur pseudo-aléatoire déterministe (mulberry32). */
export function createRandom(seed) {
  let t = seed >>> 0;
  return () => {
    t = (t + 0x6d2b79f5) >>> 0;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

/** Mélange de Fisher-Yates reproductible : même graine → même ordre. */
export function shuffleWithSeed(arr, seed) {
  const a = [...arr];
  const random = createRandom(seed);
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function getYesterday(date = new Date()) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() - 1);
}

/** Millisecondes restantes avant le prochain minuit local. */
export function msUntilNextDay(date = new Date()) {
  const next = new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1);
  return next - date;
}
