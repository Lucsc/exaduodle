import { CITATIONS } from "./citations.js";

// ─── Défi bonus « Qui a dit ça ? » ───────────────────────────────────────────
// Chaque jour : une citation Teams d'un collègue. Chaque mauvaise réponse
// débloque un indice (équipe, poste, année d'arrivée, initiale), que le joueur
// révèle en cliquant dessus.
//
// Le choix du collègue et de sa citation se fait dans bonusDraw.js, avec les
// autres défis bonus : chacun passe à tour de rôle, et à chaque passage on
// prend sa citation suivante. Un collègue avec 5 citations ne revoit donc la
// première qu'après être passé 5 fois (≈ 5 tours de toute l'équipe).

export const CITATION_MAX_GUESSES = 5;
export const CITATION_START = new Date(2026, 11, 8); // 8 décembre 2026

const QUOTES_BY_ID = new Map(
  CITATIONS.filter((item) => item.citations?.length > 0).map((item) => [item.id, item.citations])
);

/** Citations d'un collègue (tableau vide s'il n'en a pas). */
export function getCitationQuotes(entityId) {
  return QUOTES_BY_ID.get(entityId) || [];
}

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

function findQuote(challenge) {
  const text = challenge?.quote?.text;
  if (!text) return null;
  return getCitationQuotes(challenge.entityId).find((quote) => quote.text === text) || null;
}

/** Une citation sauvegardée reste valable tant qu'elle existe encore dans citations.js. */
export function isCitationChallengeValid(challenge) {
  return Boolean(challenge?.entityId && findQuote(challenge));
}

/** Reprend la date / la conversation à jour depuis citations.js. */
export function refreshCitationChallenge(challenge) {
  return { ...challenge, quote: findQuote(challenge) };
}
