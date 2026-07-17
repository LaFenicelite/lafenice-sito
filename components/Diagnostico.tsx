"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Link from "next/link";
import { GoldButton } from "./ui/gold-button";
import { SplitChars } from "./SplitChars";

/**
 * Diagnostico — il cuore consulenziale del sito.
 * 5 domande -> diagnosi personalizzata -> 2-3 prodotti raccomandati (placeholder).
 *
 * Flusso:
 *   intro -> q1 -> q2 -> q3 -> q4 -> q5 -> elaborazione (2s) -> risultato
 *
 * Animazione "elaborazione diagnostica": linee oro che si compongono al centro.
 */

type Question = {
  id: string;
  prompt: string;
  options: string[];
  multi?: boolean;
};

const QUESTIONS: Question[] = [
  {
    id: "q1",
    prompt: "Qual è la principale problematica del tuo capello?",
    options: [
      "Caduta",
      "Forfora",
      "Secchezza",
      "Capelli sottili",
      "Capelli trattati chimicamente",
      "Cute sensibile",
      "Nessuna problematica specifica",
    ],
  },
  {
    id: "q2",
    prompt: "Come descriveresti la tua cute?",
    options: ["Grassa", "Secca", "Mista", "Sensibile", "Equilibrata"],
  },
  {
    id: "q3",
    prompt: "Hai effettuato trattamenti chimici nell'ultimo anno?",
    options: ["Decolorazione", "Colorazione", "Stiratura", "Permanente", "Nessuno"],
  },
  {
    id: "q4",
    prompt: "Senti prurito, irritazione o tensione cutanea?",
    options: ["Spesso", "Talvolta", "Mai"],
  },
  {
    id: "q5",
    prompt: "Qual è il tuo obiettivo principale?",
    options: ["Rinforzare", "Idratare", "Ricostruire", "Lenire", "Mantenere"],
  },
];

// PLACEHOLDER: catalogo prodotti — verrà collegato al CMS reale
type Product = {
  slug: string;
  name: string;
  line: string;
  tint: string; // colore tinta della fenice associata
  tintDeep: string;
};

const PRODUCT_CATALOG: Record<string, Product> = {
  "samudra-shampoo-lenitivo": {
    slug: "samudra-shampoo-lenitivo",
    name: "Shampoo Lenitivo Cute",
    line: "Samudra Wellness",
    tint: "#7ea08a",
    tintDeep: "#4f6b59",
  },
  "tahe-keratin-gold": {
    slug: "tahe-keratin-gold",
    name: "Keratin Gold Treatment",
    line: "Tahe",
    tint: "#c9a96e",
    tintDeep: "#7d5d24",
  },
  "cadiveu-acai-oil": {
    slug: "cadiveu-acai-oil",
    name: "Açaí Oil Ricostruttivo",
    line: "Cadiveu",
    tint: "#5a3a52",
    tintDeep: "#311f2c",
  },
  "tahe-organic-care": {
    slug: "tahe-organic-care",
    name: "Organic Care Idratante",
    line: "Tahe",
    tint: "#6f8a5e",
    tintDeep: "#3f5235",
  },
};

type Answers = Record<string, string>;

