"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import Link from "next/link";

/**
 * ComeFunziona — sezione "il metodo in 3 atti".
 *
 * Vende il RITUALE prima dei prodotti: chi capisce come funzioniamo compra
 * con più fiducia. Tre step editoriali con numerali serif, ognuno con
 * scroll-reveal e parallax leggero. Chiude con CTA al Diagnostico.
 */

const STEPS = [
  {
    n: "01",
    eyebrow: "Diagnosi",
    title: "Ascoltiamo il tuo corpo.",
    body:
      "Un breve diagnostico ti aiuta a identificare la problematica principale: cute sensibile, secchezza, capelli trattati, forfora, caduta o ricostruzione. Non è un quiz per vendere: è la mappa da cui parte tutto il resto.",
    tone: "#a89361",
  },
  {
    n: "02",
    eyebrow: "Rituale",
    title: "Costruiamo il tuo protocollo.",
    body:
      "Ogni percorso ha 2-3 prodotti selezionati per il tuo caso, più azioni concrete da compiere ogni giorno — dal massaggio del cuoio capelluto al cambio di federa. Un rituale, non un carrello.",
    tone: "#c9a04a",
  },
  {
    n: "03",
    eyebrow: "Rinascita",
    title: "Ti accompagniamo nel tempo.",
    body:
      "L'Indice di Cura cresce con te: ogni gesto compiuto vale punti che diventano sconti (100 punti = 1 €, senza scadenza). E se resti fermo per un po', il tuo profilo ti richiama con dolcezza. La cura è una direzione, non un traguardo.",
    tone: "#b48b3e",
  },
];

export function ComeFunziona() {
  return (
    <section
      id="come-funziona"
      className="relative py-24 md:py-32 bg-ivory-50 border-t border-ink-100 overflow-hidden"
    >
      {/* Sfondo ambientale */}
      <div
        aria-hidden="true"
        className="absolute -top-40 left-1/2 -translate-x-1/2 w-[800px] h-[500px] rounded-full pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse, rgba(226,201,132,0.16) 0%, transparent 65%)",
          filter: "blur(60px)",
        }}
      />

      <div className="relative max-w-6xl mx-auto px-5 md:px-8">
        {/* Intestazione */}
        <div className="text-center mb-16 md:mb-24">
          <div className="flex items-center justify-center gap-4 mb-6">
            <span className="inline-block h-[1px] w-12 bg-gold-400" aria-hidden="true" />
            <p className="text-[10px] uppercase tracking-[0.42em] text-gold-700">
              Il Metodo
            </p>
            <span className="inline-block h-[1px] w-12 bg-gold-400" aria-hidden="true" />
          </div>
          <h2 className="editorial-title text-3xl md:text-5xl lg:text-6xl leading-[1.05] max-w-3xl mx-auto">
            Non vendiamo prodotti.{" "}
            <em className="font-light text-gold-600">Proponiamo percorsi.</em>
          </h2>
          <p className="mt-6 text-ink-600 font-light text-lg max-w-2xl mx-auto leading-relaxed">
            Ogni rituale nasce da tre passi. Nessuno di essi finisce con l'acquisto.
          </p>
        </div>

        {/* Griglia 3 step */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-6 lg:gap-10 mb-16 md:mb-20">
          {STEPS.map((step, i) => (
            <StepCard key={step.n} step={step} index={i} />
          ))}
        </div>

        {/* CTA */}
        <div className="text-center">
          <Link
            href="#diagnostico"
            className="inline-flex items-center gap-3 px-8 py-4 bg-ink-800 hover:bg-ink-900 text-ivory-50 rounded-lg transition-colors group"
          >
            <span className="font-serif text-base">Inizia il tuo primo passo</span>
            <svg width="14" height="12" viewBox="0 0 14 10" fill="none" className="group-hover:translate-x-1 transition-transform">
              <path d="M1 5h12M8 1l5 4-5 4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </Link>
          <p className="mt-4 text-xs text-ink-500 font-light">
            Il diagnostico dura 2 minuti · Nessuna email richiesta per iniziare
          </p>
        </div>
      </div>
    </section>
  );
}

function StepCard({
  step,
  index,
}: {
  step: (typeof STEPS)[number];
  index: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], [24, -24]);

  return (
    <motion.div
      ref={ref}
      style={{ y }}
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{
        duration: 0.8,
        delay: index * 0.15,
        ease: [0.22, 1, 0.36, 1],
      }}
      className="relative flex flex-col"
    >
      {/* Numero gigante */}
      <div className="mb-6">
        <p
          className="font-serif text-7xl md:text-8xl leading-none select-none"
          style={{ color: step.tone, opacity: 0.35 }}
        >
          {step.n}
        </p>
      </div>

      {/* Filo oro */}
      <span
        aria-hidden="true"
        className="block h-[1px] w-14 mb-4"
        style={{ background: step.tone }}
      />

      {/* Eyebrow */}
      <p
        className="text-[10px] uppercase tracking-[0.32em] mb-4"
        style={{ color: step.tone }}
      >
        {step.eyebrow}
      </p>

      {/* Titolo */}
      <h3 className="font-serif text-2xl md:text-3xl leading-tight text-ink-900 mb-4 max-w-xs">
        {step.title}
      </h3>

      {/* Corpo */}
      <p className="text-ink-700 font-light leading-relaxed max-w-sm">
        {step.body}
      </p>
    </motion.div>
  );
}
