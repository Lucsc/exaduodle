import { getDaySeed, lcgNext, shuffleWithSeed } from "../utils/daily.js";

// ─── CV Profile templates (from CVGuesser, cycled across entities) ───────────

const PROFILES = [
  // Profile 0 — Marketing
  [
    { section: "Expérience", key: "job1_title",   label: "Poste",        value: "Responsable Marketing Digital" },
    { section: "Expérience", key: "job1_company", label: "Entreprise",   value: "Agence Lumière" },
    { section: "Expérience", key: "job1_dates",   label: "Période",      value: "2021 – aujourd'hui" },
    { section: "Expérience", key: "job1_desc",    label: "Description",  value: "Pilotage des campagnes SEA/SEO, gestion d'un budget de 200k€ annuels" },
    { section: "Expérience", key: "job2_title",   label: "Poste",        value: "Chargée de communication" },
    { section: "Expérience", key: "job2_company", label: "Entreprise",   value: "Startup GreenBox" },
    { section: "Expérience", key: "job2_dates",   label: "Période",      value: "2019 – 2021" },
    { section: "Formation",  key: "edu1_degree",  label: "Diplôme",      value: "Master Communication & Marketing" },
    { section: "Formation",  key: "edu1_school",  label: "École",        value: "Sciences Po Lyon" },
    { section: "Formation",  key: "edu1_year",    label: "Année",        value: "2019" },
    { section: "Compétences",       key: "skill1", label: "Compétence", value: "Google Ads / Meta Ads" },
    { section: "Compétences",       key: "skill2", label: "Compétence", value: "Analytics & reporting" },
    { section: "Compétences",       key: "skill3", label: "Compétence", value: "Canva / Adobe Suite" },
    { section: "Langues",           key: "lang1",  label: "Langue",     value: "Français (natif)" },
    { section: "Langues",           key: "lang2",  label: "Langue",     value: "Anglais (C1)" },
    { section: "Langues",           key: "lang3",  label: "Langue",     value: "Espagnol (B1)" },
    { section: "Centres d'intérêt", key: "hobby1", label: "Intérêt",    value: "Photographie argentique" },
    { section: "Centres d'intérêt", key: "hobby2", label: "Intérêt",    value: "Course à pied" },
  ],

  // Profile 1 — Tech
  [
    { section: "Expérience", key: "job1_title",   label: "Poste",        value: "Développeur Backend Senior" },
    { section: "Expérience", key: "job1_company", label: "Entreprise",   value: "DataFlow SAS" },
    { section: "Expérience", key: "job1_dates",   label: "Période",      value: "2020 – aujourd'hui" },
    { section: "Expérience", key: "job1_desc",    label: "Description",  value: "Architecture microservices, Python/FastAPI, pipelines Kafka" },
    { section: "Expérience", key: "job2_title",   label: "Poste",        value: "Ingénieur logiciel" },
    { section: "Expérience", key: "job2_company", label: "Entreprise",   value: "TechVision" },
    { section: "Expérience", key: "job2_dates",   label: "Période",      value: "2017 – 2020" },
    { section: "Expérience", key: "job2_desc",    label: "Description",  value: "APIs REST, CI/CD GitLab, tests unitaires pytest" },
    { section: "Formation",  key: "edu1_degree",  label: "Diplôme",      value: "Diplôme d'ingénieur Informatique" },
    { section: "Formation",  key: "edu1_school",  label: "École",        value: "INSA Lyon" },
    { section: "Formation",  key: "edu1_year",    label: "Année",        value: "2017" },
    { section: "Compétences", key: "skill1", label: "Compétence", value: "Python / FastAPI" },
    { section: "Compétences", key: "skill2", label: "Compétence", value: "Docker / Kubernetes" },
    { section: "Compétences", key: "skill3", label: "Compétence", value: "PostgreSQL / Redis" },
    { section: "Compétences", key: "skill4", label: "Compétence", value: "Kafka / RabbitMQ" },
    { section: "Langues",     key: "lang1",  label: "Langue",     value: "Français (natif)" },
    { section: "Langues",     key: "lang2",  label: "Langue",     value: "Anglais (C2)" },
    { section: "Langues",     key: "lang3",  label: "Langue",     value: "Vietnamien (B2)" },
  ],

  // Profile 2 — Design
  [
    { section: "Expérience", key: "job1_title",   label: "Poste",        value: "UX Designer" },
    { section: "Expérience", key: "job1_company", label: "Entreprise",   value: "Studio Pixel" },
    { section: "Expérience", key: "job1_dates",   label: "Période",      value: "2022 – aujourd'hui" },
    { section: "Expérience", key: "job1_desc",    label: "Description",  value: "Recherche utilisateur, wireframes, prototypes Figma pour apps mobile B2C" },
    { section: "Expérience", key: "job2_title",   label: "Poste",        value: "Product Designer junior" },
    { section: "Expérience", key: "job2_company", label: "Entreprise",   value: "AgenceWeb & Co" },
    { section: "Expérience", key: "job2_dates",   label: "Période",      value: "2020 – 2022" },
    { section: "Formation",  key: "edu1_degree",  label: "Diplôme",      value: "Bachelor Design d'interaction" },
    { section: "Formation",  key: "edu1_school",  label: "École",        value: "ENSAD Paris" },
    { section: "Formation",  key: "edu1_year",    label: "Année",        value: "2020" },
    { section: "Compétences",       key: "skill1", label: "Compétence", value: "Figma / Sketch" },
    { section: "Compétences",       key: "skill2", label: "Compétence", value: "Tests utilisateurs" },
    { section: "Compétences",       key: "skill3", label: "Compétence", value: "Design system" },
    { section: "Langues",           key: "lang1",  label: "Langue",     value: "Français (natif)" },
    { section: "Langues",           key: "lang2",  label: "Langue",     value: "Anglais (B2)" },
    { section: "Centres d'intérêt", key: "hobby1", label: "Intérêt",    value: "Illustration & BD" },
    { section: "Centres d'intérêt", key: "hobby2", label: "Intérêt",    value: "Céramique" },
    { section: "Centres d'intérêt", key: "hobby3", label: "Intérêt",    value: "Jeux de rôle" },
  ],

  // Profile 3 — Sales / Direction
  [
    { section: "Expérience", key: "job1_title",   label: "Poste",        value: "Directeur Commercial" },
    { section: "Expérience", key: "job1_company", label: "Entreprise",   value: "IndustriaGroup" },
    { section: "Expérience", key: "job1_dates",   label: "Période",      value: "2018 – aujourd'hui" },
    { section: "Expérience", key: "job1_desc",    label: "Description",  value: "Management équipe de 12 commerciaux, développement portefeuille grands comptes" },
    { section: "Expérience", key: "job2_title",   label: "Poste",        value: "Responsable Comptes Clés" },
    { section: "Expérience", key: "job2_company", label: "Entreprise",   value: "ProVente France" },
    { section: "Expérience", key: "job2_dates",   label: "Période",      value: "2013 – 2018" },
    { section: "Expérience", key: "job2_desc",    label: "Description",  value: "Négociation contrats B2B, fidélisation clients, CA de 3M€" },
    { section: "Formation",  key: "edu1_degree",  label: "Diplôme",      value: "MBA Management & Commerce" },
    { section: "Formation",  key: "edu1_school",  label: "École",        value: "EM Lyon" },
    { section: "Formation",  key: "edu1_year",    label: "Année",        value: "2013" },
    { section: "Compétences",       key: "skill1", label: "Compétence", value: "CRM Salesforce" },
    { section: "Compétences",       key: "skill2", label: "Compétence", value: "Négociation & closing" },
    { section: "Compétences",       key: "skill3", label: "Compétence", value: "Management d'équipe" },
    { section: "Langues",           key: "lang1",  label: "Langue",     value: "Français (natif)" },
    { section: "Langues",           key: "lang2",  label: "Langue",     value: "Anglais (C1)" },
    { section: "Langues",           key: "lang3",  label: "Langue",     value: "Allemand (A2)" },
    { section: "Centres d'intérêt", key: "hobby1", label: "Intérêt",    value: "Golf" },
  ],
];

export const CV_INITIAL_REVEALS = 2;

// ─── Helpers ─────────────────────────────────────────────────────────────────

/**
 * Returns the CV non-identity fields for a given entityId.
 * Cycles through the 4 profiles.
 */
export function getCVFields(entityId) {
  return PROFILES[(entityId - 1) % PROFILES.length];
}

// ─── Challenge factory ────────────────────────────────────────────────────────

export function createRandomCVChallenge(entities, excludedIds = []) {
  const candidates = entities.filter((e) => !excludedIds.includes(e.id));
  if (candidates.length === 0) return null;

  let seed = lcgNext(getDaySeed() * 13);
  const target = candidates[seed % candidates.length];
  const fields = getCVFields(target.id);
  seed = lcgNext(seed);
  const shuffledFieldKeys = shuffleWithSeed(fields.map((f) => f.key), seed);

  return {
    entityId: target.id,
    shuffledFieldKeys,
  };
}

export function isCVChallengeValid(challenge, entities) {
  if (!challenge?.entityId || !Array.isArray(challenge?.shuffledFieldKeys) || challenge.shuffledFieldKeys.length === 0) {
    return false;
  }
  return entities.some((e) => e.id === challenge.entityId);
}
