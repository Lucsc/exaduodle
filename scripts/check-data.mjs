// Vérifie la cohérence des données du jeu : `npm run check:data`.
// Lancé aussi par la CI avant chaque déploiement.
import { existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { ENTITIES, ATTRIBUTES, DAILY_POOL } from "../src/data/entities.js";
import { BONUS_DRAW_START, getBonusDraws } from "../src/data/bonusDraw.js";
import { PICTURES } from "../src/data/zoom.js";
import { EMOJIS } from "../src/data/emojis.js";
import { CITATIONS } from "../src/data/citations.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const publicDir = join(root, "public");
const errors = [];
const warnings = [];

const byId = new Map(ENTITIES.map((e) => [e.id, e]));

// ── Collègues ────────────────────────────────────────────────────────────────
const seenIds = new Set();
const seenNames = new Set();
for (const entity of ENTITIES) {
  const where = `ENTITIES "${entity.name}" (id ${entity.id})`;
  if (seenIds.has(entity.id)) errors.push(`${where} : id en double`);
  if (seenNames.has(entity.name)) errors.push(`${where} : nom en double`);
  seenIds.add(entity.id);
  seenNames.add(entity.name);

  for (const { key } of ATTRIBUTES) {
    if (entity[key] === undefined || entity[key] === "") {
      errors.push(`${where} : attribut "${key}" manquant`);
    }
  }
  if (!entity.photo || !existsSync(join(publicDir, entity.photo))) {
    errors.push(`${where} : photo introuvable (public/${entity.photo})`);
  }
}

if (DAILY_POOL.length < 2) errors.push("Moins de 2 collègues tirables comme réponse du jour");

// ── Défi zoom ────────────────────────────────────────────────────────────────
for (const picture of PICTURES) {
  const entity = byId.get(picture.entityId);
  const where = `zoom.js "${picture.name}" (entityId ${picture.entityId})`;
  if (!entity) {
    errors.push(`${where} : aucun collègue avec cet id`);
    continue;
  }
  if (entity.name !== picture.name) {
    errors.push(`${where} : l'id ${picture.entityId} correspond à "${entity.name}"`);
  }
  for (const variation of picture.variations) {
    for (const src of [variation.dark, variation.clear]) {
      if (!existsSync(join(publicDir, src))) errors.push(`${where} : image introuvable (public/${src})`);
    }
  }
}

// ── Défi emoji ───────────────────────────────────────────────────────────────
for (const item of EMOJIS) {
  const entity = byId.get(item.id);
  const where = `emojis.js "${item.name}" (id ${item.id})`;
  if (!entity) {
    errors.push(`${where} : aucun collègue avec cet id`);
    continue;
  }
  if (entity.name !== item.name) errors.push(`${where} : l'id ${item.id} correspond à "${entity.name}"`);
  const all = [...(item.emojiSimple || []), ...(item.emojiCompliquer || [])];
  if (all.length === 0) warnings.push(`${where} : aucun emoji`);
  for (const emoji of all) {
    if (/&#|&[a-z]+;/i.test(emoji)) errors.push(`${where} : "${emoji}" est une entité HTML, colle l'emoji directement`);
  }
}

// ── Citations ────────────────────────────────────────────────────────────────
const MAX_QUOTE_LENGTH = 90;
const seenQuotes = new Set();
for (const item of CITATIONS) {
  const entity = byId.get(item.id);
  const where = `citations.js "${item.name}" (id ${item.id})`;
  if (!entity) errors.push(`${where} : aucun collègue avec cet id`);
  else if (entity.name !== item.name) errors.push(`${where} : l'id correspond à "${entity.name}"`);
  if (!Array.isArray(item.citations)) {
    errors.push(`${where} : "citations" doit être une liste de phrases`);
    continue;
  }
  for (const quote of item.citations) {
    const text = quote?.text;
    if (typeof text !== "string" || !text.trim()) {
      errors.push(`${where} : citation sans texte`);
      continue;
    }
    if (seenQuotes.has(text)) errors.push(`${where} : citation en double « ${text} »`);
    seenQuotes.add(text);
    if ([...text].length > MAX_QUOTE_LENGTH) {
      errors.push(`${where} : citation de plus de ${MAX_QUOTE_LENGTH} caractères, raccourcis-la avec « … » : « ${text} »`);
    }
    if (text.includes("...")) errors.push(`${where} : utilise « … » (et non « ... ») dans « ${text} »`);
    if (!/^\d{2}\/\d{2}\/\d{4}$/.test(quote.date || "")) {
      errors.push(`${where} : date « ${quote.date} » au format JJ/MM/AAAA attendue pour « ${text} »`);
    }
    if (!quote.conversation) errors.push(`${where} : conversation manquante pour « ${text} »`);
    if (entity && text.toLowerCase().includes(entity.name.toLowerCase())) {
      warnings.push(`${where} : la citation contient le prénom de l'auteur « ${text} »`);
    }
  }
  if (item.citations.length === 1) warnings.push(`${where} : une seule citation, elle reviendra à chaque passage`);
}

// ── Couverture des défis bonus (info) ────────────────────────────────────────
const missing = (ids) => ENTITIES.filter((e) => !e.secret && !ids.has(e.id)).map((e) => e.name);
const noZoom = missing(new Set(PICTURES.map((p) => p.entityId)));
const noEmoji = missing(new Set(EMOJIS.map((e) => e.id)));
const noCitation = missing(new Set(CITATIONS.filter((c) => c.citations?.length).map((c) => c.id)));
if (noZoom.length) warnings.push(`Sans photo pour le défi zoom : ${noZoom.join(", ")}`);
if (noEmoji.length) warnings.push(`Sans emojis : ${noEmoji.join(", ")}`);
if (noCitation.length) warnings.push(`Sans citation : ${noCitation.join(", ")}`);

// ── Tirages : on simule un an de défis ───────────────────────────────────────
// Chaque jour, quatre personnes différentes (réponse + 3 bonus), et jamais la
// même personne deux jours de suite sur un même bonus.
const drawErrors = [];
const previous = {};
for (let i = 0; i < 365; i++) {
  const day = new Date(BONUS_DRAW_START.getFullYear(), BONUS_DRAW_START.getMonth(), BONUS_DRAW_START.getDate() + i);
  const { target, zoom, emoji, citation } = getBonusDraws(day);
  const picks = { zoom: zoom?.entityId, emoji: emoji?.entityId, citation: citation?.entityId };
  const label = `Tirage du ${day.toLocaleDateString("fr-FR")}`;
  const ids = [target.id, ...Object.values(picks)].filter((id) => id != null);
  if (new Set(ids).size !== ids.length) drawErrors.push(`${label} : deux défis tombent sur la même personne`);
  for (const [bonus, id] of Object.entries(picks)) {
    if (id == null) drawErrors.push(`${label} : pas de défi ${bonus}`);
    else if (id === previous[bonus]) drawErrors.push(`${label} : même personne que la veille (${bonus})`);
    previous[bonus] = id;
  }
}
errors.push(...drawErrors.slice(0, 5));
if (drawErrors.length > 5) errors.push(`… et ${drawErrors.length - 5} autre(s) problème(s) de tirage`);

for (const w of warnings) console.log(`⚠️  ${w}`);
for (const e of errors) console.error(`❌ ${e}`);

if (errors.length) {
  console.error(`\n${errors.length} erreur(s) dans les données.`);
  process.exit(1);
}
console.log(`✅ Données OK — ${ENTITIES.length} collègues, dont ${DAILY_POOL.length} tirables comme réponse du jour.`);
