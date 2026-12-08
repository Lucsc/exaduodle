import { ENTITIES, getDailyEntity } from "./entities.js";
import { buildZoomChallenge, createLegacyZoomChallenge, getZoomCandidates } from "./zoom.js";
import {
  buildEmojiChallenge,
  createLegacyEmojiChallenge,
  getEmojiCandidates,
} from "./emojiChallenge.js";
import { CITATION_START, getCitationCandidates, getCitationQuotes } from "./citationChallenge.js";
import { createDayRandom, createRandom, getDaySeed, getLocalDayNumber } from "../utils/daily.js";

// ─── Tirage des trois défis bonus (zoom, emojis, « Qui a dit ça ? ») ─────────
// On rejoue les jours depuis CITATION_START en comptant, pour chaque bonus,
// combien de fois chacun est passé. Chaque jour, le collègue est tiré au
// hasard (graine du jour) parmi les moins « passés » de ce bonus, sans
// reprendre celui de la veille ni quelqu'un déjà pris ce jour-là (réponse du
// jour, autre bonus). Résultat : tout le monde passe autant, jamais deux jours
// de suite, et aucun cycle repérable (« tous les 6 jours, c'est X »).
//
// Tout dépend seulement de la date : même tirage pour tout le monde.

// Jour où ce tirage remplace l'ancienne formule du zoom et des emojis. Avant,
// on garde l'ancienne pour ne pas changer des défis déjà joués : à mettre au
// LENDEMAIN de la mise en ligne (si on déploie le 10, mettre le 11).
export const BONUS_DRAW_START = new Date(2026, 11, 9); // 9 décembre 2026

const ZOOM_SALT = 0x2f00d;
const EMOJI_SALT = 0xe3071;
const FALLBACK_SALT = 0xfa11;

const ZOOM_CANDIDATES = getZoomCandidates(ENTITIES);
const EMOJI_CANDIDATES = getEmojiCandidates(ENTITIES);
const CITATION_CANDIDATES = getCitationCandidates(ENTITIES);

const START_DAY = getLocalDayNumber(CITATION_START);
const BONUS_DRAW_DAY = getLocalDayNumber(BONUS_DRAW_START);

function createTallies() {
  const tally = () => ({ counts: new Map(), previousId: null });
  return { zoom: tally(), emoji: tally(), citation: tally() };
}

const timesShown = (tally, id) => tally.counts.get(id) || 0;

function record(tally, id) {
  if (id != null) tally.counts.set(id, timesShown(tally, id) + 1);
  tally.previousId = id ?? null;
}

/** L'un des moins passés parmi les candidats libres aujourd'hui, sauf celui de la veille. */
function pickLeastShown(candidates, excludedIds, tally, random) {
  let pool = candidates.filter((entity) => !excludedIds.includes(entity.id));
  if (pool.length > 1) pool = pool.filter((entity) => entity.id !== tally.previousId);
  if (pool.length === 0) return null;

  const fewest = Math.min(...pool.map((entity) => timesShown(tally, entity.id)));
  const leastShown = pool.filter((entity) => timesShown(tally, entity.id) === fewest);
  return leastShown[Math.floor(random() * leastShown.length)];
}

