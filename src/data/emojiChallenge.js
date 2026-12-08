import { EMOJIS } from "./emojis.js";
import { getDaySeed, lcgNext } from "../utils/daily.js";



/**
 * Build emoji sequence: start with emojiCompliquer, then add emojiSimple at the end
 * Priority: use all emojiCompliquer first, then fill with emojiSimple if needed
 */
function buildEmojiSequence(emojiData) {
  const sequence = [];
  
  // Add all emojiCompliquer first
  if (emojiData.emojiCompliquer && emojiData.emojiCompliquer.length > 0) {
    sequence.push(...emojiData.emojiCompliquer);
  }
  
  // Add emojiSimple only if we need more emojis (up to 4 total)
  const remainingSlots = 4 - sequence.length;
  if (remainingSlots > 0 && emojiData.emojiSimple && emojiData.emojiSimple.length > 0) {
    const simpleCount = Math.min(remainingSlots, emojiData.emojiSimple.length);
    sequence.push(...emojiData.emojiSimple.slice(0, simpleCount));
  }
  
  return sequence.slice(0, 4);
}

export function getEmojiCandidates(entities) {
  return entities.filter((entity) =>
    EMOJIS.some((emoji) => emoji.id === entity.id)
  );
}

/** Défi emojis pour un collègue donné (le choix du collègue se fait dans bonusDraw.js). */
export function buildEmojiChallenge(entityId) {
  const emojiData = EMOJIS.find((emoji) => emoji.id === entityId);
  if (!emojiData) return null;

  const emojiSequence = buildEmojiSequence(emojiData);
  if (emojiSequence.length === 0) return null;

  return { entityId, emojiSequence };
}

/**
 * Ancienne formule, gardée seulement pour les jours d'avant BONUS_DRAW_START
 * (pour que les défis déjà joués ne changent pas). Elle faisait revenir la
 * même personne tous les 17 jours environ : ne plus l'utiliser.
 */
export function createLegacyEmojiChallenge(entities, excludedIds = [], date = new Date()) {
  const availableCandidates = getEmojiCandidates(entities).filter(
    (entity) => !excludedIds.includes(entity.id)
  );

  if (availableCandidates.length === 0) {
    return null;
  }

  const seed = lcgNext(getDaySeed(date) * 7);
  const target = availableCandidates[seed % availableCandidates.length];
  const emojiData = EMOJIS.find((emoji) => emoji.id === target.id);
  
  if (!emojiData) {
    return null;
  }

  const emojiSequence = buildEmojiSequence(emojiData);
  
  if (emojiSequence.length === 0) {
    return null;
  }

  return {
    entityId: target.id,
    emojiSequence,
  };
}

/** Convertit les entités HTML (&#x1F1F5;) sauvegardées par d'anciennes versions en vrais emojis. */
export function repairEmojiChallenge(challenge) {
  if (!challenge?.emojiSequence) return challenge;
  return {
    ...challenge,
    emojiSequence: challenge.emojiSequence.map((emoji) =>
      emoji.replace(/&#x([0-9a-f]+);?/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    ),
  };
}

export function isEmojiChallengeValid(challenge, entities) {
  if (!challenge?.entityId || !challenge?.emojiSequence || challenge.emojiSequence.length === 0) {
    return false;
  }

  return getEmojiCandidates(entities).some((entity) => entity.id === challenge.entityId);
}
