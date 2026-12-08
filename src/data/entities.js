import {
  getDayOfYear,
  getLocalDayNumber,
  shuffleWithSeed,
} from "../utils/daily.js";

// secret: true → le collègue peut être proposé comme réponse, mais il n'est
// jamais tiré comme « collègue du jour » (personnages bonus / private jokes).
export const ENTITIES = [
  {
    id: 1,
    name: "Alexandre",
    size: 180,
    team: "Delivery",
    age: 34,
    eyeColor: "Marron",
    joinYear: 2016,
    gender: "Homme",
    salary: "+++",
    role: "CDI",
    photo: "colleagues/alexandre.png",
  },
  {
    id: 2,
    name: "Caroline",
    size: 175,
    team: "Sales",
    age: 47,
    eyeColor: "Bleus",
    joinYear: 2018,
    gender: "Femme",
    salary: "++",
    role: "CDI",
    photo: "colleagues/caroline.png",
  },
  {
    id: 3,
    name: "Didier",
    size: 180,
    team: "Sales",
    age: 42,
    eyeColor: "Marron",
    joinYear: 2017,
    gender: "Homme",
    salary: "+++",
    role: "CDI",
    photo: "colleagues/didier.png",
  },
  {
    id: 4,
    name: "Edgar",
    size: 180,
    team: "Sales",
    age: 23,
    eyeColor: "Marron",
    joinYear: 2024,
    gender: "Homme",
    salary: "+",
    role: "Alternant",
    photo: "colleagues/edgar.png",
  },
  {
    id: 5,
    name: "Grégory",
    size: 170,
    team: "Delivery",
    age: 43,
    eyeColor: "Marron",
    joinYear: 2018,
    gender: "Homme",
    salary: "++",
    role: "CDI",
    photo: "colleagues/gregory.png",
  },
  {
    id: 6,
    name: "Hervé",
    size: 170,
    team: "Delivery",
    age: 27,
    eyeColor: "Marron",
    joinYear: 2022,
    gender: "Homme",
    salary: "++",
    role: "CDI",
    photo: "colleagues/herve.png",
  },
  {
    id: 7,
    name: "Lauryn",
    size: 170,
    team: "Sales",
    age: 25,
    eyeColor: "Marron",
    joinYear: 2025,
    gender: "Femme",
    salary: "+",
    role: "Alternant",
    photo: "colleagues/lauryn.png",
  },
  {
    id: 8,
    name: "Loreleï",
    size: 165,
    team: "Delivery",
    age: 27,
    eyeColor: "Bleus",
    joinYear: 2024,
    gender: "Femme",
    salary: "++",
    role: "CDI",
    photo: "colleagues/lorelei.png",
  },
  {
    id: 9,
    name: "Luc",
    size: 175,
    team: "Delivery",
    age: 23,
    eyeColor: "Marron",
    joinYear: 2025,
    gender: "Homme",
    salary: "++",
    role: "CDI",
    photo: "colleagues/luc.png",
  },
  {
    id: 10,
    name: "Ludovic",
    size: 180,
    team: "Sales",
    age: 45,
    eyeColor: "Gris",
    joinYear: 2010,
    gender: "Homme",
    salary: "++++",
    role: "Direction",
    photo: "colleagues/ludovic.png",
  },
  {
    id: 11,
    name: "Maria",
    size: 160,
    team: "Sales",
    age: 25,
    eyeColor: "Marron",
    joinYear: 2024,
    gender: "Femme",
    salary: "+",
    role: "Alternant",
    photo: "colleagues/maria.png",
  },
  {
    id: 12,
    name: "Maxime",
    size: 190,
    team: "Sales",
    age: 28,
    eyeColor: "Marron",
    joinYear: 2021,
    gender: "Homme",
    salary: "++",
    role: "CDI",
    photo: "colleagues/maxime.png",
  },
  {
    id: 13,
    name: "Nathan",
    size: 175,
    team: "Delivery",
    age: 22,
    eyeColor: "Bleus",
    joinYear: 2025,
    gender: "Homme",
    salary: "+",
    role: "Alternant",
    photo: "colleagues/nathan.png",
  },
  {
    id: 14,
    name: "Olivier",
    size: 175,
    team: "Sales",
    age: 45,
    eyeColor: "Bleus",
    joinYear: 2010,
    gender: "Homme",
    salary: "++++",
    role: "Direction",
    photo: "colleagues/olivier.png",
  },
  {
    id: 15,
    name: "Sandra",
    size: 160,
    team: "Delivery",
    age: 28,
    eyeColor: "Marron",
    joinYear: 2020,
    gender: "Femme",
    salary: "++",
    role: "CDI",
    photo: "colleagues/sandra.png",
  },
  {
    id: 16,
    name: "Theo",
    size: 170,
    team: "Sales",
    age: 26,
    eyeColor: "Marron",
    joinYear: 2023,
    gender: "Homme",
    salary: "++",
    role: "CDI",
    photo: "colleagues/theo.png",
  },
  {
    id: 17,
    name: "Théresia",
    size: 170,
    team: "Sales",
    age: 27,
    eyeColor: "Marron",
    joinYear: 2022,
    gender: "Femme",
    salary: "++",
    role: "CDI",
    photo: "colleagues/theresia.png",
  },
  {
    id: 18,
    name: "Wassim",
    size: 190,
    team: "Delivery",
    age: 22,
    eyeColor: "Marron",
    joinYear: 2025,
    gender: "Homme",
    salary: "+",
    role: "Alternant",
    photo: "colleagues/wassim.png",
  },
  {
    id: 19,
    name: "Zeineb",
    size: 170,
    team: "Delivery",
    age: 26,
    eyeColor: "Marron",
    joinYear: 2026,
    gender: "Femme",
    salary: "++",
    role: "CDI",
    photo: "colleagues/zeineb.png",
  },
  {
    id: 20,
    name: "Kirby",
    secret: true,
    size : 155,
    team : "Delivery",
    age :  30,
    eyeColor : "Bleus",
    joinYear : 2025,
    gender : "Homme",
    salary : "++++",
    role : "Direction",
    photo : "colleagues/kirby.png",
  },
  {
    id : 21,
    name : "Nunu & Willump",
    secret: true,
    size : 195,
    team : "Sales",
    age : 20,
    eyeColor : "Bleus",
    joinYear : 2025,
    gender : "Homme",
    salary : "+",
    role : "Alternant",
    photo : "colleagues/nunu.png",
  },
  {
    id : 22,
    name : "Ludovier",
    secret: true,
    size : 200,
    team : "Sales",
    age : 50,
    eyeColor : "Marron",
    joinYear : 2010,
    gender : "Homme",
    salary : "++++",
    role : "Direction",
    photo : "colleagues/ludovier.png",
  }
];