function drawDay(date, tallies) {
  const target = getDailyEntity(date);
  const legacy = getLocalDayNumber(date) < BONUS_DRAW_DAY;

  let zoom;
  if (legacy) {
    zoom = createLegacyZoomChallenge(ENTITIES, [target.id], date);
  } else {
    const random = createDayRandom(date, ZOOM_SALT);
    const entity = pickLeastShown(ZOOM_CANDIDATES, [target.id], tallies.zoom, random);
    // Photo suivante du collègue à chaque passage.
    zoom = entity ? buildZoomChallenge(entity.id, timesShown(tallies.zoom, entity.id), random) : null;
  }
  record(tallies.zoom, zoom?.entityId);

  let emoji;
  if (legacy) {
    emoji = createLegacyEmojiChallenge(ENTITIES, [target.id, zoom?.entityId], date);
  } else {
    const random = createDayRandom(date, EMOJI_SALT);
    const entity = pickLeastShown(EMOJI_CANDIDATES, [target.id, zoom?.entityId], tallies.emoji, random);
    emoji = entity ? buildEmojiChallenge(entity.id) : null;
  }
  record(tallies.emoji, emoji?.entityId);

  // Graine d'origine du défi citation (lancé le 8 décembre) : ne pas la changer.
  const citationRandom = createRandom((getDaySeed(date) * 11 + 0xc17a) >>> 0);
  const author = pickLeastShown(
    CITATION_CANDIDATES,
    [target.id, zoom?.entityId, emoji?.entityId],
    tallies.citation,
    citationRandom
  );
  let citation = null;
  if (author) {
    // Citation suivante du collègue à chaque passage.
    const quotes = getCitationQuotes(author.id);
    citation = { entityId: author.id, quote: quotes[timesShown(tallies.citation, author.id) % quotes.length] };
  }
  record(tallies.citation, citation?.entityId);

  return { target, zoom, emoji, citation };
}

// Les jours déjà rejoués sont gardés : on ne refait le calcul qu'une fois.
const draws = new Map();
const replay = { day: START_DAY - 1, tallies: createTallies() };

function dateOfDay(dayNumber) {
  return new Date(
    CITATION_START.getFullYear(),
    CITATION_START.getMonth(),
    CITATION_START.getDate() + (dayNumber - START_DAY)
  );
}

/** Les trois défis bonus de ce jour-là (identiques pour tout le monde). */
export function getBonusDraws(date = new Date()) {
  const day = getLocalDayNumber(date);
  if (day < START_DAY) {
    // Date antérieure au lancement (horloge déréglée…) : tirage sans historique.
    return drawDay(date, createTallies());
  }
  while (replay.day < day) {
    replay.day += 1;
    draws.set(replay.day, drawDay(dateOfDay(replay.day), replay.tallies));
  }
  return draws.get(day);
}

// Cas rare : une partie sauvegardée par une ancienne version du jeu a déjà
// pris le collègue du tirage pour un autre défi. On en prend un autre, libre.
function pickFallback(candidates, excludedIds, date, salt) {
  const pool = candidates.filter((entity) => !excludedIds.includes(entity.id));
  if (pool.length === 0) return null;
  const random = createDayRandom(date, salt ^ FALLBACK_SALT);
  return { entity: pool[Math.floor(random() * pool.length)], random };
}

/** excludedIds : collègues déjà pris aujourd'hui (réponse du jour…). */
export function createZoomChallenge(excludedIds = [], date = new Date()) {
  const { zoom } = getBonusDraws(date);
  if (!zoom || !excludedIds.includes(zoom.entityId)) return zoom && { ...zoom };
  const pick = pickFallback(ZOOM_CANDIDATES, excludedIds, date, ZOOM_SALT);
  return pick ? buildZoomChallenge(pick.entity.id, 0, pick.random) : null;
}

/** excludedIds : collègues déjà pris aujourd'hui (réponse du jour, zoom). */
export function createEmojiChallenge(excludedIds = [], date = new Date()) {
  const { emoji } = getBonusDraws(date);
  if (!emoji || !excludedIds.includes(emoji.entityId)) return emoji && { ...emoji };
  const pick = pickFallback(EMOJI_CANDIDATES, excludedIds, date, EMOJI_SALT);
  return pick ? buildEmojiChallenge(pick.entity.id) : null;
}

/** excludedIds : collègues déjà pris aujourd'hui (réponse du jour, zoom, emojis). */
export function createCitationChallenge(excludedIds = [], date = new Date()) {
  const { citation } = getBonusDraws(date);
  if (!citation || !excludedIds.includes(citation.entityId)) return citation && { ...citation };
  const pick = pickFallback(CITATION_CANDIDATES, excludedIds, date, 0xc17a);
  if (!pick) return null;
  const quotes = getCitationQuotes(pick.entity.id);
  return { entityId: pick.entity.id, quote: quotes[Math.floor(pick.random() * quotes.length)] };
}