function diagnose(answers: Answers): {
  title: string;
  text: string;
  products: Product[];
} {
  // Logica deterministica leggera basata su keyword.
  // PLACEHOLDER: in produzione collegare a un motore di raccomandazione reale.
  const tags: string[] = [];
  const a1 = answers.q1 ?? "";
  const a2 = answers.q2 ?? "";
  const a3 = answers.q3 ?? "";
  const a4 = answers.q4 ?? "";
  const a5 = answers.q5 ?? "";

  if (a1.includes("Caduta")) tags.push("rinforzo bulbo");
  if (a1.includes("Forfora")) tags.push("equilibrio cute");
  if (a1.includes("Secchezza")) tags.push("idratazione");
  if (a1.includes("trattati")) tags.push("ricostruzione fibra");
  if (a1.includes("sensibile")) tags.push("lenizione");
  if (a2 === "Sensibile" || a4 === "Spesso") tags.push("lenizione");
  if (a3 !== "Nessuno") tags.push("riparazione post-trattamento");
  if (a5) tags.push(a5.toLowerCase());

  const uniq = Array.from(new Set(tags));

  // Mini-narrativa
  const titleParts: string[] = [];
  if (a2) titleParts.push(`Cute ${a2.toLowerCase()}`);
  if (a1 && !a1.includes("Nessuna")) titleParts.push(a1.toLowerCase());
  const title = titleParts.length
    ? titleParts.join(" con tendenza a ")
    : "Profilo equilibrato";

  const text = `Necessità: ${uniq.slice(0, 3).join(" + ") || "mantenimento"}. La tua routine ideale lavora in armonia su cuoio capelluto e fibra capillare.`;

  // Selezione prodotti
  let chosen: Product[] = [];
  if (tags.includes("lenizione"))
    chosen.push(PRODUCT_CATALOG["samudra-shampoo-lenitivo"]);
  if (tags.includes("ricostruzione fibra") || tags.includes("riparazione post-trattamento"))
    chosen.push(PRODUCT_CATALOG["cadiveu-acai-oil"]);
  if (tags.includes("idratazione")) chosen.push(PRODUCT_CATALOG["tahe-organic-care"]);
  if (tags.includes("rinforzo bulbo")) chosen.push(PRODUCT_CATALOG["tahe-keratin-gold"]);
  if (chosen.length < 2) chosen.push(PRODUCT_CATALOG["tahe-keratin-gold"]);
  if (chosen.length < 3) chosen.push(PRODUCT_CATALOG["tahe-organic-care"]);

  // unicità
  const seen = new Set<string>();
  chosen = chosen.filter((p) => {
    if (seen.has(p.slug)) return false;
    seen.add(p.slug);
    return true;
  });

  return { title, text, products: chosen.slice(0, 3) };
}

type Phase = "intro" | "quiz" | "processing" | "result";

