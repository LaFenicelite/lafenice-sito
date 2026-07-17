/**
 * Journal — sezione editoriale.
 * PLACEHOLDER: gli articoli reali verranno caricati da CMS (Sanity / Contentful)
 * o da MDX locali quando i contenuti saranno pronti.
 */

import type { ProblemSlug } from "./care-system";

export type JournalArticle = {
  slug: string;
  category: string;
  title: string;
  excerpt: string;
  readMinutes: number;
  date: string;
  author: string;
  coverTint: string;
  body?: string; // markdown / mdx
  /** Problematica di riferimento — quando presente, l'articolo chiude con CTA
   *  al Diagnostico e link ai prodotti consigliati per quella problematica. */
  problem?: ProblemSlug;
};

export const JOURNAL: JournalArticle[] = [
  {
    slug: "tricologia-di-base",
    category: "Scienza",
    title: "Tricologia di base: come leggere un capello",
    excerpt:
      "Il fusto, il bulbo, la cuticola. Una guida onesta per riconoscere ciò che vediamo allo specchio e capire da dove iniziare.",
    readMinutes: 6,
    date: "2026-04-12",
    author: "Carmine — Fondatore",
    coverTint: "#3a342a",
  },
  {
    slug: "decolorazione-strategia",
    category: "Salone",
    title: "La decolorazione come strategia, non come obiettivo",
    excerpt:
      "Perché trattare la decolorazione come fase intermedia di un percorso, non come servizio isolato, cambia il risultato di sei mesi.",
    readMinutes: 8,
    date: "2026-03-28",
    author: "Marco Vincenti — Hair Designer",
    coverTint: "#2c3a3a",
  },
  {
    slug: "ingredienti-niacinamide",
    category: "Ingredienti",
    title: "La niacinamide sul cuoio capelluto: cosa fa davvero",
    excerpt:
      "Un'analisi sobria di uno degli ingredienti più studiati negli ultimi cinque anni — e dei suoi limiti reali.",
    readMinutes: 5,
    date: "2026-02-15",
    author: "Carmine — Fondatore",
    coverTint: "#3a2c30",
  },
  {
    slug: "capelli-si-ungono-subito",
    category: "Diagnosi",
    title: "Perché i capelli si ungono già la sera del lavaggio",
    excerpt:
      "Il paradosso di chi lava più spesso e si ritrova più unto — quello che nessuno ti dice sulla cute che si difende.",
    readMinutes: 6,
    date: "2026-07-01",
    author: "Carmine — Fondatore",
    coverTint: "#3a4a3a",
    problem: "cute-sensibile",
    body: `Ci sei passato: la mattina lavi i capelli, la sera sono già lucidi alle radici. La reazione istintiva è "domani li rilavo, magari con qualcosa di più forte". È esattamente quello che i tuoi capelli non vogliono.

La cute non è un pavimento da pulire: è un ecosistema. Sopra ci vive uno strato lipidico chiamato film idrolipidico, prodotto dalle ghiandole sebacee. Questo film ha una funzione precisa: difende la pelle dall'aggressione esterna, mantiene il pH intorno a 5.5 e alimenta i batteri buoni del microbioma.

Quando lavi troppo, o con detergenti troppo aggressivi, quello strato salta via. La cute reagisce come reagirebbe a una piccola ustione: manda in emergenza le ghiandole sebacee, che iniziano a produrre più sebo del necessario. Il risultato lo vedi la sera stessa. Non è che sei "grasso di natura": è che stai insegnando al tuo corpo a difendersi da te.

Il paradosso è che la soluzione è controintuitiva. Non serve lavare di più: serve lavare meno, e meglio. Un detergente delicato — che rispetti quel film idrolipidico invece di distruggerlo — permette alla cute di ricalibrare la produzione di sebo. Servono in media 3-4 settimane perché la cute si riequilibri. Le prime dieci giorni sono i più difficili: bisogna resistere all'istinto di rilavare "perché unti".

Ci sono due segnali che ti dicono che stai facendo bene: (1) la sera del lavaggio i capelli sono ancora puliti; (2) puoi dilatare i lavaggi di un giorno senza sentirti trascurato. Se dopo un mese di detergente delicato non stai vedendo miglioramenti, il problema potrebbe essere altrove — cute sensibile, alimentazione, stress, o un ingrediente specifico che non tolleri. In quel caso vale la pena passare da un diagnostico.

Un dettaglio spesso trascurato: la temperatura dell'acqua. L'acqua molto calda è un secondo detergente. Se lavi già con un prodotto delicato ma l'acqua è a 40°C, stai svuotando il film idrolipidico comunque. Meglio tiepida, sotto i 32°C. Sembra una raccomandazione da vecchia scuola — è biochimica.

Ultima cosa. Se ti guardi i capelli allo specchio e sono unti, resisti all'impulso di toccarli tutto il giorno. Ogni volta che passi la mano tra i capelli distribuisci sebo dalla cute alle lunghezze — che poi sembrano ancora più pesanti. Meno mani in testa, più pazienza. Il corpo è più intelligente di quello che pensiamo.`,
  },
  {
    slug: "doppie-punte-perche-ritornano",
    category: "Diagnosi",
    title: "Perché le doppie punte tornano una settimana dopo il taglio",
    excerpt:
      "Tagliare non le previene. Ecco quello che davvero succede dentro la fibra e come si può bloccare la formazione a monte.",
    readMinutes: 7,
    date: "2026-06-15",
    author: "Carmine — Fondatore",
    coverTint: "#4a3a2c",
    problem: "trattati",
    body: `Vai dal parrucchiere, spunta le punte, torni a casa contenta. Passa una settimana e le doppie punte sono di nuovo lì. Il gesto istintivo è "dovrò tagliarne di più" — ma è la risposta sbagliata. Il taglio elimina il sintomo, non la causa.

Un capello è fatto di tre strati: la cuticola (le squame esterne, come tegole di un tetto), la corteccia (la parte strutturale, cheratina + acqua + lipidi) e il midollo. Le doppie punte non nascono in fondo alla ciocca: nascono dove la cuticola si è aperta o rotta. E la cuticola si apre per tre motivi principali, quasi mai per la lunghezza in sé.

Primo motivo: stress meccanico. Il pettine che gira, la spazzola aggressiva, il capello legato troppo stretto, l'attrito con la federa di cotone la notte. Ogni gesto strappa qualche squama. Nell'arco di settimane l'apertura arriva alla corteccia e la fibra si sfilaccia.

Secondo motivo: stress termico. Phon a 200°C, piastra a 220°C, sole d'estate. Il calore fa evaporare l'acqua contenuta nella corteccia troppo rapidamente. Le squame si sollevano, la fibra si indebolisce, la punta si spacca.

Terzo motivo: stress chimico. Decolorazione, permanente, stiratura chimica. Ogni trattamento apre la cuticola per far entrare i pigmenti o gli attivi. Se il capello non viene richiuso e nutrito dopo, quella cuticola resta aperta.

La cheratina vegetale idrolizzata, applicata regolarmente, riempie i micro-vuoti della corteccia. Le ceramidi ricompongono il "cemento" tra le squame. Insieme, allungano il tempo di formazione delle doppie punte del 50-70%. Non è magia — è biochimica strutturale.

Ma la vera prevenzione parte prima. Prima dell'esposizione al sole, uno spray con filtri UV. Prima di ogni piastra o phon, un termoprotettore. Prima di dormire, una federa in seta o cotone lavato di fresco. Questi tre gesti — che costano zero — cambiano la vita al tuo capello più di qualunque taglio strategico.

Se le doppie punte sono già formate, non c'è ingrediente al mondo che le "richiuda" davvero. Vanno tagliate. Ma quello che scegli di fare dopo il taglio decide se ritorneranno tra sette giorni o tra tre mesi.`,
  },
];

export function getArticleBySlug(slug: string): JournalArticle | undefined {
  return JOURNAL.find((a) => a.slug === slug);
}
