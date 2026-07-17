"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { SplitChars } from "./SplitChars";

/**
 * Tutorial — griglia di video tutorial con thumbnail eleganti.
 * Click apre un modale video player (placeholder per ora — i video reali
 * arriveranno da ElevenLabs / produzione interna).
 */

type Tutorial = {
  id: string;
  title: string;
  duration: string;
  category: string;
  posterColor: string; // colore della cover (tinta sobria)
  // PLACEHOLDER: src reale verrà fornito (video locale, Vimeo, Mux, ecc.)
  videoSrc?: string;
};

const TUTORIALS: Tutorial[] = [
  {
    id: "t1",
    title: "Come massaggiare la cute per attivare la circolazione",
    duration: "3:42",
    category: "Tricologia di base",
    posterColor: "#3a2c1c",
  },
  {
    id: "t2",
    title: "L'applicazione corretta dell'olio rinforzante",
    duration: "4:15",
    category: "Routine domestica",
    posterColor: "#2c3a3a",
  },
  {
    id: "t3",
    title: "Routine settimanale per capelli decolorati",
    duration: "5:08",
    category: "Capelli trattati",
    posterColor: "#3a2c30",
  },
  {
    id: "t4",
    title: "Riconoscere la propria tipologia di cute in 30 secondi",
    duration: "2:55",
    category: "Diagnostico",
    posterColor: "#2c3a30",
  },
  {
    id: "t5",
    title: "Maschera idratante: posa e risciacquo perfetti",
    duration: "3:21",
    category: "Routine domestica",
    posterColor: "#3a352c",
  },
  {
    id: "t6",
    title: "Asciugatura: errori comuni e come evitarli",
    duration: "6:04",
    category: "Styling",
    posterColor: "#322c3a",
  },
];

export function Tutorial() {
  const [activeId, setActiveId] = useState<string | null>(null);
  const active = TUTORIALS.find((t) => t.id === activeId) ?? null;

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setActiveId(null);
    }
    if (active) {
      document.addEventListener("keydown", onKey);
      document.body.style.overflow = "hidden";
      return () => {
        document.removeEventListener("keydown", onKey);
        document.body.style.overflow = "";
      };
    }
  }, [active]);

  return (
    <section id="tutorial" className="relative py-32 md:py-44 bg-ivory-50">
      <div className="container-editorial">
        <div className="mb-14 flex items-end justify-between flex-col md:flex-row gap-6">
          <div>
            <div className="flex items-center gap-4 mb-4">
              <div className="rule-gold-h" />
              <span className="editorial-eyebrow">Tutorial</span>
            </div>
            <h2 className="editorial-title text-4xl md:text-5xl lg:text-6xl">
              <SplitChars text="I gesti che" />
              <br />
              <em className="text-gold-500 font-serif italic">
                <SplitChars text="fanno la differenza." delay={0.3} />
              </em>
            </h2>
          </div>
          <p className="max-w-sm text-ink-600 font-light leading-relaxed">
            Brevi capsule video per imparare i gesti professionali da
            riprodurre a casa. Senza fretta. Senza musica invadente.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {TUTORIALS.map((t) => (
            <TutorialCard
              key={t.id}
              tutorial={t}
              onClick={() => setActiveId(t.id)}
            />
          ))}
        </div>
      </div>

      <AnimatePresence>
        {active && (
          <TutorialModal tutorial={active} onClose={() => setActiveId(null)} />
        )}
      </AnimatePresence>
    </section>
  );
}