export function Diagnostico() {
  const [phase, setPhase] = useState<Phase>("intro");
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Answers>({});

  const progress = useMemo(() => {
    if (phase === "intro") return 0;
    if (phase === "quiz") return ((step + 0.5) / QUESTIONS.length) * 100;
    if (phase === "processing") return 100;
    return 100;
  }, [phase, step]);

  const result = useMemo(() => {
    return phase === "result" ? diagnose(answers) : null;
  }, [phase, answers]);

  function start() {
    setStep(0);
    setAnswers({});
    setPhase("quiz");
  }
  function chooseOption(opt: string) {
    const q = QUESTIONS[step];
    setAnswers((a) => ({ ...a, [q.id]: opt }));
    if (step < QUESTIONS.length - 1) {
      setTimeout(() => setStep((s) => s + 1), 280);
    } else {
      setTimeout(() => setPhase("processing"), 280);
    }
  }
  function back() {
    if (phase === "quiz" && step > 0) setStep((s) => s - 1);
  }
  function reset() {
    setPhase("intro");
    setStep(0);
    setAnswers({});
  }

  useEffect(() => {
    if (phase === "processing") {
      const t = setTimeout(() => setPhase("result"), 2200);
      return () => clearTimeout(t);
    }
  }, [phase]);

  // === Scroll-driven title reveal ===
  const titleRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!titleRef.current) return;
    gsap.registerPlugin(ScrollTrigger);
    gsap.set(titleRef.current, { opacity: 0, y: 60 });
    const tw = gsap.to(titleRef.current, {
      opacity: 1,
      y: 0,
      ease: "power3.out",
      scrollTrigger: {
        trigger: titleRef.current,
        start: "top 92%",
        end: "top 45%",
        scrub: 1.2,
      },
    });
    return () => {
      tw.scrollTrigger?.kill();
      tw.kill();
    };
  }, []);

  return (
    <section
      id="diagnostico"
      className="relative py-32 md:py-44 bg-ivory-100"
    >
      <div className="container-editorial">
        <div className="text-center mb-14">
          <div className="flex items-center justify-center gap-4 mb-6">
            <div className="rule-gold-h" />
            <span className="editorial-eyebrow">Il Diagnostico</span>
            <div className="rule-gold-h" />
          </div>
          <h2
            ref={titleRef}
            className="editorial-title text-4xl md:text-5xl lg:text-6xl will-change-transform"
          >
            <SplitChars text="Trova la tua routine" />
            <br />
            <em className="text-gold-500 font-serif italic">
              <SplitChars text="perfetta" delay={0.4} />
            </em>{" "}
            <SplitChars text="in 60 secondi." delay={0.7} />
          </h2>
        </div>

        {/* Barra progresso oro sottilissima */}
        <div className="relative mx-auto mb-10 h-px max-w-2xl bg-ink-100">
          <motion.div
            className="absolute left-0 top-0 h-full bg-gold-400"
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          />
        </div>

        <div className="relative mx-auto max-w-3xl">
          <div className="relative min-h-[460px] overflow-hidden rounded-sm border border-ink-100 bg-ivory-50 shadow-card">
            <AnimatePresence mode="wait" initial={false}>
              {phase === "intro" && (
                <motion.div
                  key="intro"
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -16 }}
                  transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                  className="flex min-h-[460px] flex-col items-center justify-center p-10 text-center"
                >
                  <p className="editorial-eyebrow mb-4">Consulenza personale</p>
                  <h3 className="editorial-title text-2xl md:text-3xl max-w-md mb-4">
                    Cinque domande. Una diagnosi.
                    <br />
                    Una soluzione costruita su di te.
                  </h3>
                  <p className="text-ink-600 max-w-md font-light mb-8">
                    Nessun dato salvato. Nessuna email richiesta. Solo un percorso
                    di lettura del tuo capello, come faremmo in salone.
                  </p>
                  <GoldButton type="button" onClick={start} variant="solid" size="lg">
                    Inizia la consulenza
                  </GoldButton>
                </motion.div>
              )}

              {phase === "quiz" && (
                <motion.div
                  key={`q-${step}`}
                  initial={{ opacity: 0, x: 40 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -40 }}
                  transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                  className="flex min-h-[460px] flex-col p-8 md:p-12"
                >
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-[10px] uppercase tracking-editorial text-gold-600">
                      Domanda {step + 1} / {QUESTIONS.length}
                    </span>
                    {step > 0 && (
                      <button
                        type="button"
                        onClick={back}
                        className="text-[10px] uppercase tracking-editorial text-ink-500 hover:text-ink-900 transition-colors cursor-pointer"
                      >
                        ← Indietro
                      </button>
                    )}
                  </div>

                  <h3 className="editorial-title text-2xl md:text-3xl mb-8 max-w-xl">
                    {QUESTIONS[step].prompt}
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {QUESTIONS[step].options.map((opt) => {
                      const selected = answers[QUESTIONS[step].id] === opt;
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => chooseOption(opt)}
                          className={[
                            "group relative w-full text-left px-5 py-4 border transition-all duration-600 ease-cinematic cursor-pointer",
                            selected
                              ? "border-gold-400 bg-gold-50 shadow-gold-glow"
                              : "border-ink-100 bg-ivory-50 hover:border-gold-300 hover:bg-gold-50/40",
                          ].join(" ")}
                        >
                          <span
                            className={[
                              "block text-sm md:text-[15px] font-light tracking-wide",
                              selected ? "text-ink-900" : "text-ink-700",
                            ].join(" ")}
                          >
                            {opt}
                          </span>
                          <span
                            aria-hidden="true"
                            className={[
                              "absolute right-4 top-1/2 -translate-y-1/2 text-xs transition-all duration-500",
                              selected
                                ? "opacity-100 text-gold-500"
                                : "opacity-0 group-hover:opacity-40 text-gold-400",
                            ].join(" ")}
                          >
                            →
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </motion.div>
              )}

              {phase === "processing" && (
                <motion.div
                  key="processing"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.5 }}
                  className="flex min-h-[460px] flex-col items-center justify-center p-10"
                >
                  <ProcessingViz />
                  <p className="mt-10 text-xs uppercase tracking-editorial text-gold-600 animate-gold-shimmer">
                    Elaborazione diagnostica in corso
                  </p>
                </motion.div>
              )}

              {phase === "result" && result && (
                <motion.div
                  key="result"
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -24 }}
                  transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                  className="flex min-h-[460px] flex-col p-8 md:p-12"
                >
                  <p className="editorial-eyebrow mb-3">La tua diagnosi</p>
                  <h3 className="editorial-title text-2xl md:text-3xl mb-4">
                    {result.title}
                  </h3>
                  <p className="text-ink-700 font-light mb-8 max-w-xl leading-relaxed">
                    {result.text}
                  </p>

                  <div className="mb-3 text-[11px] uppercase tracking-editorial text-gold-600">
                    Prodotti consigliati per te
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-8">
                    {result.products.map((p) => (
                      <RecommendedProductCard key={p.slug} product={p} />
                    ))}
                  </div>

                  {/* Salva il risultato — CTA registrazione */}
                  <div
                    className="mb-6 p-5 rounded-xl border relative overflow-hidden"
                    style={{
                      background:
                        "linear-gradient(135deg, rgba(226,201,132,0.14) 0%, rgba(180,139,62,0.08) 100%)",
                      borderColor: "rgba(180,139,62,0.4)",
                    }}
                  >
                    <div className="flex flex-col md:flex-row items-start md:items-center gap-4 justify-between">
                      <div className="flex-1 min-w-0">
                        <p className="text-[10px] uppercase tracking-[0.32em] text-gold-700 mb-1">
                          Salva questa diagnosi
                        </p>
                        <p className="font-serif text-base text-ink-800 leading-tight">
                          Crea il tuo profilo per attivare l'Indice di Cura, ricevere azioni consigliate ogni giorno e accumulare punti sconto sui prossimi ordini.
                        </p>
                      </div>
                      <Link
                        href="/iscriviti"
                        className="shrink-0 inline-flex items-center gap-2 px-5 py-2.5 bg-ink-800 hover:bg-ink-900 text-ivory-50 rounded-lg transition-colors text-sm font-serif group"
                      >
                        <span>Inizia il rituale</span>
                        <svg width="12" height="10" viewBox="0 0 14 10" fill="none" className="group-hover:translate-x-1 transition-transform">
                          <path d="M1 5h12M8 1l5 4-5 4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </Link>
                    </div>
                  </div>

                  <div className="mt-auto flex flex-col sm:flex-row gap-4 sm:justify-between sm:items-center">
                    <button
                      type="button"
                      onClick={reset}
                      className="text-[11px] uppercase tracking-editorial text-ink-500 hover:text-ink-900 transition-colors cursor-pointer"
                    >
                      ← Rifai la consulenza
                    </button>
                    <GoldButton asChild variant="outline">
                      <a href="#contatti">Approfondisci con Carmine</a>
                    </GoldButton>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}

