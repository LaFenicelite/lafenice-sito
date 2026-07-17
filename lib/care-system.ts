/**
 * La Fenice — Sistema di Cura
 *
 * Modello dati per il profilo utente basato sull'Indice di Cura:
 * - PROBLEMATICHE (6 core) con tinta e voce editoriale
 * - LIVELLI Fenice (Novizio/a → Maestro/a) con quote motivazionali
 * - AZIONI generali + azioni specifiche per problematica
 * - PUNTI: cumulati → sconto (100 pt = 1 €), correnti → livello (0-100)
 * - DECADIMENTO: dopo 30 giorni inattività, -1 pt/settimana
 */

export type Gender = "F" | "M" | "X";

export type ProblemSlug =
  | "cute-sensibile"
  | "secchezza"
  | "trattati"
  | "forfora"
  | "caduta"
  | "ricostruzione";

export interface CareProblem {
  slug: ProblemSlug;
  name: string;
  narrativeName: string; // usato nei testi: "per la tua cute sensibile"
  tint: string;
  tintDeep: string;
}

export interface CareLevel {
  min: number;
  name: { F: string; M: string };
  quote: string; // motivazionale
}

export interface CareAction {
  id: string;
  label: string;
  detail?: string;
  points: number;
  productSlug?: string; // link opzionale al prodotto rilevante
}

// ─── Le 6 problematiche core ─────────────────────────────────────────────
export const CARE_PROBLEMS: CareProblem[] = [
  {
    slug: "cute-sensibile",
    name: "Cute sensibile",
    narrativeName: "la tua cute sensibile",
    tint: "#c9a9dc",
    tintDeep: "#7d5599",
  },
  {
    slug: "secchezza",
    name: "Secchezza e disidratazione",
    narrativeName: "il tuo bisogno di idratazione",
    tint: "#e2c984",
    tintDeep: "#9a7530",
  },
  {
    slug: "trattati",
    name: "Capelli trattati",
    narrativeName: "i tuoi capelli trattati",
    tint: "#e8a87c",
    tintDeep: "#a55e33",
  },
  {
    slug: "forfora",
    name: "Forfora",
    narrativeName: "la tua forfora",
    tint: "#7ec4d4",
    tintDeep: "#2f7a8c",
  },
  {
    slug: "caduta",
    name: "Caduta e capelli sottili",
    narrativeName: "la tua caduta",
    tint: "#a3c589",
    tintDeep: "#5a7d3f",
  },
  {
    slug: "ricostruzione",
    name: "Ricostruzione",
    narrativeName: "la tua ricostruzione",
    tint: "#d6a897",
    tintDeep: "#8a4a3a",
  },
];

// ─── I 5 livelli — voce Fenice, gender M/F ──────────────────────────────
export const CARE_LEVELS: CareLevel[] = [
  {
    min: 0,
    name: { F: "Novizia", M: "Novizio" },
    quote: "Ogni rinascita parte da un primo gesto. Il tuo è già stato compiuto.",
  },
  {
    min: 20,
    name: { F: "Adepta", M: "Adepto" },
    quote: "Hai capito la direzione. Ora è questione di ritmo.",
  },
  {
    min: 40,
    name: { F: "Iniziata", M: "Iniziato" },
    quote: "Il tuo rituale è diventato istinto. È il momento di ascoltare i risultati.",
  },
  {
    min: 60,
    name: { F: "Custode", M: "Custode" },
    quote: "Sai cosa serve al tuo corpo. Lo ascolti prima ancora che parli.",
  },
  {
    min: 80,
    name: { F: "Maestra della Cura", M: "Maestro della Cura" },
    quote: "La tua consapevolezza è rara. Sei arrivat* dove pochi arrivano.",
  },
];

// ─── Azioni generali (universali) ────────────────────────────────────────
export const GENERAL_ACTIONS: CareAction[] = [
  { id: "acqua", label: "1,5 L d'acqua oggi", detail: "L'idratazione parte dall'interno, sempre", points: 2 },
  { id: "sonno", label: "7 ore di sonno stanotte", detail: "Il rinnovamento cellulare avviene nel buio", points: 2 },
  { id: "massaggio", label: "5 min di massaggio del cuoio capelluto", detail: "Riattiva la microcircolazione", points: 3 },
  { id: "no-termico", label: "Nessuno strumento termico oggi", detail: "Piastre e phon caldi sono stress termico costante", points: 3 },
  { id: "no-zuccheri", label: "Niente zuccheri raffinati oggi", detail: "L'infiammazione inizia dall'alimentazione", points: 2 },
  { id: "federa", label: "Federa pulita stanotte", detail: "Riduci la carica batterica sulla cute", points: 1 },
  { id: "aria", label: "20 min all'aria aperta", detail: "Vitamina D, cortisolo che scende, respiro che si riprende", points: 1 },
];