function TutorialCard({
  tutorial,
  onClick,
}: {
  tutorial: Tutorial;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group block text-left cursor-pointer"
    >
      <div
        className="relative aspect-[16/10] overflow-hidden mb-4 transition-all duration-700 ease-cinematic group-hover:shadow-gold-soft"
        style={{
          background: `linear-gradient(135deg, ${tutorial.posterColor} 0%, #0f0d09 100%)`,
        }}
      >
        {/* Texture subtle */}
        <div
          aria-hidden="true"
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              "radial-gradient(circle at 30% 30%, rgba(180,139,62,0.4) 0%, transparent 50%)",
          }}
        />

        {/* Play button pulsante */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="relative">
            {/* alone pulsante */}
            <div
              className="absolute inset-0 rounded-full animate-gold-shimmer"
              style={{
                background: "radial-gradient(circle, rgba(226,201,132,0.4) 0%, transparent 70%)",
                width: "120px",
                height: "120px",
                left: "-30px",
                top: "-30px",
              }}
            />
            <div className="relative flex h-16 w-16 items-center justify-center rounded-full border border-gold-300 bg-ivory-50/10 backdrop-blur-sm transition-all duration-500 group-hover:bg-gold-400/20 group-hover:border-gold-400 group-hover:scale-110">
              <svg width="18" height="20" viewBox="0 0 18 20" fill="none">
                <path
                  d="M2 1 L 16 10 L 2 19 Z"
                  fill="#e2c984"
                  stroke="#b48b3e"
                  strokeWidth="0.5"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
          </div>
        </div>

        {/* Durata */}
        <div className="absolute bottom-3 right-3 bg-ink-900/60 backdrop-blur-sm px-2 py-1 text-[10px] uppercase tracking-editorial text-ivory-100">
          {tutorial.duration}
        </div>
      </div>

      <p className="text-[10px] uppercase tracking-editorial text-gold-600 mb-1.5">
        {tutorial.category}
      </p>
      <h3 className="font-serif text-lg leading-tight text-ink-900 group-hover:text-gold-700 transition-colors duration-400">
        {tutorial.title}
      </h3>
    </button>
  );
}

function TutorialModal({
  tutorial,
  onClose,
}: {
  tutorial: Tutorial;
  onClose: () => void;
}) {
  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label={tutorial.title}
      className="fixed inset-0 z-50 flex items-center justify-center"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
    >
      <div
        className="absolute inset-0 bg-ink-900/90 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />

      <motion.div
        className="relative w-full max-w-4xl mx-4"
        initial={{ scale: 0.96, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.97, opacity: 0 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Chiudi"
          className="absolute -top-12 right-0 flex h-10 w-10 items-center justify-center text-ivory-100 hover:text-gold-400 transition-colors cursor-pointer"
        >
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            <path
              d="M4 4 L 16 16 M16 4 L 4 16"
              stroke="currentColor"
              strokeWidth="1.2"
              strokeLinecap="round"
            />
          </svg>
        </button>

        {/* PLACEHOLDER VIDEO PLAYER:
            Quando avrai i video reali (ElevenLabs / produzione interna),
            sostituire questo blocco con un <video> tag o un player Vimeo/Mux. */}
        <div
          className="aspect-video flex items-center justify-center"
          style={{
            background: `linear-gradient(135deg, ${tutorial.posterColor} 0%, #0f0d09 100%)`,
          }}
        >
          <div className="text-center px-8">
            <p className="editorial-eyebrow text-gold-400 mb-3">
              {tutorial.category}
            </p>
            <h3 className="font-serif text-3xl text-ivory-100 mb-4">
              {tutorial.title}
            </h3>
            <p className="text-xs uppercase tracking-editorial text-ivory-100/60">
              Video placeholder · sostituibile con sorgente reale
            </p>
            <div className="mt-8 flex justify-center">
              <div className="flex h-20 w-20 items-center justify-center rounded-full border border-gold-400 animate-gold-shimmer">
                <svg width="22" height="24" viewBox="0 0 22 24" fill="none">
                  <path
                    d="M2 1 L 20 12 L 2 23 Z"
                    fill="#e2c984"
                    stroke="#b48b3e"
                    strokeWidth="0.5"
                  />
                </svg>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-ivory-50 p-6">
          <p className="text-[11px] uppercase tracking-editorial text-gold-600 mb-1">
            {tutorial.category} · {tutorial.duration}
          </p>
          <h3 className="font-serif text-2xl text-ink-900">{tutorial.title}</h3>
        </div>
      </motion.div>
    </motion.div>
  );
}
