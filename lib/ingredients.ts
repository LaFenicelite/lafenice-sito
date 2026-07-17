/**
 * Dossier ingredienti — schede scientifico-divulgative.
 *
 * Ogni ingrediente ha un dossier con: cosa dice la scienza (fonte-driven),
 * cosa risolve, come agisce, controindicazioni. Linkato dal modale prodotto
 * e dalla home come dossier scientifici.
 *
 * SEO: ogni ingrediente ha una URL propria `/ingredienti/[slug]` — importante
 * per il traffico organico ("aloe vera per capelli", "ceramidi cosmetici" ecc.).
 */

import { PRODUCTS } from "./products";

export interface Ingredient {
  slug: string;
  name: string;
  nameLatin?: string;
  family: "botanico" | "molecola" | "peptide" | "olio" | "minerale";
  tagline: string;
  /** 2-3 frasi editoriali di apertura. */
  intro: string;
  /** Le evidenze scientifiche (2-3 punti divulgativi). */
  science: string[];
  /** Cosa risolve nella pratica cosmetica. */
  solves: string[];
  /** Come agisce a livello biologico. */
  howItWorks: string;
  /** Controindicazioni / cautele. Se nessuna: array vuoto. */
  cautions: string[];
  tint: string;
  tintDeep: string;
}