export const ATTRIBUTES = [
  { key: "size", label: "Taille" },
  { key: "team", label: "Equipe" },
  { key: "age", label: "Age" },
  { key: "eyeColor", label: "Couleur des yeux" },
  { key: "joinYear", label: "Année d'arrivée" },
  { key: "gender", label: "Genre" },
  { key: "salary", label: "Salaire" },
  { key: "role", label: "Poste" },
];

export const MAX_GUESSES = 8;

// Attributs pour lesquels on affiche une flèche ↑ / ↓.
const HINT_KEYS = ["size", "age", "joinYear", "salary"];

// Le salaire est noté en "+" : on compare leur nombre.
function toComparable(key, value) {
  if (key === "salary") return String(value).length;
  return value;
}

export function formatAttributeValue(key, value) {
  if (key === "size") {
    return `${value} cm`;
  }

  return String(value);
}

export function compareAttribute(key, guessVal, targetVal) {
  if (guessVal === targetVal) {
    return { status: "correct", hint: null };
  }

  if (HINT_KEYS.includes(key)) {
    const g = toComparable(key, guessVal);
    const t = toComparable(key, targetVal);
    return { status: "wrong", hint: g > t ? "↓" : "↑" };
  }

  return { status: "wrong", hint: null };
}

// ─── Recherche tolérante aux accents ("herve" → Hervé, "lorelei" → Loreleï) ──

export function normalizeName(value) {
  return String(value)
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim();
}

export function findEntityByName(query) {
  const q = normalizeName(query);
  if (!q) return null;
  return ENTITIES.find((entity) => normalizeName(entity.name) === q) || null;
}

export function searchEntities(query, excludedIds = [], limit = 5) {
  const q = normalizeName(query);
  if (!q) return [];

  return ENTITIES.filter((entity) => !excludedIds.includes(entity.id))
    .map((entity) => ({ entity, index: normalizeName(entity.name).indexOf(q) }))
    .filter(({ index }) => index !== -1)
    .sort((a, b) => a.index - b.index || a.entity.name.localeCompare(b.entity.name))
    .slice(0, limit)
    .map(({ entity }) => entity);
}

// ─── Collègue du jour ────────────────────────────────────────────────────────

/** Collègues pouvant être tirés comme réponse du jour. */
export const DAILY_POOL = ENTITIES.filter((entity) => !entity.secret);

// Jusqu'à cette date, on garde l'ancienne formule (ordre de la liste, un par
// jour) pour que les défis déjà joués — et « Hier, c'était… » — ne changent pas.
// À partir de cette date : ordre mélangé à chaque cycle. Tout le monde passe
// une fois par cycle, mais on ne peut plus deviner le suivant.
export const NEW_DRAW_START = new Date(2026, 11, 9); // 9 décembre 2026
const LEGACY_POOL_SIZE = 20;

function getCycleOrder(cycle) {
  const shuffle = (c) => shuffleWithSeed(DAILY_POOL, 0x45584145 + c * 7919);
  const order = shuffle(cycle);
  // Évite d'avoir la même personne deux jours de suite entre deux cycles.
  if (cycle > 0 && order.length > 2) {
    const previous = shuffle(cycle - 1);
    if (order[0].id === previous[previous.length - 1].id) {
      [order[0], order[1]] = [order[1], order[0]];
    }
  }
  return order;
}

export function getDailyEntity(date = new Date()) {
  const startDay = getLocalDayNumber(NEW_DRAW_START);
  const day = getLocalDayNumber(date);

  if (day < startDay) {
    return ENTITIES[getDayOfYear(date) % LEGACY_POOL_SIZE];
  }

  const index = day - startDay;
  const cycle = Math.floor(index / DAILY_POOL.length);
  return getCycleOrder(cycle)[index % DAILY_POOL.length];
}