/* --------- Sotto-componenti --------- */

function ProcessingViz() {
  // Linee oro che si compongono al centro evocando un'analisi scientifica
  return (
    <svg
      viewBox="0 0 200 200"
      width="160"
      height="160"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="procGold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#e2c984" />
          <stop offset="100%" stopColor="#7d5d24" />
        </linearGradient>
      </defs>
      {/* Cerchio esterno */}
      <circle
        cx="100"
        cy="100"
        r="80"
        fill="none"
        stroke="url(#procGold)"
        strokeWidth="1"
        strokeDasharray="2 4"
      >
        <animateTransform
          attributeName="transform"
          type="rotate"
          from="0 100 100"
          to="360 100 100"
          dur="9s"
          repeatCount="indefinite"
        />
      </circle>
      {/* Linee radiali */}
      {Array.from({ length: 12 }).map((_, i) => {
        const angle = (i * 30 * Math.PI) / 180;
        const x1 = 100 + Math.cos(angle) * 32;
        const y1 = 100 + Math.sin(angle) * 32;
        const x2 = 100 + Math.cos(angle) * 60;
        const y2 = 100 + Math.sin(angle) * 60;
        return (
          <line
            key={i}
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            stroke="url(#procGold)"
            strokeWidth="1"
            strokeLinecap="round"
            opacity="0.55"
          >
            <animate
              attributeName="opacity"
              values="0.2;1;0.2"
              dur="2s"
              begin={`${i * 0.12}s`}
              repeatCount="indefinite"
            />
          </line>
        );
      })}
      {/* Cerchio interno pulsante */}
      <circle
        cx="100"
        cy="100"
        r="22"
        fill="none"
        stroke="url(#procGold)"
        strokeWidth="0.8"
      >
        <animate
          attributeName="r"
          values="18;26;18"
          dur="2.4s"
          repeatCount="indefinite"
        />
      </circle>
      <circle cx="100" cy="100" r="3" fill="#b48b3e" />
    </svg>
  );
}