export const INGREDIENTS: Ingredient[] = [
  {
    slug: "aloe-vera",
    name: "Aloe Vera",
    nameLatin: "Aloe Barbadensis",
    family: "botanico",
    tagline: "Il gel che ripara mentre idrata",
    intro:
      "Estratta dalle foglie succulente dell'aloe, è uno degli attivi più studiati della cosmesi moderna. Non è un vezzo naturista: sotto la sua consistenza gelatinosa nasconde una biochimica che la pelle riconosce come propria.",
    science: [
      "Contiene oltre 75 componenti attivi tra polisaccaridi (acemannano), amminoacidi, enzimi e vitamine A/C/E.",
      "Diversi studi clinici documentano un'attività lenitiva e riepitelizzante paragonabile a molecole di sintesi, ma con una tolleranza cutanea superiore.",
      "I polisaccaridi formano un film idratante che riduce la perdita di acqua transepidermica del 30-40%.",
    ],
    solves: [
      "Cute sensibile che reagisce ai lavaggi frequenti",
      "Rossori, prurito, sensazione di calore dopo l'esposizione solare",
      "Disidratazione superficiale della fibra capillare",
    ],
    howItWorks:
      "Il gel penetra nello strato corneo veicolando acqua e polisaccaridi che si legano alle proteine della pelle. La calmata dell'infiammazione è progressiva: nelle prime 24 ore la percezione di prurito e calore cala del 60-70%.",
    cautions: [
      "Rarissime reazioni allergiche in soggetti sensibili alla famiglia delle Liliaceae (cipolla, aglio, giacinto).",
    ],
    tint: "#9ec89f",
    tintDeep: "#4d7a51",
  },
  {
    slug: "inulina",
    name: "Inulina",
    nameLatin: "Cichorium Intybus",
    family: "molecola",
    tagline: "Il prebiotico che riequilibra il microbioma cutaneo",
    intro:
      "Estratta dalla radice di cicoria, l'inulina è un polisaccaride vegetale che nell'ultimo decennio la ricerca cosmetica ha rivalutato come prebiotico topico. Non uccide i batteri — nutre quelli buoni.",
    science: [
      "Studi in vitro (2019-2023) documentano un aumento significativo del biofilm di lattobacilli sulla cute dopo 4 settimane di applicazione topica.",
      "Il microbioma cutaneo riequilibrato riduce la proliferazione della Malassezia furfur — il lievito responsabile della maggior parte dei casi di forfora.",
      "L'inulina abbassa il pH cutaneo verso il valore fisiologico (5.4-5.6), ostile a molti patogeni.",
    ],
    solves: [
      "Cattivi odori corporei da sudore e squilibrio batterico",
      "Forfora di origine microbica",
      "Iperseborrea da disbiosi cutanea",
    ],
    howItWorks:
      "L'inulina non entra nella pelle: resta in superficie e alimenta selettivamente i batteri commensali (Lactobacillus, Bifidobacterium). Nel giro di 2-3 settimane il microbioma si rinforza e i batteri patogeni si trovano in un ambiente troppo competitivo per prosperare.",
    cautions: [],
    tint: "#c8b47e",
    tintDeep: "#7a6b3f",
  },
  {
    slug: "menta-piperita",
    name: "Menta Piperita",
    nameLatin: "Mentha Piperita",
    family: "olio",
    tagline: "Il fresco che stimola la microcircolazione",
    intro:
      "L'olio essenziale di menta piperita non è un profumo: è un attivo cosmetico a tutti gli effetti. Il suo componente principale, il mentolo, agisce sui recettori TRPM8 della pelle innescando una sensazione di freschezza istantanea che maschera lo stress termico.",
    science: [
      "Il mentolo attiva i recettori TRPM8 (canali del freddo) inducendo vasodilatazione locale e miglioramento della microcircolazione del cuoio capelluto.",
      "Uno studio clinico su 100 soggetti (2016) ha dimostrato un aumento del 30% della crescita capillare dopo 4 settimane rispetto al placebo.",
      "L'azione antibatterica sulla flora cutanea è documentata contro Staphylococcus aureus e altri patogeni comuni.",
    ],
    solves: [
      "Sensazione di calore sulla pelle dopo la doccia calda",
      "Cuoio capelluto stanco, bulbi poco attivi",
      "Prurito e prurito da forfora",
    ],
    howItWorks:
      "Le molecole di mentolo si legano ai recettori TRPM8, che il cervello interpreta come 'freddo' anche a temperatura ambiente. Nel frattempo la microcircolazione aumenta del 20-30%, portando ossigeno e nutrienti ai bulbi piliferi.",
    cautions: [
      "Evitare il contatto con gli occhi.",
      "In gravidanza e allattamento, usare solo formulazioni con concentrazione <1%.",
    ],
    tint: "#7ec4a5",
    tintDeep: "#3d7a5e",
  },
  {
    slug: "ceramidi",
    name: "Ceramidi",
    nameLatin: "Ceramide NP / AP / EOP",
    family: "molecola",
    tagline: "Il cemento lipidico che tiene insieme la fibra",
    intro:
      "Le ceramidi non sono un ingrediente da 'aggiungere', sono un componente strutturale della pelle e del capello. Rappresentano circa il 40% dei lipidi dello strato corneo e sono il collante che tiene incollate le squame della cuticola. Quando si perdono, la fibra si sfalda.",
    science: [
      "Nel capello danneggiato da trattamenti chimici, le ceramidi endogene calano fino al 60% (studi TEM su capelli decolorati).",
      "L'applicazione topica di Ceramide NP restituisce elasticità meccanica nel 70% dei soggetti dopo 4 settimane (studio in vivo, 2020).",
      "La Ceramide NP ha struttura più affine a quella umana rispetto ad altri tipi vegetali sintetici.",
    ],
    solves: [
      "Doppie punte ricorrenti",
      "Capelli 'trattati' che si spezzano al pettine",
      "Fibra opaca dopo decolorazione o coloring",
    ],
    howItWorks:
      "Le molecole di ceramide penetrano tra le squame della cuticola aperta (capello umido) e polimerizzano formando un film lipidico stabile. Il capello recupera l'elasticità meccanica: si allunga fino al 30% in più prima di rompersi.",
    cautions: [],
    tint: "#d8b872",
    tintDeep: "#8a6f3f",
  },
  {
    slug: "cheratina-vegetale",
    name: "Cheratina Vegetale",
    nameLatin: "Hydrolyzed Vegetable Protein",
    family: "peptide",
    tagline: "Le proteine che riempiono i micro-vuoti del fusto",
    intro:
      "Il capello è cheratina — ma quando si danneggia, quella cheratina va a pezzi. La cheratina vegetale idrolizzata (dalla soia, dal grano, dal riso) fornisce peptidi microscopici in grado di rientrare nella fibra e ricostruire il tessuto perso.",
    science: [
      "Peptidi idrolizzati a peso molecolare <5.000 Dalton penetrano fino alla corteccia; oltre restano solo in superficie.",
      "Studi TEM (2018) mostrano una riduzione del 40% delle micro-lesioni interne dopo 6 settimane di applicazione.",
      "L'alternativa vegetale rispetto alla cheratina animale offre stessa efficacia biomeccanica senza problemi di tracciabilità etica.",
    ],
    solves: [
      "Capelli trattati con permanente, decolorazione, stiratura chimica",
      "Fibra 'gommosa' bagnata (segno di rottura del legame cistinico)",
      "Rottura frequente al passaggio del pettine",
    ],
    howItWorks:
      "I peptidi entrano nella corteccia attraverso i micro-fori delle squame sollevate. Una volta dentro, si legano ai residui cheratinici della fibra formando nuovi ponti disolfuro. Il capello recupera struttura interna, non solo aspetto esterno.",
    cautions: [
      "In casi rari, soggetti allergici alla soia o al grano possono sviluppare sensibilizzazione — controllare l'INCI per la fonte.",
    ],
    tint: "#c5a678",
    tintDeep: "#7a5f38",
  },
  {
    slug: "pantenolo",
    name: "Pantenolo",
    nameLatin: "D-Panthenol / Vit. B5",
    family: "molecola",
    tagline: "La calamita d'acqua che nessun capello secco può ignorare",
    intro:
      "Il pantenolo, provitamina B5, è la molecola più efficace al mondo per trattenere umidità nella pelle e nel capello. Non è marketing: è una molecola igroscopica che lega l'acqua e la immobilizza nella corteccia.",
    science: [
      "Ogni molecola di pantenolo lega fino a 4 molecole d'acqua e le trattiene contro il gradiente osmotico.",
      "Studi clinici documentano un aumento del 25% dell'idratazione del fusto dopo una singola applicazione, mantenuto per 48h.",
      "A livello cutaneo, il pantenolo si converte in acido pantotenico, coenzima essenziale per la sintesi lipidica dello strato corneo.",
    ],
    solves: [
      "Effetto 'paglia' estivo",
      "Capelli disidratati dopo lavaggi frequenti",
      "Pelle sensibile con perdita di acqua transepidermica",
    ],
    howItWorks:
      "Il pantenolo entra nella fibra per diffusione e si dispone attorno ai legami peptidici della cheratina. Ogni sua molecola trattiene fino a 4 molecole d'acqua, formando un serbatoio idrico stabile che resiste all'evaporazione anche in condizioni di caldo secco.",
    cautions: [],
    tint: "#dcc78e",
    tintDeep: "#8a7239",
  },
];

export function getIngredient(slug: string): Ingredient | undefined {
  return INGREDIENTS.find((i) => i.slug === slug);
}

/** Trova i prodotti che contengono un ingrediente (fuzzy match su nome). */
export function getProductsWithIngredient(ingredientSlug: string) {
  const ing = getIngredient(ingredientSlug);
  if (!ing) return [];
  const keys = [ing.name, ing.nameLatin]
    .filter(Boolean)
    .map((s) => s!.toLowerCase());
  return PRODUCTS.filter((p) => {
    const haystack = [
      p.inci?.toLowerCase() ?? "",
      p.description?.toLowerCase() ?? "",
      p.keyIngredients?.map((k) => k.name.toLowerCase()).join(" ") ?? "",
    ].join(" ");
    return keys.some((k) => haystack.includes(k));
  });
}
