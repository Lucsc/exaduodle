import { CITATIONS } from "./citations.js";
import { ENTITIES, getDailyEntity } from "./entities.js";
import { createRandomZoomChallenge } from "./zoom.js";
import { createRandomEmojiChallenge } from "./emojiChallenge.js";
import { createRandom, getDaySeed, getLocalDayNumber } from "../utils/daily.js";

// ─── Défi bonus « Qui a dit ça ? » ───────────────────────────────────────────
// Chaque jour : une citation Teams d'un collègue. Chaque mauvaise réponse
// débloque un indice (équipe, poste, année d'arrivée, initiale).
//
// Pour que les citations ne reviennent pas : on rejoue le tirage depuis
// CITATION_START en comptant les passages de chacun. Le collègue tiré est
// toujours l'un des moins « passés », et on lui prend sa citation suivante.
// Un collègue avec 5 citations ne revoit donc la première qu'après être passé
// 5 fois (≈ 5 tours de toute l'équipe).

export const CITATION_MAX_GUESSES = 5;
export const CITATION_START = new Date(2026, 11, 8); // 8 décembre 2026

const QUOTES_BY_ID = new Map(
  CITATIONS.filter((item) => item.citations?.length > 0).map((item) => [item.id, item.citations])
);

/**
 * « le 19/06/2026 dans « Pause de 16h » » — affiché une fois le défi terminé.
 * conversation : nom du groupe / canal, "groupe" (groupe sans nom) ou "privé".
 */
export function formatCitationSource(quote) {
  const where =
    quote.conversation === "privé"
      ? "en message privé"
      : quote.conversation === "groupe"
        ? "dans un groupe"
        : `dans « ${quote.conversation} »`;
  return `le ${quote.date} ${where}`;
}

/** Indices débloqués après 1, 2, 3, 4 mauvaises réponses. */
export function getCitationHints(entity) {
  return [
    { label: "Équipe", value: entity.team },
    { label: "Poste", value: entity.role },
    { label: "Arrivée", value: String(entity.joinYear) },
    { label: "Initiale", value: entity.name.charAt(0).toUpperCase() },
  ];
}

export function getCitationCandidates(entities) {
  return entities.filter((entity) => QUOTES_BY_ID.has(entity.id));
}

function pickForDay(date, excludedIds, counts, previousId) {
  const candidates = getCitationCandidates(ENTITIES).filter(
    (entity) => !excludedIds.includes(entity.id)
  );
  if (candidates.length === 0) return null;

  const timesShown = (entity) => counts.get(entity.id) || 0;
  const fewest = Math.min(...candidates.map(timesShown));
  let leastShown = candidates.filter((entity) => timesShown(entity) === fewest);
  // Pas la même personne deux jours de suite (au changement de tour).
  if (leastShown.length > 1) {
    leastShown = leastShown.filter((entity) => entity.id !== previousId);
  }

  const random = createRandom((getDaySeed(date) * 11 + 0xc17a) >>> 0);
  const entity = leastShown[Math.floor(random() * leastShown.length)];
  const quotes = QUOTES_BY_ID.get(entity.id);
  return { entityId: entity.id, quote: quotes[timesShown(entity) % quotes.length] };
}

/** Collègues déjà pris ce jour-là par le défi principal et les autres bonus. */
function takenIdsFor(date) {
  const target = getDailyEntity(date);
  const zoom = createRandomZoomChallenge(ENTITIES, [target.id], date);
  const emoji = createRandomEmojiChallenge(ENTITIES, [target.id, zoom?.entityId], date);
  return [target.id, zoom?.entityId, emoji?.entityId];
}

/**
 * excludedIds : collègues déjà utilisés aujourd'hui (réponse du jour, zoom,
 * emoji), pour que chaque défi vise quelqu'un de différent.
 */
export function createCitationChallenge(excludedIds = [], date = new Date()) {
  const counts = new Map();
  let previousId = null;
  const startDay = getLocalDayNumber(CITATION_START);
  const today = getLocalDayNumber(date);

  for (let offset = 0; startDay + offset < today; offset++) {
    const day = new Date(
      CITATION_START.getFullYear(),
      CITATION_START.getMonth(),
      CITATION_START.getDate() + offset
    );
    const pick = pickForDay(day, takenIdsFor(day), counts, previousId);
    if (pick) counts.set(pick.entityId, (counts.get(pick.entityId) || 0) + 1);
    previousId = pick?.entityId ?? null;
  }

  return pickForDay(date, excludedIds, counts, previousId);
}

function findQuote(challenge) {
  const text = challenge?.quote?.text;
  if (!text) return null;
  return QUOTES_BY_ID.get(challenge.entityId)?.find((quote) => quote.text === text) || null;
}

/** Une citation sauvegardée reste valable tant qu'elle existe encore dans citations.js. */
export function isCitationChallengeValid(challenge) {
  return Boolean(challenge?.entityId && findQuote(challenge));
}

/** Reprend la date / la conversation à jour depuis citations.js. */
export function refreshCitationChallenge(challenge) {
  return { ...challenge, quote: findQuote(challenge) };
}
