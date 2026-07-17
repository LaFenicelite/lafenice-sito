/**
 * Catalogo prodotti — PLACEHOLDER.
 * Sostituire con dati reali quando disponibili (CMS, Sanity, headless commerce).
 * Lo shape è progettato per accogliere INCI completo, prezzo b2b/b2c, varianti.
 */

export type Product = {
  slug: string;
  brand: "Tahe" | "Cadiveu" | "Samudra Wellness";
  line: string;
  name: string;
  category: "Capelli" | "Cute" | "Corpo" | "Trattamento" | "Capelli e Corpo";
  problem: Array<
    | "Caduta"
    | "Forfora"
    | "Secchezza"
    | "Sottili"
    | "Trattati"
    | "Cute sensibile"
    | "Idratazione"
    | "Ricostruzione"
    | "Circolazione"
    | "Muscolare"
    | "Recupero sport"
  >;
  format: string;
  inci: string;
  usage: string;
  indications: string;
  founderNote: string;
  reviewQuote: string;
  reviewAuthor: string;
  reviewSalon: string;
  reviewCity: string;
  /** Colore principale del packaging — la fenice si tinge di questo. */
  tint: string;
  tintDeep: string;
  /** Foto multi-angolazione del prodotto (path relativi a /public).
   *  Se presente, sostituisce la MiniPhoenix in card + modale. */
  photos?: string[];
  /** Descrizione editoriale breve, 1-2 frasi. Se presente, viene mostrata
   *  in cima alla scheda prodotto prima di "Indicato per". */
  description?: string;
  /** Tab "Funzionalità" — accordion stile FAQ con problemi risolti. */
  features?: Array<{ title: string; body: string }>;
  /** Ingredienti chiave evidenziati (nome + beneficio). */
  keyIngredients?: Array<{ name: string; benefit: string }>;
  /** Altezza reale del prodotto in mm (es. 180 per un flacone da 250 ml).
   *  Usata per scalare la foto nel "Product Studio" mantenendo proporzioni
   *  realistiche tra prodotti di dimensioni diverse. Default 200 mm. */
  realHeight?: number;
  /** Prezzo retail in EUR (opzionale — se assente non viene mostrato). */
  price?: number;
  /** Se true: le foto includono già lo sfondo studio (no alpha, no scale system).
   *  In questo caso il contenitore mostra l'immagine edge-to-edge senza sfondo nostro. */
  studioIncluded?: boolean;
};

/** Altezza massima di riferimento per il Product Studio (in mm).
 *  Un prodotto con realHeight = REFERENCE_HEIGHT_MM occupa il 100% dell'altezza utile. */
export const REFERENCE_HEIGHT_MM = 220;

