import { getDaySeed, lcgNext } from "../utils/daily.js";

export const PICTURES = [
    {
        entityId: 1,
        name: "Alexandre",
        variations: [
            {
                dark: "zoom/alex/alex_background_dark.png",
                clear: "zoom/alex/alex_background_clear.png",
            },
        ],
    },
    {
        entityId: 2,
        name: "Caroline",
        variations: [
            {
                dark: "zoom/caroline/caroline_background_dark.png",
                clear: "zoom/caroline/caroline_background_clear.png",
            },
        ],
    },
    {
        entityId: 3,
        name: "Didier",
        variations: [
            {
                dark: "zoom/didier/didier_background_dark.png",
                clear: "zoom/didier/didier_background_clear.png",
            },
            {
                dark: "zoom/didier/didier_exaduo_black.png",
                clear: "zoom/didier/didier_exaduo_clear.png",
            },
        ],
    },
    {
        entityId: 4,
        name: "Edgar",
        variations: [
            {
                dark: "zoom/edgar/Edgar_exaduo_black.png",
                clear: "zoom/edgar/Edgar_exaduo_clear.png",
            },
        ],
    },
    {
        entityId: 5,
        name: "Grégory",
        variations: [
            {
                dark: "zoom/greg/Greg_exaduo_black.png",
                clear: "zoom/greg/Greg_exaduo_clear.png",
            },
        ],
    },
    {
        entityId: 6,
        name: "Hervé",
        variations: [
            {
                dark: "zoom/herve/herve_background_dark.png",
                clear: "zoom/herve/herve_background_clear.png",
            },
            {
                dark: "zoom/herve/herve_background_dark_1.png",
                clear: "zoom/herve/herve_background_clear_1.png",
            },
            {
                dark: "zoom/herve/herve_background_dark_2.png",
                clear: "zoom/herve/herve_background_clear_2.png",
            },
        ],
    },
    {
        entityId: 8,
        name: "Loreleï",
        variations: [
            {
                dark: "zoom/lorelei/lorelei_background_dark.png",
                clear: "zoom/lorelei/lorelei_background_clear.png",
            },
            {
                dark: "zoom/lorelei/lorelei_background_dark_1.png",
                clear: "zoom/lorelei/lorelei_background_clear_1.png",
            },
            {
                dark: "zoom/lorelei/lorelei_background_dark_2.png",
                clear: "zoom/lorelei/lorelei_background_clear_2.png",
            },
            {
                dark: "zoom/lorelei/lorelei_background_dark_3.png",
                clear: "zoom/lorelei/lorelei_background_clear_3.png",
            },
        ],
    },
    {
        entityId: 9,
        name: "Luc",
        variations: [
            {
                dark: "zoom/luc/luc_background_dark.png",
                clear: "zoom/luc/luc_background_clear.png",
            },
            {
                dark: "zoom/luc/luc_background_dark_1.png",
                clear: "zoom/luc/luc_background_clear_1.png",
            },
            {
                dark: "zoom/luc/luc_background_dark_2.png",
                clear: "zoom/luc/luc_background_clear_2.png",
            },
        ],
    },
    {
        entityId: 10,
        name: "Ludovic",
        variations: [
            {
                dark: "zoom/ludo/ludo_exaduo_dark.png",
                clear: "zoom/ludo/ludo_exaduo_clear.png",
            },
            {
                dark: "zoom/ludo/ludo_background_dark_2.png",
                clear: "zoom/ludo/ludo_background_clear_2.png",
            },
        ],
    },
    {
        entityId: 11,
        name: "Maria",
        variations: [
            {
                dark: "zoom/maria/maria_background_dark.png",
                clear: "zoom/maria/maria_background_clear.png",
            },
        ],
    },
    {
        entityId: 12,
        name: "Maxime",
        variations: [
            {
                dark: "zoom/maxime/maxime_background_dark.png",
                clear: "zoom/maxime/maxime_background_clear.png",
            },
            {
                dark: "zoom/maxime/maxime_background_dark_2.png",
                clear: "zoom/maxime/maxime_background_clear_2.png",
            },
        ],
    },
    {
        entityId: 13,
        name: "Nathan",
        variations: [
            {
                dark: "zoom/nathan/nathan_background_dark.png",
                clear: "zoom/nathan/nathan_background_clear.png",
            },
            {
                dark: "zoom/nathan/nathan_background_dark_1.png",
                clear: "zoom/nathan/nathan_background_clear_1.png",
            },
            {
                dark: "zoom/nathan/nathan_background_dark_2.png",
                clear: "zoom/nathan/nathan_background_clear_2.png",
            },
            {
                dark: "zoom/nathan/nathan_background_dark_3.png",
                clear: "zoom/nathan/nathan_background_clear_3.png",
            },
        ],
    },
    {
        entityId: 14,
        name: "Olivier",
        variations: [
            {
                dark: "zoom/olivier/olivier_background_dark.png",
                clear: "zoom/olivier/olivier_background_clear.png",
            },
            {
                dark: "zoom/olivier/olivier_exaduo_black.png",
                clear: "zoom/olivier/olivier_exaduo_clear.png",
            },
        ],
    },
    {
        entityId: 15,
        name: "Sandra",
        variations: [
            {
                dark: "zoom/sandra/Sandra_exaduo_black.png",
                clear: "zoom/sandra/Sandra_exaduo_clear.png",
            },
        ],
    },
    {
        entityId: 16,
        name: "Theo",
        variations: [
            {
                dark: "zoom/theo/theo_background_dark.png",
                clear: "zoom/theo/theo_background_clear.png",
            },
            {
                dark: "zoom/theo/theo_background_dark_1.png",
                clear: "zoom/theo/theo_background_clear_1.png",
            }
        ],
    },
    {
        entityId: 17,
        name: "Théresia",
        variations: [
            {
                dark: "zoom/theresia/theresia_background_dark.png",
                clear: "zoom/theresia/theresia_background_clear.png",
            },
            {
                dark: "zoom/theresia/theresia_background_dark_2.png",
                clear: "zoom/theresia/theresia_background_clear_2.png",
            },
        ],
    },
    {
        entityId: 18,
        name: "Wassim",
        variations: [
            {
                dark: "zoom/wassim/Wassim_background_black.png",
                clear: "zoom/wassim/Wassim_background_clear.png",
            },
            {
                dark: "zoom/wassim/wassim_background_dark_1.png",
                clear: "zoom/wassim/wassim_background_clear_1.png",
            },
        ],
    },
    {
        entityId: 19,
        name: "Zeineb",
        variations: [
            {
                dark: "zoom/zeineb/zeineb_background_dark.png",
                clear: "zoom/zeineb/zeineb_background_clear.png",
            },
        ],
    },
    {
        entityId: 22,
        name: "Ludovier",
        variations: [
            {
                dark: "zoom/ludovier/ludovier_background_dark.png",
                clear: "zoom/ludovier/ludovier_background_clear.png",
            }
        ]
    }
];