// ─── Azioni specifiche per problematica (voce tricologo) ─────────────────
export const PROBLEM_ACTIONS: Record<ProblemSlug, CareAction[]> = {
  "cute-sensibile": [
    {
      id: "acqua-tiepida",
      label: "Acqua tiepida, mai bollente",
      detail: "Il calore altera il film idrolipidico e apre la porta all'irritazione",
      points: 3,
    },
    {
      id: "polpastrelli",
      label: "Massaggio solo con i polpastrelli",
      detail: "Le unghie creano micro-lesioni invisibili che si sommano",
      points: 3,
    },
    {
      id: "diradare",
      label: "Salta un giorno tra un lavaggio e l'altro",
      detail: "La cute sensibile ha bisogno di riposo tra le detersioni",
      points: 4,
      productSlug: "samudra-shampoo-doccia",
    },
  ],
  secchezza: [
    {
      id: "maschera",
      label: "Maschera nutriente 1 volta a settimana",
      detail: "Ripristina i lipidi che il lavaggio quotidiano toglie",
      points: 5,
    },
    {
      id: "aria-fredda",
      label: "Asciugatura con aria fredda",
      detail: "Il calore secco è la prima causa di disidratazione della fibra",
      points: 3,
    },
    {
      id: "seta",
      label: "Federa in seta stanotte",
      detail: "Riduce l'attrito notturno e trattiene l'acqua nel capello",
      points: 2,
    },
  ],
  trattati: [
    {
      id: "termico-prot",
      label: "Protezione termica prima di ogni fonte di calore",
      detail: "Senza eccezioni: piastra, phon, sole, spiaggia",
      points: 4,
      productSlug: "tahe-protection-cream",
    },
    {
      id: "chimica-4-6",
      label: "Rispetta 4-6 settimane tra un trattamento chimico e l'altro",
      detail: "Il tempo che serve alla struttura per riorganizzarsi",
      points: 3,
    },
    {
      id: "ristruttura-2x",
      label: "Impacco ristrutturante 2 volte a settimana",
      detail: "Le proteine mancanti vanno reintegrate, non 'sperate'",
      points: 5,
    },
  ],
  forfora: [
    {
      id: "non-grattare",
      label: "Non grattare la cute",
      detail: "Grattare peggiora l'infiammazione e diffonde i lieviti",
      points: 3,
    },
    {
      id: "federa-3gg",
      label: "Cambio federa ogni 3 giorni",
      detail: "Riduci la carica di sebo e lieviti su cui poggi la testa",
      points: 3,
    },
    {
      id: "latt-zucc",
      label: "Riduci latticini e zuccheri oggi",
      detail: "Alimenti la Malassezia — la vera responsabile della forfora",
      points: 4,
    },
  ],
  caduta: [
    {
      id: "massaggio-5",
      label: "5 min di massaggio della cute a secco",
      detail: "Stimola i bulbi e ossigena il derma",
      points: 4,
    },
    {
      id: "respiro-10",
      label: "10 min di respirazione consapevole",
      detail: "Il cortisolo alto è un acceleratore della telogen",
      points: 3,
    },
    {
      id: "no-code",
      label: "Nessuna coda stretta oggi",
      detail: "La trazione continua danneggia i follicoli in modo cumulativo",
      points: 3,
    },
  ],
  ricostruzione: [
    {
      id: "cheratina-punte",
      label: "Cheratina locale sulle punte",
      detail: "Riempie i vuoti della cuticola danneggiata",
      points: 5,
    },
    {
      id: "pettinatura",
      label: "Pettina dal basso verso l'alto",
      detail: "Riduci lo stress meccanico del passaggio del pettine",
      points: 3,
    },
    {
      id: "impacco-pre",
      label: "Impacco pre-shampoo con olio vegetale",
      detail: "L'olio riempie la cuticola prima che l'acqua la penetri",
      points: 4,
    },
  ],
};

// ─── Mock user per il preview visivo ─────────────────────────────────────
export const MOCK_USER = {
  name: "Elena",
  gender: "F" as Gender,
  problem: "cute-sensibile" as ProblemSlug,
  daysWithUs: 47,
  currentPoints: 62, // Indice di Cura 0-100
  cumulatedPoints: 620, // punti storici totali → 6,20 € di sconto
  productsInRitual: 3,
  actionsCompleted: 34,
  lastActivityDays: 3,
};

// ─── Helpers ─────────────────────────────────────────────────────────────
export function getCurrentLevel(points: number): CareLevel {
  return [...CARE_LEVELS].reverse().find((l) => points >= l.min) ?? CARE_LEVELS[0];
}

export function getNextLevel(points: number): CareLevel | null {
  return CARE_LEVELS.find((l) => l.min > points) ?? null;
}

export function levelName(level: CareLevel, gender: Gender): string {
  return gender === "M" ? level.name.M : level.name.F;
}

export function getProblem(slug: ProblemSlug): CareProblem {
  return CARE_PROBLEMS.find((p) => p.slug === slug) ?? CARE_PROBLEMS[0];
}