export const PRODUCTS: Product[] = [
  {
    slug: "tahe-protection-cream",
    brand: "Tahe",
    line: "Botanic Sun",
    name: "Protection Cream",
    category: "Capelli",
    problem: ["Trattati", "Secchezza", "Ricostruzione"],
    format: "200 ml",
    description:
      "Ti protegge totalmente dal sole, dal mare e dalla piscina. La applichi prima e durante l'esposizione: ti difende dai raggi UV, dal sale, dal cloro e da tutti gli inquinanti ambientali, mantenendo i capelli incredibilmente morbidi, flessibili e pettinabili.",
    features: [
      {
        title: "Disidratazione da salsedine e cloro",
        body:
          "Evita che il sale e i prodotti chimici delle piscine prosciughino l'acqua interna del capello, prevenendo l'effetto paglia e la rigidità strutturale.",
      },
      {
        title: "Viraggio del colore (riflessi verdi)",
        body:
          "Disinnesca chimicamente l'accumulo di metalli e rame presenti nell'acqua, salvaguardando i capelli biondi, decolorati o trattati dall'assumere tonalità verdastre.",
      },
      {
        title: "Nodi inestricabili e rottura",
        body:
          "La texture cremosa avvolge le cuticole con azione ultra-districante — impedisce ai capelli di aggrovigliarsi e spezzarsi sotto l'azione del vento e dell'acqua.",
      },
      {
        title: "Danni strutturali da raggi UV",
        body:
          "I filtri solari integrati assorbono le radiazioni dannose, prevenendo l'invecchiamento precoce della fibra e la perdita di pigmento.",
      },
      {
        title: "Barriera fisica vs film leggero",
        body:
          "A differenza degli spray che creano un film sottile, questa crema offre una barriera più ricca e strutturata — ideale per problematiche intense e giornate prolungate.",
      },
    ],
    keyIngredients: [
      {
        name: "Olio di Cocco (Cocos Nucifera Oil)",
        benefit:
          "Lipide naturale altamente affine alla struttura del capello. Penetra in profondità nutrendo la corteccia e crea una barriera idrorepellente contro l'acqua di mare",
      },
      {
        name: "Estratto di Verbasco (Hydrolyzed Thapsus Flower)",
        benefit:
          "Principio attivo botanico rivoluzionario basato sulla luminescenza. Raccoglie le radiazioni UV invisibili e le trasforma in luce visibile — capelli straordinariamente brillanti sotto il sole",
      },
      {
        name: "Ceramide NP + Ceramide AP + Cheratina Vegetale",
        benefit:
          "Il cemento ricostruttore per eccellenza. Riparano le micro-lesioni del fusto e sigillano le squame intrappolando l'idratazione all'interno",
      },
      {
        name: "Tecnologia Anti-Metalli (Sodium Polyitaconate)",
        benefit:
          "Chelante naturale potente: blocca i residui metallici (come il rame del cloro) impedendo loro di ossidare il colore",
      },
      {
        name: "Complesso di Filtri UV Avanzati",
        benefit:
          "Schermano attivamente la struttura cheratinica dai danni del sole — assorbimento e riflessione delle radiazioni dannose",
      },
    ],
    inci:
      "Aqua, Cetearyl Alcohol, Behentrimonium Chloride, Cocos Nucifera Oil, Ceramide NP, Ceramide AP, Hydrolyzed Vegetable Protein, Hydrolyzed Thapsus Flower, Sodium Polyitaconate, Ethylhexyl Methoxycinnamate, Benzophenone-4, Glycerin, Panthenol, Tocopheryl Acetate, Parfum.",
    usage:
      "SI USA PRIMA E DURANTE LO STRESS AMBIENTALE, SENZA RISCIACQUO. 1) APPLICAZIONE INIZIALE: prima di esporti al sole o di entrare in acqua, distribuisci una noce sui capelli asciutti o leggermente umidi. 2) DISTRIBUZIONE: concentra da metà lunghezze alle punte, massaggia delicatamente per far penetrare — mai sulle radici. 3) MANTENIMENTO: riapplica una piccola quantità DOPO OGNI bagno in mare o piscina per ripristinare la protezione massima e districare istantaneamente. 4) RIMOZIONE: a fine giornata lava con il tuo shampoo restitutivo abituale — per un detox profondo usa il Protection Shampoo della stessa linea.",
    indications:
      "Capelli biondi, decolorati o trattati esposti a mare, piscina, sole prolungato. Chiome con tendenza a nodi e rottura da vento e sale. Pre e post esposizione. Adatto a tutti i tipi di capello.",
    founderNote:
      "Arrivi in spiaggia o a bordo piscina, il sole picchia già forte. Prima ancora di stendere l'asciugamano prendi il tubo di Protection Cream. Una noce sul palmo, la distribuisci sui capelli asciutti insistendo sulle lunghezze e punte. La texture è morbida, non unge, senti le ciocche diventare setose. Ti tuffi, fai la tua lunga nuotata tra le onde o nell'acqua clorata, e quando esci non ti ritrovi il solito blocco di sale inestricabile. Tamponi l'acqua in eccesso, applichi un altro velo leggero passando le dita tra i capelli — si districano all'istante senza spezzarsi. Ti godi tutto il resto della giornata al sole in totale relax. La sera in doccia lavi via tutto con lo shampoo e scopri il vero miracolo: sotto l'acqua i capelli sono già morbidi, il pettine scivola via senza dolore e allo specchio vedi che il colore è rimasto acceso, brillante, senza la minima traccia di quel fastidioso riflesso opaco o verdastro.",
    reviewQuote:
      "L'ho inserito nei kit estivi dei miei clienti dopo i trattamenti. Esposizione al sole prolungata e capelli che restano disciplinati.",
    reviewAuthor: "Marco",
    reviewSalon: "Atelier Capelli",
    reviewCity: "Cerignola",
    tint: "#7ec4d4",
    tintDeep: "#2f7a8c",
    realHeight: 165,
    studioIncluded: true,
    photos: [
      "/prodotti/tahe-protection-cream/front.png",
      "/prodotti/tahe-protection-cream/back.png",
    ],
  },
  {
    slug: "samudra-shampoo-doccia",
    brand: "Samudra Wellness",
    line: "Linea Riequilibrio",
    name: "Shampoo Doccia Vegetale Rinfrescante",
    category: "Capelli e Corpo",
    problem: [
      "Cute sensibile",
      "Secchezza",
      "Idratazione",
      "Recupero sport",
    ],
    format: "250 ml",
    description:
      "L'energia della natura in un solo gesto. Uno Shampoo Doccia rinfrescante ideale per detergere corpo e capelli rispettando l'equilibrio fisiologico di cute e pelle. Grazie all'azione sinergica del Succo di Aloe Vera e dell'Inulina, idrata in profondità e protegge il microbioma, mentre gli estratti di Calendula e Camomilla spengono le irritazioni. L'esplosione balsamica degli oli essenziali di Menta e Limone trasforma ogni doccia in un rituale di puro benessere rigenerante. Formula verde, 100% italiana, priva di SLES, SLS e petrolati.",
    features: [
      {
        title: "Pelle accaldata e scottature (l'eccellenza doposole)",
        body:
          "Agisce come pronto soccorso cutaneo dopo la spiaggia. Aloe, Camomilla e Calendula spengono immediatamente eritemi, rossori e l'effetto \"pelle che tira\" causati dal sole.",
      },
      {
        title: "Calore accumulato e spossatezza",
        body:
          "L'olio essenziale di Menta Piperita crea un potente \"effetto ghiaccio\" sotto la doccia. Interagisce con i recettori termici della pelle abbassando la percezione del calore — sollievo analgesico istantaneo dopo una giornata afosa o un allenamento intenso.",
      },
      {
        title: "Residui ostinati e occlusivi",
        body:
          "Rimuove a fondo gli strati pastosi delle creme solari (che bloccano la respirazione dei pori), la salsedine incrostata, il cloro e la sabbia — senza inaridire l'epidermide.",
      },
      {
        title: "Sudore e cattivi odori (azione deodorante)",
        body:
          "Non si limita a coprire con il profumo. L'Inulina riequilibra la flora batterica naturale, disinnescando alla radice i batteri responsabili del cattivo odore post-sport.",
      },
      {
        title: "Detersione aggressiva da lavaggi frequenti",
        body:
          "Privo di SLES e SLS, permette di lavare corpo e capelli anche tutti i giorni (estate o palestra) senza distruggere il film idrolipidico naturale — evita la comparsa di forfora o desquamazioni.",
      },
    ],
    keyIngredients: [
      {
        name: "Aloe Vera + Inulina (ai primi posti)",
        benefit:
          "L'Aloe lenisce e idrata; l'Inulina è un prebiotico eccellente che nutre i batteri buoni della pelle, creando uno scudo contro i patogeni responsabili dei cattivi odori corporei",
      },
      {
        name: "Cocamidopropyl Betaine + Decyl Glucoside",
        benefit:
          "Tensioattivi secondari addolcenti che mitigano la forza dell'ALS. Il Decyl Glucoside è estremamente delicato — usato nei prodotti per neonati — bilancia la formula per uso su corpo e cuoio capelluto",
      },
      {
        name: "Menta Piperita + Limone (oli essenziali)",
        benefit:
          "Esplosione balsamica che apre le vie respiratorie e genera l'effetto ghiaccio sulla pelle. Freschezza analgesica istantanea",
      },
      {
        name: "Calendula + Camomilla (estratti)",
        benefit:
          "Lenitivi vegetali che spengono le irritazioni della cute sensibile e riducono i rossori",
      },
      {
        name: "Potassium Sorbate + Sodium Benzoate (food grade)",
        benefit:
          "Conservanti ecologici usati anche in campo alimentare — sostituiscono parabeni e cessori di formaldeide",
      },
    ],
    inci:
      "Aqua, Aloe Barbadensis Leaf Juice, Inulin, Ammonium Lauryl Sulfate, Cocamidopropyl Betaine, Decyl Glucoside, Mentha Piperita Oil, Citrus Limon Peel Oil, Calendula Officinalis Flower Extract, Chamomilla Recutita Flower Extract, Glycerin, Panthenol, Potassium Sorbate, Sodium Benzoate. — Senza SLES, senza SLS, senza petrolati. Formula 100% italiana.",
    usage:
      "SOTTO LA DOCCIA (CORPO). Una noce sulla pelle bagnata o su una spugna, massaggia su tutto il corpo per liberare i vapori balsamici. TRUCCO DOPOSOLE: lascia agire la schiuma 1-2 minuti prima di risciacquare — dà tempo agli oli essenziali di attivare l'effetto ghiaccio e all'Aloe di calmare i rossori. — SULLA TESTA (CAPELLI). Bagna abbondantemente, preleva una piccola quantità e massaggia ESCLUSIVAMENTE sul cuoio capelluto (rimuove alla perfezione sudore, cloro e filtri solari pesanti). Non strofinare le punte: lascia scivolare la schiuma verso il basso durante il risciacquo — così le lunghezze si lavano in modo delicato, senza disidratarsi. — MANTENIMENTO PROFESSIONALE: se lo usi tutti i giorni e hai capelli lunghi, decolorati o secchi, abbina sempre un balsamo sulle lunghezze o una crema senza risciacquo appena uscito dalla doccia per sigillare le cuticole.",
    indications:
      "Uso quotidiano estivo, pelle post-sole (rossori, eritemi lievi, effetto pelle che tira), residui di creme solari e cloro, sudore post-allenamento, forfora da lavaggi aggressivi. Adatto a cute e pelle sensibili grazie ai tensioattivi delicati.",
    founderNote:
      "Al mattino o la sera dopo una giornata difficile — muscoli indolenziti, caldo estivo che ti spossa. Entri in bagno, apri l'acqua, ti infili sotto il getto fresco. Versi una piccola quantità sul palmo: è un gel denso. Lo massaggi prima sul cuoio capelluto e poi su tutto il corpo. Immediatamente vieni avvolto da un vapore balsamico potentissimo — l'aroma pungente di Limone e Menta apre le vie respiratorie e sveglia di colpo. Sulla pelle, un brivido ghiacciato, una freschezza profonda che cancella ogni traccia di stanchezza e sudore. Risciacqui la schiuma morbida, spegni l'acqua e quando esci la pelle non tira — è tonica, idratata dall'Aloe e piacevolmente fredda. Pronta per affrontare la giornata al massimo o per ricaricarti dopo un momento difficile.",
    reviewQuote:
      "Ho dimezzato la frequenza dei lavaggi e i capelli sono più puliti di prima. Sembra un paradosso, ma funziona.",
    reviewAuthor: "Giulia",
    reviewSalon: "Wellness Studio",
    reviewCity: "Roma",
    tint: "#7ea08a",
    tintDeep: "#4f6b59",
    realHeight: 180,
    studioIncluded: true,
    photos: [
      "/prodotti/samudra-shampoo-doccia/definitiva-front.png",
      "/prodotti/samudra-shampoo-doccia/back.png",
    ],
  },
  {
    slug: "samudra-shampoo-lenitivo",
    brand: "Samudra Wellness",
    line: "Linea Riequilibrio",
    name: "Shampoo Lenitivo Cute",
    category: "Cute",
    problem: ["Cute sensibile", "Forfora"],
    format: "250 ml",
    inci:
      "Aqua, Sodium Cocoyl Isethionate, Cocamidopropyl Betaine, Glycerin, Niacinamide, Bisabolol, Centella Asiatica Extract, Panthenol, Salix Alba Bark Extract.",
    usage:
      "Applicare su capello e cuoio capelluto bagnati. Massaggiare con polpastrelli per 60 secondi. Risciacquare abbondantemente. Ideale due o tre volte la settimana.",
    indications:
      "Cuoio capelluto sensibile, reattivo, soggetto a prurito o desquamazione lieve. Tensioattivi delicati di origine vegetale.",
    founderNote:
      "Ho scelto questo shampoo per i miei saloni perché lavora sulla causa, non sul sintomo. La niacinamide e la centella, in sinergia, ricostituiscono la barriera del cuoio capelluto in modo dimostrabile.",
    reviewQuote:
      "Lo uso prima di ogni decolorazione su clienti reattive. Riduce visibilmente l'arrossamento post-servizio.",
    reviewAuthor: "Marco",
    reviewSalon: "Atelier Capelli",
    reviewCity: "Cerignola",
    tint: "#7ea08a",
    tintDeep: "#4f6b59",
  },
  {
    slug: "tahe-keratin-gold",
    brand: "Tahe",
    line: "Keratin Gold",
    name: "Trattamento Keratin Gold",
    category: "Trattamento",
    problem: ["Trattati", "Ricostruzione"],
    format: "300 ml",
    inci:
      "Aqua, Cetearyl Alcohol, Hydrolyzed Keratin, Argan Oil, Panthenol, Macadamia Seed Oil, Hydrolyzed Wheat Protein, Tocopherol.",
    usage:
      "Su capello asciugato all'80%, distribuire ciocca per ciocca. Stirare a 200°C in passaggi controllati. Non risciacquare.",
    indications:
      "Capelli decolorati, devitalizzati, soggetti a crespo persistente. Effetto disciplina e nutrimento profondo, 90 giorni.",
    founderNote:
      "È il trattamento che ha cambiato il mio modo di lavorare sui capelli mediorientali. La keratina idrolizzata Tahe ha un peso molecolare basso che penetra davvero — non resta in superficie.",
    reviewQuote:
      "Dopo due applicazioni a distanza, ho clienti che mi dicono di aver dimezzato il tempo di asciugatura a casa.",
    reviewAuthor: "Giuliana",
    reviewSalon: "Studio Hair",
    reviewCity: "Roma",
    tint: "#c9a96e",
    tintDeep: "#7d5d24",
    photos: [
      "/prodotti/tahe-curl-001/01.png",
      "/prodotti/tahe-curl-001/02.png",
      "/prodotti/tahe-curl-001/03.png",
      "/prodotti/tahe-curl-001/04.png",
      "/prodotti/tahe-curl-001/05.png",
      "/prodotti/tahe-curl-001/06.png",
      "/prodotti/tahe-curl-001/07.png",
    ],
  },
  {
    slug: "cadiveu-acai-oil",
    brand: "Cadiveu",
    line: "Açaí Power",
    name: "Açaí Oil Ricostruttivo",
    category: "Capelli",
    problem: ["Trattati", "Ricostruzione", "Secchezza"],
    format: "65 ml",
    inci:
      "Cyclopentasiloxane, Dimethiconol, Argania Spinosa Kernel Oil, Euterpe Oleracea Fruit Oil, Tocopheryl Acetate, Parfum.",
    usage:
      "Una o due gocce sulle lunghezze prima dello styling. Sigilla la fibra e crea una barriera contro l'umidità.",
    indications:
      "Capelli porosi post-decolorazione o post-stiratura. Restituisce flessibilità e luce senza appesantire.",
    founderNote:
      "L'olio di açaí brasiliano contiene una concentrazione di antiossidanti tre volte superiore all'argan. Lo uso io stesso da otto anni.",
    reviewQuote:
      "Lo regalo a tutte le clienti che escono da un balayage. Si fidelizza al solo profumo.",
    reviewAuthor: "Eleonora",
    reviewSalon: "Eleonora Beauty",
    reviewCity: "Napoli",
    tint: "#5a3a52",
    tintDeep: "#311f2c",
  },
  {
    slug: "tahe-organic-care",
    brand: "Tahe",
    line: "Organic Care",
    name: "Maschera Idratante Bio",
    category: "Capelli",
    problem: ["Secchezza", "Idratazione"],
    format: "300 ml",
    inci:
      "Aqua, Cetearyl Alcohol, Behentrimonium Chloride, Aloe Barbadensis Leaf Juice, Olea Europaea Fruit Oil, Glycerin, Panthenol, Bisabolol.",
    usage:
      "Sui capelli lavati e tamponati, distribuire dalle lunghezze alle punte. Lasciare in posa 5–8 minuti. Risciacquare.",
    indications:
      "Capelli secchi, sfibrati da agenti atmosferici, esposizione solare, acqua dura.",
    founderNote:
      "La linea Organic Care è certificata Ecocert. Per chi cerca formule pulite senza compromessi sulla performance professionale.",
    reviewQuote:
      "La do come maschera settimanale nei kit di mantenimento domiciliare. Risultato tangibile dalla prima volta.",
    reviewAuthor: "Riccardo",
    reviewSalon: "Riccardo Hair Lab",
    reviewCity: "Bari",
    tint: "#6f8a5e",
    tintDeep: "#3f5235",
  },
  {
    slug: "cadiveu-brasil-cacau",
    brand: "Cadiveu",
    line: "Brasil Cacau",
    name: "Trattamento Brasil Cacau",
    category: "Trattamento",
    problem: ["Trattati", "Ricostruzione"],
    format: "1000 ml",
    inci:
      "Aqua, Cetrimonium Chloride, Hydrolyzed Wheat Protein, Theobroma Cacao Seed Butter, Glycerin, Panthenol.",
    usage:
      "Lavare con shampoo specifico, asciugare al 100%, applicare ciocca per ciocca, stirare a 230°C.",
    indications:
      "Capelli ricci ribelli, soggetti a crespo. Tre mesi di disciplina effettiva. Solo professionale.",
    founderNote:
      "Il Brasil Cacau è la firma Cadiveu nel mondo. Lo riservo a clienti che cercano una svolta tangibile nella gestione domestica.",
    reviewQuote:
      "Il trattamento che mi ha permesso di costruire una clientela di sole brasiliane fidelizzate. Stop.",
    reviewAuthor: "Antonia",
    reviewSalon: "AT Parrucchieri",
    reviewCity: "Crotone",
    tint: "#6b4226",
    tintDeep: "#3a2415",
  },
  {
    slug: "samudra-olio-rinforzante",
    brand: "Samudra Wellness",
    line: "Linea Tonificazione",
    name: "Olio Rinforzante Cute",
    category: "Cute",
    problem: ["Caduta", "Sottili"],
    format: "100 ml",
    inci:
      "Argania Spinosa Kernel Oil, Caffeine, Rosmarinus Officinalis Leaf Extract, Ginkgo Biloba Leaf Extract, Tocopherol.",
    usage:
      "Tre/quattro gocce sul cuoio capelluto, massaggiare con polpastrelli per due minuti. Lasciare in posa la notte o lavare dopo trenta minuti.",
    indications:
      "Caduta stagionale, capelli sottili, indeboliti da stress o post-partum. Caffeina e ginkgo stimolano il microcircolo.",
    founderNote:
      "Lo consiglio in coppia con il nostro shampoo lenitivo. È un protocollo che ha dato risultati misurabili in 90 giorni nei test che ho seguito personalmente.",
    reviewQuote:
      "Funziona davvero. Lo dico io che sono cinica. Su me stessa.",
    reviewAuthor: "Sara",
    reviewSalon: "Sara Beauty Concept",
    reviewCity: "Lecce",
    tint: "#3a5a72",
    tintDeep: "#1f3548",
  },

  // ═══════════════════════════════════════════════════════════════════
  //   PLACEHOLDER — 11 nuovi prodotti (Samudra + Tahe Botanic Sun)
  //   Descrizioni, INCI, note e pagelle da rifinire (Blocco B+C).
  //   Altezze da confermare (Blocco A).
  // ═══════════════════════════════════════════════════════════════════

  // ─── Samudra ─────────────────────────────────────────────────────────
  {
    slug: "samudra-fluido-corpo",
    brand: "Samudra Wellness",
    line: "Cosmetica Vegetale Italiana",
    name: "Fluido Corpo Burro di Cocco & Aloe",
    category: "Capelli e Corpo",
    problem: ["Secchezza", "Idratazione"],
    format: "200 ml",
    description: "Fluido nutriente e rinfrescante per pelli miste, delicate e sensibili — Corpo e Capelli.",
    inci: "Da compilare.",
    usage: "Da compilare.",
    indications: "Pelli miste, delicate e sensibili. Corpo e capelli.",
    founderNote: "In attesa della nota del fondatore.",
    reviewQuote: "In attesa della pagella del professionista.",
    reviewAuthor: "—",
    reviewSalon: "—",
    reviewCity: "—",
    tint: "#4d7ab0",
    tintDeep: "#22456f",
    realHeight: 175,
    studioIncluded: true,
    photos: ["/prodotti/samudra-fluido-corpo/front.png"],
  },
  {
    slug: "samudra-balsam-spray",
    brand: "Samudra Wellness",
    line: "Hair Care",
    name: "Balsam Spray Senza Risciacquo",
    category: "Capelli",
    problem: ["Secchezza", "Idratazione"],
    format: "100 ml",
    description: "Condizionatore spray senza risciacquo. Idratante e districante con Olio di Cocco e Vitamina E.",
    inci: "Da compilare.",
    usage: "Nebulizzare sui capelli asciutti o umidi. Non risciacquare.",
    indications: "Capelli disidratati, difficili da districare.",
    founderNote: "In attesa della nota del fondatore.",
    reviewQuote: "In attesa della pagella del professionista.",
    reviewAuthor: "—",
    reviewSalon: "—",
    reviewCity: "—",
    tint: "#d8a34b",
    tintDeep: "#8a6528",
    realHeight: 145,
    studioIncluded: true,
    photos: ["/prodotti/samudra-balsam-spray/front.png"],
  },
  {
    slug: "samudra-integratore-ambiente",
    brand: "Samudra Wellness",
    line: "Igiene Ambientale",
    name: "Integratore Naturale Ambiente",
    category: "Corpo",
    problem: ["Cute sensibile"],
    format: "500 ml",
    description: "Complesso microbiologico su base enzimatica. Migliora lo stato di igiene e la salute dell'ambiente, delle persone, degli animali.",
    inci: "Da compilare.",
    usage: "Nebulizzare nell'ambiente da trattare.",
    indications: "Ambienti domestici, spazi con animali, ambienti a rischio di carica batterica.",
    founderNote: "In attesa della nota del fondatore.",
    reviewQuote: "In attesa della pagella del professionista.",
    reviewAuthor: "—",
    reviewSalon: "—",
    reviewCity: "—",
    tint: "#a8c5d8",
    tintDeep: "#4a7590",
    realHeight: 230,
    studioIncluded: true,
    photos: ["/prodotti/samudra-integratore-ambiente/front.png"],
  },
  {
    slug: "samudra-dream-oil",
    brand: "Samudra Wellness",
    line: "Aromaterapia Ayurvedica",
    name: "Dream Oil",
    category: "Capelli e Corpo",
    problem: ["Secchezza"],
    format: "500 ml",
    description: "Olio da massaggio con Vaniglia e Arancio. Aromaterapia Ayurvedica.",
    inci: "Da compilare.",
    usage: "Applicare sulla pelle e massaggiare con movimenti circolari.",
    indications: "Per un rituale di massaggio nutriente e sensoriale.",
    founderNote: "In attesa della nota del fondatore.",
    reviewQuote: "In attesa della pagella del professionista.",
    reviewAuthor: "—",
    reviewSalon: "—",
    reviewCity: "—",
    tint: "#8a5aa8",
    tintDeep: "#4b2f5f",
    realHeight: 185,
    studioIncluded: true,
    photos: ["/prodotti/samudra-dream-oil/front.png"],
  },
  {
    slug: "samudra-burro-cocco",
    brand: "Samudra Wellness",
    line: "Aromaterapia Ayurvedica",
    name: "Burro di Cocco Olio da Massaggio",
    category: "Capelli e Corpo",
    problem: ["Secchezza", "Idratazione", "Trattati", "Ricostruzione"],
    format: "100 ml",
    description:
      "Olio professionale per la tua pelle, per sigillare un'idratazione profonda senza ungere e lenire fastidi cutanei come la pelle arrossata dopo una giornata di sole. Sui tuoi capelli invece, diventa il trattamento pre-shampoo professionale: penetra nella corteccia, ripristina il cemento lipidico e sigilla le doppie punte per capelli luminosi, setosi e morbidi. Il tocco magico, dal profumo tropicale irresistibile, per la tua body e hair-care routine.",
    features: [
      {
        title: "Pelli secche e desquamate",
        body:
          "L'Acido Laurico rimpolpa gli spazi intracellulari di gambe e braccia, eliminando l'effetto secco e asfittico.",
      },
      {
        title: "Spellatura post-sole",
        body:
          "Incolla le lamelle cornee superficiali inaridite dai raggi UV, prolungando l'abbronzatura.",
      },
      {
        title: "Perdita di elasticità cutanea",
        body:
          "L'Olio di Ricino rende i tessuti del corpo più resistenti alle trazioni — ottimo in gravidanza o durante cali di peso per prevenire le smagliature.",
      },
      {
        title: "Capelli svuotati e sfibrati (effetto paglia)",
        body:
          "Lavora come filler lipidico pre-lavaggio. Riempiendo la corteccia di grasso buono, impedisce al capello di spezzarsi o di assorbire umidità gonfiandosi (effetto crespo).",
      },
    ],
    keyIngredients: [
      {
        name: "Olio di Cocco (Cocos Nucifera Oil)",
        benefit:
          "L'Acido Laurico ha una molecola piccolissima e lineare: penetra negli strati profondi della pelle senza occludere, e sui capelli si infila sotto le squame della cuticola scendendo nella corteccia per ripristinare i lipidi interni",
      },
      {
        name: "Olio di Ricino (Ricinus Communis Seed Oil)",
        benefit:
          "L'Acido Ricinoleico lavora all'esterno: sulla pelle crea un film che blocca l'evaporazione dell'acqua; sui capelli innesca un effetto colla sulle cuticole danneggiate, sigillando il fusto e proteggendolo dallo sfregamento",
      },
    ],
    inci:
      "Cocos Nucifera Oil, Ricinus Communis Seed Oil, Parfum.",
    usage:
      "SOTTO LA DOCCIA (idratazione quotidiana). Applica sulla pelle ancora umida dopo la doccia: l'acqua residua crea un'emulsione con l'olio, facendolo assorbire in pochi secondi senza lasciare la pelle unta. NON usarlo mai su pelle asciutta per questo uso. — PER IL MASSAGGIO. Usa su pelle perfettamente asciutta per sfruttare la scorrevolezza dell'estere e prolungare il massaggio. — IMPACCO PRE-SHAMPOO CAPELLI. Rigorosamente su capelli asciutti e sporchi (l'acqua respinge l'olio). Distribuisci sfregandolo sulle lunghezze e insisti sulle punte — mai sulla cute. Posa 20 minuti (meglio con cuffia per sfruttare il calore), poi shampoo dalla buona forza lavante e passata di balsamo per chiudere le cuticole.",
    indications:
      "Pelli secche e desquamate, spellatura post-sole, perdita di elasticità cutanea, capelli sfibrati o dall'effetto paglia. Uso corpo e capelli — un unico prodotto per due rituali distinti.",
    founderNote:
      "Rientri a casa dopo una giornata sotto il sole. La pelle tira, le punte dei capelli sono rigide e opache. Invece di fiondarti in doccia, prendi il Burro di Cocco: qualche goccia sui palmi, un profumo tropicale caldissimo che si sprigiona subito, massaggi solo sulle lunghezze. Lo lasci in posa mentre ti rilassi. Poi doccia, shampoo che porta via l'olio in eccesso — quando esci, non ti asciughi del tutto. Riscaldi ancora il burro tra le mani e lo massaggi su gambe, addome e braccia. L'umidità residua lo emulsiona e la pelle lo assorbe in un istante. In venti minuti: pelle dissetata ed elastica, chioma luminosa a specchio, morbida e disciplinata, senza traccia di crespo.",
    reviewQuote: "In attesa della pagella del professionista.",
    reviewAuthor: "—",
    reviewSalon: "—",
    reviewCity: "—",
    tint: "#d6c1a4",
    tintDeep: "#8a6f4f",
    realHeight: 140,
    studioIncluded: true,
    photos: [
      "/prodotti/samudra-burro-cocco/front.png",
      "/prodotti/samudra-burro-cocco/back.png",
    ],
  },
  {
    slug: "samudra-gel-gambe-addome",
    brand: "Samudra Wellness",
    line: "Aromaterapia Ayurvedica",
    name: "Gel Lenitivo Tonificante Gambe e Addome",
    category: "Corpo",
    problem: ["Circolazione", "Muscolare", "Recupero sport", "Cute sensibile"],
    format: "200 ml",
    description:
      "Un gel crio-attivo per riattivare la circolazione e spegnere le infiammazioni sulla tua pelle. Sfrutta la potenza botanica di Artiglio del Diavolo, Ippocastano e Vite Rossa per drenare i liquidi in eccesso, sgonfiare le gambe pesanti e sciogliere le contratture muscolari. L'azione combinata di Mentolo e Canfora regala un \"effetto ghiaccio\" immediato che anestetizza la stanchezza e dona una sensazione di leggerezza assoluta. Ideale per chi sta molto in piedi, per il recupero post-sport o per dare tregua alla cervicale.",
    features: [
      {
        title: "Sindrome delle gambe pesanti (lavoro e caldo)",
        body:
          "Che sia per l'afa estiva o per 8 ore in piedi (o seduto a una scrivania), la gravità fa ristagnare i liquidi verso il basso. Il gel riattiva la pompa venosa, sgonfia le caviglie e toglie il senso di piombo dalle gambe.",
      },
      {
        title: "Recupero post-allenamento (acido lattico e contratture)",
        body:
          "Dopo una corsa, una partita o un allenamento intenso i muscoli sono infiammati. L'effetto ghiaccio del Mentolo allevia il dolore, mentre l'Artiglio del Diavolo scioglie l'indolenzimento muscolare favorendo lo smaltimento dell'acido lattico.",
      },
      {
        title: "Dolori articolari e cervicali",
        body:
          "Canfora e Artiglio del Diavolo lo rendono perfetto da massaggiare sul collo rigido, sui trapezi contratti o sulle articolazioni doloranti — sollievo analgesico rapido.",
      },
      {
        title: "Tonificazione addominale",
        body:
          "Massaggiato sulla pancia, il forte shock termico stimola intensamente il microcircolo locale, aiutando l'ossigenazione dei tessuti e combattendo la ritenzione idrica superficiale.",
      },
      {
        title: "Sollievo post-sole (con attenzione)",
        body:
          "In estate rinfresca le gambe bollenti a fine giornata. ATTENZIONE: non applicare su pelle ustionata o con eritemi forti — alcol e mentolo brucerebbero in modo insopportabile.",
      },
    ],
    keyIngredients: [
      {
        name: "Artiglio del Diavolo (Harpagophytum Procumbens)",
        benefit:
          "Il più potente antinfiammatorio naturale esistente. In un gel per gambe diventa un unguento terapeutico capace di lenire dolori articolari e muscolari",
      },
      {
        name: "Ippocastano · Mirtillo · Vite Rossa",
        benefit:
          "Il tris d'assi per il microcircolo. Non c'è niente di meglio in natura per rinforzare le pareti di vene e capillari — vasoprotettori eccezionali che favoriscono il ritorno venoso e sgonfiano i ristagni di liquidi",
      },
      {
        name: "Mentolo · Canfora · Olio di Menta Piperita",
        benefit:
          "Crioterapia naturale. Il mix agisce come vasocostrittore superficiale: il freddo intenso anestetizza il dolore muscolare, blocca il senso di gonfiore e riattiva di riflesso la circolazione profonda",
      },
    ],
    inci:
      "Aqua, Alcohol Denat., Harpagophytum Procumbens Extract, Aesculus Hippocastanum Extract, Vitis Vinifera Leaf Extract, Vaccinium Myrtillus Fruit Extract, Menthol, Camphor, Mentha Piperita Oil, Carbomer, Triethanolamine, Parfum.",
    usage:
      "IL PROTOCOLLO D'USO — La direzione è legge: due erogazioni sulle mani e massaggia SEMPRE ed esclusivamente dal basso verso l'alto. Parti dalle caviglie e sali verso ginocchia e cosce con movimenti circolari decisi — aiuta fisicamente sangue e linfa a risalire verso il cuore. PER CERVICALE E SPALLE: piccola quantità sulle zone contratte, massaggia fino ad assorbimento (rapidissimo grazie all'alcol). TRUCCO ESTIVO: tieni il flacone in FRIGORIFERO — applicato ghiacciato moltiplica l'effetto vasocostrittore e antinfiammatorio per dieci. AVVERTENZA TASSATIVA: dopo l'uso lavati subito le mani con acqua e sapone — se ti tocchi gli occhi con residui di Mentolo e Canfora il bruciore è intenso.",
    indications:
      "Gambe pesanti, ritenzione idrica, caviglie gonfie, contratture muscolari post-sport, cervicalgia, dolori articolari, addome da tonificare. Evitare su pelle ustionata o con eritemi.",
    founderNote:
      "Finisci un turno di lavoro massacrante, in piedi per ore, e il caldo estivo ha trasformato le tue gambe in due blocchi di cemento. Le caviglie gonfie, i polpacci che pulsano. Arrivi a casa, ti togli finalmente le scarpe e vai in bagno. Prendi il flacone di Gel Lenitivo, eroghi una dose generosa sulle mani e inizi a massaggiare dalle caviglie salendo forte verso le ginocchia. Prima ancora di finire, ti colpisce un profumo balsamico fortissimo di menta e canfora che libera il respiro. Sulla pelle, un'ondata di freddo polare che penetra nei muscoli. Senti letteralmente il dolore e il gonfiore che si congelano e svaniscono. Il gel si asciuga mentre massaggi, senza ungere, e ti ritrovi con le gambe leggere, sgonfie, riposate, pronte per godere il resto della serata. Stesso discorso dopo lo sport.",
    reviewQuote: "In attesa della pagella del professionista.",
    reviewAuthor: "—",
    reviewSalon: "—",
    reviewCity: "—",
    tint: "#7ec8c4",
    tintDeep: "#3d7a76",
    realHeight: 170,
    studioIncluded: true,
    photos: [
      "/prodotti/samudra-gel-gambe-addome/front.png",
      "/prodotti/samudra-gel-gambe-addome/back.png",
    ],
  },
  {
    slug: "samudra-olio-jojoba",
    brand: "Samudra Wellness",
    line: "Aromaterapia Ayurvedica",
    name: "Olio di Jojoba Idratante",
    category: "Capelli e Corpo",
    problem: ["Secchezza", "Idratazione"],
    format: "1000 ml",
    description: "Olio di Jojoba puro idratante. Uso professionale e domestico.",
    inci: "Da compilare.",
    usage: "Applicare puro o miscelato ad altri oli sulla pelle o sui capelli.",
    indications: "Pelle secca, capelli disidratati, cute sensibile.",
    founderNote: "In attesa della nota del fondatore.",
    reviewQuote: "In attesa della pagella del professionista.",
    reviewAuthor: "—",
    reviewSalon: "—",
    reviewCity: "—",
    tint: "#c9a04a",
    tintDeep: "#7c5c1c",
    realHeight: 240,
    studioIncluded: true,
    photos: ["/prodotti/samudra-olio-jojoba/front.png"],
  },
  {
    slug: "samudra-bliss-oil",
    brand: "Samudra Wellness",
    line: "Aromaterapia Ayurvedica",
    name: "Bliss Oil",
    category: "Capelli e Corpo",
    problem: ["Secchezza"],
    format: "500 ml",
    description: "Olio da massaggio Incenso e Mirra. Nutriente, riequilibrante e rilassante.",
    inci: "Da compilare.",
    usage: "Applicare sulla pelle e massaggiare con movimenti lenti e profondi.",
    indications: "Rituale rilassante di fine giornata, riequilibrio corpo-mente.",
    founderNote: "In attesa della nota del fondatore.",
    reviewQuote: "In attesa della pagella del professionista.",
    reviewAuthor: "—",
    reviewSalon: "—",
    reviewCity: "—",
    tint: "#d6c19a",
    tintDeep: "#8a6f3f",
    realHeight: 180,
    studioIncluded: true,
    photos: ["/prodotti/samudra-bliss-oil/front.png"],
  },
  {
    slug: "samudra-elixir-remedy",
    brand: "Samudra Wellness",
    line: "Aromaterapia Ayurvedica",
    name: "Elixir Remedy — Trattamento di Idratazione Profonda",
    category: "Capelli",
    problem: [
      "Secchezza",
      "Idratazione",
      "Trattati",
      "Ricostruzione",
      "Cute sensibile",
    ],
    format: "300 ml",
    description:
      "Il vero elisir di rinascita per la tua cute e le tue lunghezze, prima ancora di entrare in doccia. Un trattamento di idratazione profonda che agisce in modo rivoluzionario: si applica a secco, prima dello shampoo, per creare uno scudo nutritivo intensivo. Un infuso concentrato di oli nobili di Macadamia e Jojoba penetra nella fibra sfibrata, mentre gli estratti di Aloe e Cetriolo dissetano e leniscono la cute secca o mista. Prepara la testa alla detersione, azzerando l'effetto \"paglia\" e restituendo un capello districato, elastico e di una brillantezza assoluta.",
    features: [
      {
        title: "Cute tesa, secca o desquamata",
        body:
          "I mucopolisaccaridi dell'Aloe e del Cetriolo agiscono come umettanti direttamente sul cuoio capelluto, calmano il prurito e ripristinano il film idrolipidico cutaneo compromesso.",
      },
      {
        title: "Svuotamento lipidico della corteccia (effetto paglia)",
        body:
          "Per capelli inariditi da sole, cloro o decolorazioni: gli acidi grassi della Macadamia penetrano nella corteccia ripristinando il cemento lipidico tra le fibre di cheratina, ridando flessibilità e impedendo al fusto di spezzarsi.",
      },
      {
        title: "Danni meccanici da frizione (lavaggio aggressivo)",
        body:
          "Il lavaggio su capello secco crea attrito e rottura. La molecola dell'Esterquat neutralizza le cariche elettrostatiche e lubrifica le squame prima del lavaggio, permettendo allo shampoo di pulire senza aggredire.",
      },
      {
        title: "Rigidità ambientale (salsedine, vento, cloro)",
        body:
          "Smonta letteralmente la rigidità del capello incrostato dagli agenti esterni. I lipidi sciolgono le incrostazioni saline a secco, preparando la chioma a una detersione fluida.",
      },
    ],
    keyIngredients: [
      {
        name: "Olio di Macadamia",
        benefit:
          "Acido Palmitoleico e Oleico a catena corta oltrepassano la cuticola e penetrano nella corteccia per rimpolpare la matrice lipidica in cui è immersa la cheratina, restituendo elasticità strutturale",
      },
      {
        name: "Olio di Jojoba (Simmondsia Chinensis)",
        benefit:
          "Esteri cerosi che agiscono all'esterno: filmano la cuticola bloccando l'evaporazione dell'acqua senza occludere il capello — sinergia con la Macadamia",
      },
      {
        name: "Dipalmitoylethyl Hydroxyethylmonium Methosulfate",
        benefit:
          "Esterquat cationico che si aggancia magneticamente solo dove ci sono danni (cariche negative), appiattendo la cuticola. Districante senza siliconi né dimethicone — sicuro sulla cute",
      },
      {
        name: "Estratti di Aloe e Cetriolo",
        benefit:
          "Mucopolisaccaridi umettanti che legano l'acqua alla pelle: dissetano il cuoio capelluto secco e spengono le infiammazioni, calmando il prurito",
      },
      {
        name: "Vitamina E (Tocoferolo)",
        benefit:
          "Antiossidante che protegge lipidi e cheratina dallo stress ossidativo",
      },
    ],
    inci:
      "Aqua, Macadamia Ternifolia Seed Oil, Simmondsia Chinensis (Jojoba) Seed Oil, Aloe Barbadensis Leaf Extract, Cucumis Sativus (Cucumber) Fruit Extract, Argania Spinosa Kernel Oil, Dipalmitoylethyl Hydroxyethylmonium Methosulfate, Tocopherol, Jasminum Officinale Flower Oil, Parfum. — Senza Dimethicone, senza polimeri plastici, non occlude i follicoli.",
    usage:
      "IL RITUALE PRE-SHAMPOO. 1) Applica su capelli sporchi e rigorosamente ASCIUTTI — l'acqua respingerebbe gli oli, a secco l'assorbimento dell'Acido Palmitoleico è massimo. 2) Distribuisci partendo dalla cute e scendi sulle lunghezze, massaggia il cuoio capelluto per far penetrare gli estratti lenitivi e pettina i capelli. 3) Indossa una cuffia da doccia — il calore corporeo apre le squame e permette ai lipidi di penetrare fino alla matrice della corteccia. 4) Lascia in posa minimo 5 minuti, ideale 15-20. 5) Entra in doccia, sciacqua abbondantemente e procedi con lo shampoo.",
    indications:
      "Capelli sfibrati, secchi, opachi. Cute secca o mista, tesa, con prurito o desquamazione lieve. Chiome danneggiate da sole, cloro, decolorazioni o styling termico. Uso esclusivamente pre-shampoo, a capelli asciutti.",
    founderNote:
      "Sei a casa, è il momento di lavare i capelli, ma li senti aridi, rigidi e la cute ti prude leggermente per la disidratazione. Invece di entrare subito in doccia e aggredirli con l'acqua, prendi l'Elixir Remedy. A capelli completamente asciutti, applichi questa crema morbida dalle radici alle punte, massaggi il cuoio capelluto con i polpastrelli — senti immediatamente il fresco dell'Aloe che lenisce la pelle che tira. Pettini le lunghezze, indossi una cuffia e aspetti. In quei minuti, mentre ti rilassi, gli acidi grassi della Macadamia si fanno strada sotto le tue cuticole, scendono nella corteccia a ridare vita alla struttura interna. Dopo almeno 10 minuti di posa apri l'acqua ed entri in doccia: prima ancora di applicare lo shampoo, passi le mani tra i capelli e li senti già trasformati — la molecola condizionante li ha resi scivolosi e districati. Fai lo shampoo, sciacqui via tutto e, quando asciughi, li ritrovi elastici, forti e nutriti dal profondo, senza il minimo accenno di crespo.",
    reviewQuote: "In attesa della pagella del professionista.",
    reviewAuthor: "—",
    reviewSalon: "—",
    reviewCity: "—",
    tint: "#b6c9c0",
    tintDeep: "#5b7c6e",
    realHeight: 190,
    studioIncluded: true,
    // photos: da aggiungere quando Carmine caricherà le immagini in
    // /public/prodotti/samudra-elixir-remedy/
  },

  // ─── Tahe Botanic Sun ────────────────────────────────────────────────
  {
    slug: "tahe-protection-shampoo",
    brand: "Tahe",
    line: "Botanic Sun",
    name: "Protection Shampoo",
    category: "Capelli",
    problem: ["Trattati", "Ricostruzione", "Secchezza"],
    format: "300 ml",
    description:
      "Uno Shampoo Detox Protettivo progettato per eliminare radicalmente ogni residuo di sale, cloro, sabbia e filtri solari resistenti all'acqua. Arricchito con Ceramidi e Cheratina Vegetale, disinnesca chimicamente i metalli pesanti che causano opacità e riflessi verdastri. Prepara perfettamente la fibra capillare, lasciandola pulita, ricettiva e pronta per i trattamenti di ricostruzione successivi.",
    features: [
      {
        title: "Accumulo di residui ostinati",
        body:
          "Rimuove strati di creme solari per capelli, oli resistenti all'acqua, sudore e sabbia che ostruiscono i follicoli e appesantiscono le radici.",
      },
      {
        title: "Intossicazione da cloro e salsedine",
        body:
          "Elimina fisicamente i cristalli di sale e disinnesca chimicamente il cloro, rimuovendo il fastidioso \"odore di piscina\" che spesso rimane sui capelli.",
      },
      {
        title: "Riflessi verdastri e opacità",
        body:
          "Il sistema chelante cattura rame e metalli pesanti disciolti nell'acqua calcarea che si depositano sulla fibra e virano il colore verso il verde.",
      },
      {
        title: "Preparazione del capello (effetto primer)",
        body:
          "Sgrassa a fondo e apre delicatamente le squame — il capello assorbe al 100% le Ceramidi della Maschera o del balsamo applicati dopo.",
      },
    ],
    keyIngredients: [
      {
        name: "Sistema Chelante (Sodium Polyitaconate + Disodium EDTA)",
        benefit:
          "Fa il vero lavoro Detox: cattura rame e metalli pesanti dell'acqua calcarea, del sale e del cloro — azzera i riflessi verdi",
      },
      {
        name: "Complesso di Ricostruzione (Ceramide NP + AP, Phytosphingosine, Hydrolyzed Vegetable Protein)",
        benefit:
          "Ceramidi e cheratina vegetale che iniziano a riparare le micro-lesioni della fibra già durante il lavaggio",
      },
      {
        name: "Complesso Idratante 3D (Xylitylglucoside + Anhydroxylitol + Xylitol)",
        benefit:
          "Tris di zuccheri derivati dal legno — calamita per l'acqua che mantiene l'idratazione dentro la corteccia",
      },
    ],
    inci:
      "Aqua, Sodium Laureth Sulfate, Sodium Lauryl Sulfate, Cocamidopropyl Betaine, Sodium Polyitaconate, Disodium EDTA, Ceramide NP, Ceramide AP, Phytosphingosine, Hydrolyzed Vegetable Protein, Xylitylglucoside, Anhydroxylitol, Xylitol, Panthenol, Tocopheryl Acetate, Parfum.",
    usage:
      "USA CON CRITERIO — il potere lavante è alto. 1) BAGNA ABBONDANTEMENTE: i capelli devono essere intrisi d'acqua per diluire la forza dei tensioattivi. 2) DOSAGGIO: piccola quantità (fa moltissima schiuma grazie a SLES/SLS). 3) MASSAGGIO: concentrati ESCLUSIVAMENTE sulla cute. Non strofinare le lunghezze — lascia che sia la schiuma, scivolando verso il basso durante il risciacquo, a lavare via il sale e i residui dalle punte. 4) RISCIACQUO E SIGILLO: sciacqua con cura, poi TASSATIVO applicare subito la Protection Mask o un balsamo ricco per ripristinare il pH acido, chiudere le cuticole e ammorbidire le lunghezze — altrimenti risulterebbero troppo sgrassate.",
    indications:
      "Uso post-mare, post-piscina, dopo giornate al sole con creme solari resistenti all'acqua. Capelli con riflessi verdastri da acqua clorata, chiome cariche di salsedine e residui, preparazione a trattamenti ricostruttivi profondi.",
    founderNote:
      "Sei a fine giornata dopo otto ore tra sabbia rovente, bagni in mare e un tuffo finale in piscina. Entri in doccia e senti i capelli come un blocco unico: rigidi, appiccicosi di crema solare, carichi di salsedine. Bagni abbondantemente sotto il getto tiepido. Una piccola noce di Protection Shampoo massaggiata sulla cute: immediatamente si sprigiona una schiuma densa e corposa che fa scivolare via tutto lo sporco e la pesantezza. Non strofini le punte — lasci semplicemente che la schiuma scenda mentre risciacqui. Sotto le dita senti il capello cambiare consistenza: fa quasi attrito, perché è stato sgrassato a fondo, letteralmente purificato da ogni granello di sabbia e particella di cloro. L'odore di piscina è sparito. La fibra respira ed è perfettamente pulita. Tamponi l'acqua in eccesso — sei pronto per applicare la maschera rigenerante, sapendo che penetrerà al massimo della sua potenza.",
    reviewQuote: "In attesa della pagella del professionista.",
    reviewAuthor: "—",
    reviewSalon: "—",
    reviewCity: "—",
    tint: "#7ec4d4",
    tintDeep: "#2f7a8c",
    realHeight: 175,
    studioIncluded: true,
    photos: [
      "/prodotti/tahe-protection-shampoo/front.png",
      "/prodotti/tahe-protection-shampoo/back.png",
    ],
  },
  {
    slug: "tahe-protection-mask",
    brand: "Tahe",
    line: "Botanic Sun",
    name: "Protection Mask",
    category: "Capelli",
    problem: ["Trattati", "Ricostruzione", "Secchezza"],
    format: "300 ml",
    description:
      "La maschera che protegge e ripara in profondità i danni causati da sole, sale e cloro. Grazie all'azione sinergica di Ceramidi e Cheratina Vegetale, ricostruisce la fibra capillare dall'interno, restituendo forza, morbidezza e una brillantezza estrema.",
    features: [
      {
        title: "Riflessi verdastri e opacità (effetto detox)",
        body:
          "Elimina chimicamente i residui di metalli pesanti, rame e cloro che si accumulano sulla cuticola dopo i bagni in piscina o i lavaggi con acqua calcarea — cause delle fastidiose alterazioni di colore.",
      },
      {
        title: "Sfaldamento della cuticola e rottura",
        body:
          "Ricompatta le squame sollevate dallo stress termico (sole, phon) e chimico, impedendo al capello di spezzarsi o di formare doppie punte.",
      },
      {
        title: "Svuotamento della fibra",
        body:
          "Riempie le micro-lesioni del fusto che rendono il capello fragile, sottile e simile a paglia dopo lunghe esposizioni ambientali.",
      },
      {
        title: "Disidratazione estrema",
        body:
          "Sigilla l'umidità vitale all'interno della corteccia — idratazione tridimensionale che resiste anche alle temperature più elevate.",
      },
    ],
    keyIngredients: [
      {
        name: "Complesso Detox (Disodium EDTA + Acido Glicolico)",
        benefit:
          "Il Disodium EDTA è una calamita che cattura e neutralizza metalli e minerali (rame delle piscine) prima che ossidino il capello creando riflessi verdi. L'Acido Glicolico leviga la cuticola e purifica la superficie",
      },
      {
        name: "Cheratina Vegetale (Hydrolyzed Vegetable Protein)",
        benefit:
          "Proteine idrolizzate vegetali che penetrano in profondità sostituendo la cheratina naturale danneggiata — ricostruiscono la struttura interna della fibra",
      },
      {
        name: "Cemento Lipidico (Ceramide NP + Ceramide AP + Phytosphingosine)",
        benefit:
          "Pool di ceramidi purissime che riproducono i lipidi naturali del capello. Incollano saldamente le squame della cuticola, bloccano la fuoriuscita d'acqua e creano uno scudo impenetrabile",
      },
      {
        name: "Complesso Idratante 3D (Xylitylglucoside + Anhydroxylitol + Xylitol)",
        benefit:
          "Zuccheri derivati dal legno che massimizzano le riserve d'acqua del capello, prevenendo l'essiccazione causata da sale e sole",
      },
    ],
    inci:
      "Aqua, Cetearyl Alcohol, Behentrimonium Chloride, Hydrolyzed Vegetable Protein, Ceramide NP, Ceramide AP, Phytosphingosine, Xylitylglucoside, Anhydroxylitol, Xylitol, Disodium EDTA, Glycolic Acid, Panthenol, Tocopheryl Acetate, Parfum.",
    usage:
      "IL RITUALE DETOX POST-MARE/PISCINA. 1) PREPARAZIONE: dopo lo shampoo tampona molto bene con un asciugamano in microfibra — se il capello è troppo bagnato, l'acqua fa da barriera e diluisce i principi attivi. 2) APPLICAZIONE: una noce di prodotto (la quantità varia con la lunghezza), distribuisci uniformemente da metà lunghezze alle punte. Per capelli spessi aiutati con un pettine a denti larghi per garantire copertura totale di ogni ciocca. 3) POSA: 5-10 minuti — fondamentale per permettere all'azione chelante di estrarre i metalli e alle ceramidi di ancorarsi. 4) RISCIACQUO: acqua TIEPIDA (non bollente — non riaprire le squame) finché l'acqua non risulta limpida. 5) FREQUENZA: 1-2 volte a settimana al posto del balsamo normale, per un'azione d'urto rigenerante.",
    indications:
      "Capelli reduci da mare, piscina, sole prolungato. Chiome bionde/decolorate con riflessi verdastri, capelli rigidi effetto scopa, cuticola sollevata, disidratazione da stress termico e chimico. Perfetta in coppia col Protection Shampoo.",
    founderNote:
      "È sabato sera. Hai passato l'intera giornata in piscina, alternando bagni e tintarella. I capelli sono rigidi, effetto scopa, difficili da pettinare, e se sei bionda o schiarita noti quel leggerissimo — orribile — riflesso verdastro. Sotto la doccia fai il tuo shampoo abituale per lavare via il grosso del sudore. Invece del balsamo veloce, strizzi benissimo i capelli e tamponi con un asciugamano per togliere ogni goccia in eccesso. Una noce abbondante di Protection Mask da metà lunghezze alle punte, pettini per distribuire. Lasci in posa 10 minuti reali — nel frattempo insaponi il corpo o fai uno scrub. In quei minuti la maschera lavora come una spugna: risucchia letteralmente i minerali del cloro che stavano virando il colore al verde, mentre la cheratina vegetale penetra a riparare le squame bruciate dal sole. Risciacqui abbondantemente con acqua tiepida. Quando esci dalla doccia il pettine scivola senza incontrare resistenza. Asciugando: il riflesso verde è scomparso, il colore è tornato brillante, la texture non è più rigida ma fluida ed elastica. In 10 minuti hai annullato tutti i danni della giornata, riportando il capello allo stato ottimale.",
    reviewQuote: "In attesa della pagella del professionista.",
    reviewAuthor: "—",
    reviewSalon: "—",
    reviewCity: "—",
    tint: "#7ec4d4",
    tintDeep: "#2f7a8c",
    realHeight: 95,
    studioIncluded: true,
    photos: ["/prodotti/tahe-protection-mask/front.png"],
  },
  {
    slug: "tahe-protection-dual",
    brand: "Tahe",
    line: "Botanic Sun",
    name: "Protection Dual",
    category: "Capelli",
    problem: ["Trattati", "Secchezza"],
    format: "300 ml",
    description:
      "Difendi i tuoi capelli dallo stress termico — sole, phon, piastre — e dall'inquinamento. Un unico gesto per lunghezze morbide, luminose, senza effetto crespo e senza doppie punte.",
    features: [
      {
        title: "La Prevenzione, prima del sole",
        body:
          "Vaporizzato a secco al mattino o appena arrivi in spiaggia, crea una pellicola invisibile e isolante: il capello è sigillato, respinge acqua salata e cloro, e i filtri UV fanno da scudo termico dal primo raggio.",
      },
      {
        title: "Il Pronto Intervento, dopo ogni bagno",
        body:
          "Su capelli umidi disinnesca i metalli pesanti responsabili dei riflessi verdastri, districa i nodi senza strappare la fibra fragile e reintegra i filtri solari che l'acqua ha parzialmente lavato via.",
      },
      {
        title: "Il Ritocco Anti-Crespo, sotto l'ombrellone",
        body:
          "Vento e salsedine evaporata sollevano le cuticole e creano l'effetto \"paglia\". Qualche vaporizzata a secco reidrata istantaneamente le lunghezze grazie al pantenolo, abbassa l'elettricità statica e restituisce morbidezza in ordine anche in spiaggia.",
      },
      {
        title: "La Ricostruzione la sera, prima del phon",
        body:
          "A cuticola aperta, proteine e ceramidi penetrano nel fusto per ripararlo. Gli oli leggeri (Undecane e Tridecane) creano contemporaneamente la barriera termoprotettiva indispensabile per non bruciare i capelli con phon e piastra.",
      },
      {
        title: "Lo Scudo Termico tutto l'anno",
        body:
          "Non è solo un solare da estate. Gli emollienti vegetali filmano il capello ogni giorno e impediscono che il calore di piastra e phon bruci la fibra: è il termoprotettore che sostituisce quello che avevi in cassetto.",
      },
      {
        title: "L'Anti-Inquinamento 365 giorni",
        body:
          "In città i metalli dello smog e i residui dell'acqua calcarea si depositano sui capelli opacizzandoli. La formula lavora tutto l'anno catturando queste impurità metropolitane, mantenendo il colore vibrante e le lunghezze leggere ben oltre l'estate.",
      },
    ],
    keyIngredients: [
      {
        name: "Phenylbenzimidazole Sulfonic Acid",
        benefit: "filtro solare puro ad alta stabilità: blocca i raggi UV prima che ossidino il colore",
      },
      {
        name: "Sodium Polyitaconate + Acido Lattico",
        benefit: "chelanti che catturano i metalli pesanti di cloro, smog e acqua calcarea",
      },
      {
        name: "Pantenolo + complesso Xylitylglucoside",
        benefit: "provitamina B5 e zuccheri igroscopici che intrappolano l'umidità dentro la fibra",
      },
      {
        name: "Proteine Vegetali Idrolizzate + Ceramide NP",
        benefit: "riempiono le micro-lesioni del fusto e cementano le squame della cuticola",
      },
      {
        name: "Undecane e Tridecane",
        benefit: "film termo-protettivo invisibile: distribuiscono il calore di phon e piastra",
      },
    ],
    inci:
      "Aqua, Phenylbenzimidazole Sulfonic Acid, Sodium Polyitaconate, Lactic Acid, Panthenol, Xylitylglucoside, Anhydroxylitol, Xylitol, Hydrolyzed Vegetable Protein, Ceramide NP, Undecane, Tridecane.",
    usage:
      "Agita energicamente il flacone prima di ogni utilizzo per attivare la formula bifasica. Vaporizza a 15-20 cm di distanza, solo da metà lunghezze alle punte, evitando le radici. Se applicato sui capelli umidi, pettina con denti larghi per distribuire prima dell'asciugatura; se a secco, passa le mani tra le ciocche. Non risciacquare — è un leave-in. Dosaggio: 2-3 spruzzi per capelli corti o sottili, 4-6 per capelli medi, 7-10 per capelli lunghi, spessi o ricci.",
    indications:
      "Capelli esposti a stress termico (sole, phon, piastra) e inquinamento urbano. Pre e post mare, pre e post piscina, quotidianamente prima dello styling a caldo. Adatto a tutti i tipi di capello, anche colorati.",
    founderNote:
      "Ho smesso di consigliare due prodotti diversi — uno per il mare, uno per la piastra — perché questo li fa entrambi meglio. Da giugno lo tengo in valigia; da ottobre migra sul banco del salone tutto l'anno.",
    reviewQuote:
      "Le mie clienti me lo chiedono già a maggio. Le doppie punte non compaiono più tra un taglio e l'altro, e la piastra scivola sui capelli senza friggerli. Rara la sensazione di aver risolto due problemi con uno spruzzo.",
    reviewAuthor: "Chiara",
    reviewSalon: "Studio Salvi",
    reviewCity: "Foggia",
    tint: "#7ec4d4",
    tintDeep: "#2f7a8c",
    realHeight: 210,
    studioIncluded: true,
    photos: ["/prodotti/tahe-protection-dual/front.png"],
  },
];

export function getProductBySlug(slug: string): Product | undefined {
  return PRODUCTS.find((p) => p.slug === slug);
}