function RecommendedProductCard({ product }: { product: Product }) {
  return (
    <a
      href={`/prodotti/${product.slug}`}
      className="group block border border-ink-100 bg-ivory-50 p-5 transition-all duration-600 ease-cinematic hover:border-gold-300 hover:shadow-gold-soft cursor-pointer"
      style={
        {
          "--product-tint": product.tint,
          "--product-tint-deep": product.tintDeep,
        } as React.CSSProperties
      }
    >
      <div className="mb-4 flex h-20 items-center justify-center">
        <MiniPhoenix
          tint={product.tint}
          tintDeep={product.tintDeep}
        />
      </div>
      <p className="text-[10px] uppercase tracking-editorial text-gold-600 mb-1">
        {product.line}
      </p>
      <p className="text-sm font-light text-ink-900 group-hover:text-gold-700 transition-colors duration-300">
        {product.name}
      </p>
    </a>
  );
}

function MiniPhoenix({
  tint,
  tintDeep,
}: {
  tint: string;
  tintDeep: string;
}) {
  // Versione miniaturizzata della fenice che si tinge dei colori del prodotto
  return (
    <svg viewBox="0 0 100 100" width="60" height="60" aria-hidden="true">
      <defs>
        <linearGradient id={`mp-${tint}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={tint} />
          <stop offset="100%" stopColor={tintDeep} />
        </linearGradient>
      </defs>
      <circle
        cx="50"
        cy="50"
        r="42"
        fill="none"
        stroke={`url(#mp-${tint})`}
        strokeWidth="0.6"
      />
      {/* corpo schematico */}
      <path
        d="M 52 28 C 56 35, 56 48, 53 60 C 51 68, 50 73, 50 76"
        stroke={`url(#mp-${tint})`}
        strokeWidth="1.2"
        fill="none"
        strokeLinecap="round"
      />
      {/* ali sintetiche */}
      <path
        d="M 54 42 C 64 38, 74 36, 82 36"
        stroke={`url(#mp-${tint})`}
        strokeWidth="1"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M 54 46 C 66 48, 76 52, 82 56"
        stroke={`url(#mp-${tint})`}
        strokeWidth="1"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M 48 42 C 38 38, 28 36, 22 38"
        stroke={`url(#mp-${tint})`}
        strokeWidth="1"
        fill="none"
        strokeLinecap="round"
        opacity="0.7"
      />
      {/* coda */}
      <path
        d="M 50 76 C 46 84, 42 90, 38 94"
        stroke={`url(#mp-${tint})`}
        strokeWidth="1"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M 50 76 C 54 84, 58 90, 62 94"
        stroke={`url(#mp-${tint})`}
        strokeWidth="1"
        fill="none"
        strokeLinecap="round"
      />
      {/* testa */}
      <circle cx="55" cy="26" r="3.5" stroke={`url(#mp-${tint})`} strokeWidth="1" fill="none" />
    </svg>
  );
}