const INITIAL_ZOOM_SCALE = 3;
const MIN_FOCUS_POINT = 26;
const MAX_FOCUS_POINT = 82;


export function getZoomCandidates(entities) {
    return entities.filter((entity) =>
        PICTURES.some(
            (picture) => picture.entityId === entity.id && picture.variations.length > 0
        )
    );
}

/**
 * Défi zoom pour un collègue donné : photo n° variationIndex (on passe à la
 * suivante à chaque passage), point de départ du zoom tiré avec random().
 * Le choix du collègue se fait dans bonusDraw.js.
 */
export function buildZoomChallenge(entityId, variationIndex, random) {
    const pictureSet = PICTURES.find((picture) => picture.entityId === entityId);
    if (!pictureSet || pictureSet.variations.length === 0) {
        return null;
    }

    const variation = pictureSet.variations[variationIndex % pictureSet.variations.length];
    const span = MAX_FOCUS_POINT - MIN_FOCUS_POINT + 1;

    return {
        entityId,
        darkSrc: variation.dark,
        clearSrc: variation.clear,
        focusX: MIN_FOCUS_POINT + Math.floor(random() * span),
        focusY: MIN_FOCUS_POINT + Math.floor(random() * span),
        initialScale: INITIAL_ZOOM_SCALE,
    };
}

/**
 * Ancienne formule, gardée seulement pour les jours d'avant BONUS_DRAW_START
 * (pour que les défis déjà joués ne changent pas). Elle faisait revenir la
 * même personne tous les 6 jours environ : ne plus l'utiliser.
 */
export function createLegacyZoomChallenge(entities, excludedIds = [], date = new Date()) {
    const availableCandidates = getZoomCandidates(entities).filter(
        (entity) => !excludedIds.includes(entity.id)
    );

    if (availableCandidates.length === 0) {
        return null;
    }

    let seed = lcgNext(getDaySeed(date) * 3);
    const target = availableCandidates[seed % availableCandidates.length];
    const pictureSet = PICTURES.find((picture) => picture.entityId === target.id);
    seed = lcgNext(seed);
    const variation = pictureSet.variations[seed % pictureSet.variations.length];
    seed = lcgNext(seed);
    const focusX = MIN_FOCUS_POINT + (seed % (MAX_FOCUS_POINT - MIN_FOCUS_POINT + 1));
    seed = lcgNext(seed);
    const focusY = MIN_FOCUS_POINT + (seed % (MAX_FOCUS_POINT - MIN_FOCUS_POINT + 1));

    return {
        entityId: target.id,
        darkSrc: variation.dark,
        clearSrc: variation.clear,
        focusX,
        focusY,
        initialScale: INITIAL_ZOOM_SCALE,
    };
}

export function isZoomChallengeValid(challenge, entities) {
    if (!challenge?.entityId || !challenge?.darkSrc || !challenge?.clearSrc) {
        return false;
    }

    return getZoomCandidates(entities).some((entity) => entity.id === challenge.entityId);
}


