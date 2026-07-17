"use client";

import { ReactNode } from "react";
import Link from "next/link";
import { motion } from "framer-motion";

/**
 * AuthShell — sfondo pieno con sfumatura + card CENTRATA ORIZZONTALE (wider than tall).
 * Split 50/50: form editoriale a sinistra, manifesto tipografico animato a destra.
 * Su mobile: solo il form.
 */

export function AuthShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* ═══ SFONDO SFUMATO EDITORIALE ═══ */}
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          background: "linear-gradient(180deg, #fdfbf6 0%, #faf7f0 60%, #f4eee2 100%)",
        }}
      />
      <div
        aria-hidden="true"
        className="absolute -top-40 -left-40 w-[600px] h-[600px] rounded-full pointer-events-none"
        style={{
          background:
            "radial-gradient(circle, rgba(226,201,132,0.25) 0%, rgba(180,139,62,0.08) 40%, transparent 75%)",
          filter: "blur(40px)",
        }}
      />
      <div
        aria-hidden="true"
        className="absolute -bottom-40 -right-40 w-[700px] h-[700px] rounded-full pointer-events-none"
        style={{
          background:
            "radial-gradient(circle, rgba(212,181,120,0.2) 0%, rgba(180,139,62,0.06) 45%, transparent 78%)",
          filter: "blur(50px)",
        }}
      />

      {/* ═══ LINK TORNA AL SITO ═══ */}
      <Link
        href="/"
        className="absolute top-6 left-6 md:top-8 md:left-8 z-20 group flex items-center gap-2 text-[10px] uppercase tracking-[0.28em] text-ink-500 hover:text-gold-700 transition-colors"
      >
        <svg width="14" height="10" viewBox="0 0 14 10" fill="none" aria-hidden="true" className="group-hover:-translate-x-1 transition-transform duration-300">
          <path d="M13 5 H 1 M 5 1 L 1 5 L 5 9" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <span>Torna al sito</span>
      </Link>

      {/* ═══ CARD CENTRATA — LANDSCAPE ═══ */}
      <div className="relative min-h-screen flex items-center justify-center px-4 py-16 md:px-6">
        <div
          className="w-full max-w-6xl bg-ivory-50 grid grid-cols-1 md:grid-cols-2 overflow-hidden relative rounded-2xl"
          style={{
            boxShadow:
              "0 30px 80px -20px rgba(30,26,20,0.18), 0 4px 12px -4px rgba(30,26,20,0.08)",
            border: "1px solid rgba(226,201,132,0.35)",
          }}
        >
          {/* Filo oro decorativo in alto */}
          <span
            aria-hidden="true"
            className="absolute top-0 left-6 right-6 h-[2px] pointer-events-none rounded-full"
            style={{
              background:
                "linear-gradient(90deg, transparent 0%, rgba(180,139,62,0.5) 20%, rgba(226,201,132,0.9) 50%, rgba(180,139,62,0.5) 80%, transparent 100%)",
            }}
          />

          {/* LEFT — FORM */}
          <div className="p-7 md:p-10 lg:p-12 flex flex-col justify-center min-h-[520px]">
            {children}
          </div>

          {/* RIGHT — MANIFESTO ANIMATO */}
          <AuthManifesto />
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════
// ── AuthManifesto ──────────────────────────────────────────────────────
// Colonna destra: manifesto tipografico animato. Testo che si rivela
// word-by-word + linea oro che si disegna + ambient blob pulsante + micro-
// particelle oro fluttuanti.
// ═══════════════════════════════════════════════════════════════════════

function AuthManifesto() {
  const words1 = ["La", "cura", "come", "scienza."];
  const words2 = ["La", "bellezza", "come"];
  const conseguenza = "conseguenza";

  return (
    <aside
      aria-hidden="true"
      className="hidden md:flex relative overflow-hidden flex-col items-center justify-center p-10 lg:p-14"
      style={{
        background:
          "linear-gradient(135deg, #faf7f0 0%, #f4eee2 55%, #ebe3d1 100%)",
      }}
    >
      {/* Ambient blob pulsante */}
      <motion.div
        className="absolute pointer-events-none"
        style={{
          top: "10%",
          right: "-20%",
          width: "70%",
          height: "70%",
          borderRadius: "50%",
          background:
            "radial-gradient(circle, rgba(226,201,132,0.38) 0%, rgba(180,139,62,0.14) 45%, transparent 75%)",
          filter: "blur(40px)",
        }}
        animate={{
          scale: [1, 1.12, 1],
          opacity: [0.7, 1, 0.7],
        }}
        transition={{
          duration: 8,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />
      <motion.div
        className="absolute pointer-events-none"
        style={{
          bottom: "5%",
          left: "-15%",
          width: "55%",
          height: "55%",
          borderRadius: "50%",
          background:
            "radial-gradient(circle, rgba(206,175,110,0.28) 0%, rgba(180,139,62,0.08) 50%, transparent 78%)",
          filter: "blur(50px)",
        }}
        animate={{
          scale: [1.08, 1, 1.08],
          opacity: [0.55, 0.85, 0.55],
        }}
        transition={{
          duration: 10,
          repeat: Infinity,
          ease: "easeInOut",
          delay: 1.5,
        }}
      />

      {/* Micro particelle oro fluttuanti */}
      <FloatingParticles />

      {/* Contenuto centrale — z-10 sopra ai blob */}
      <div className="relative z-10 flex flex-col items-center text-center max-w-md">
        {/* Eyebrow */}
        <motion.p
          className="text-[10px] uppercase tracking-[0.42em] text-gold-700 mb-10"
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
        >
          Il Manifesto
        </motion.p>

        {/* Riga 1 — "La cura come scienza." */}
        <h2 className="font-serif text-3xl lg:text-4xl xl:text-5xl leading-[1.15] text-ink-800">
          <RevealLine words={words1} baseDelay={0.5} />
          <br />
          {/* Riga 2 — "La bellezza come" + parola chiave "conseguenza." in italic oro */}
          <RevealLine words={words2} baseDelay={1.2} />{" "}
          <motion.span
            className="italic inline-block"
            style={{ color: "#7d5d24" }}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.8,
              delay: 1.9,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            {conseguenza}
            <motion.span
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.3, delay: 2.6 }}
            >
              .
            </motion.span>
          </motion.span>
        </h2>

        {/* Underline oro che si disegna */}
        <motion.div
          className="mt-10 h-px origin-left"
          style={{
            background:
              "linear-gradient(90deg, transparent 0%, rgba(180,139,62,0.9) 50%, transparent 100%)",
          }}
          initial={{ scaleX: 0, opacity: 0 }}
          animate={{ scaleX: 1, opacity: 1 }}
          transition={{ duration: 1.2, delay: 2.8, ease: [0.22, 1, 0.36, 1] }}
        />

        {/* Firma sotto */}
        <motion.p
          className="mt-6 text-xs text-ink-500 font-light italic"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 3.4 }}
        >
          Da Cerignola, per chi si prende cura di sé.
        </motion.p>
      </div>
    </aside>
  );
}

// Riga di testo che si rivela parola-per-parola con stagger
function RevealLine({ words, baseDelay }: { words: string[]; baseDelay: number }) {
  return (
    <>
      {words.map((word, i) => (
        <motion.span
          key={i}
          className="inline-block"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: 0.7,
            delay: baseDelay + i * 0.12,
            ease: [0.22, 1, 0.36, 1],
          }}
        >
          {word}
          {i < words.length - 1 && " "}
        </motion.span>
      ))}
    </>
  );
}

// Piccole particelle oro che fluttuano lentamente
function FloatingParticles() {
  const particles = [
    { x: "12%", y: "18%", size: 3, delay: 0 },
    { x: "78%", y: "24%", size: 2, delay: 1.4 },
    { x: "22%", y: "72%", size: 4, delay: 0.7 },
    { x: "68%", y: "80%", size: 2, delay: 2.1 },
    { x: "55%", y: "35%", size: 3, delay: 1.8 },
    { x: "88%", y: "62%", size: 2, delay: 0.4 },
    { x: "8%", y: "50%", size: 2, delay: 2.5 },
  ];

  return (
    <div className="absolute inset-0 pointer-events-none">
      {particles.map((p, i) => (
        <motion.span
          key={i}
          className="absolute rounded-full"
          style={{
            left: p.x,
            top: p.y,
            width: p.size,
            height: p.size,
            background: "rgba(180,139,62,0.55)",
            boxShadow: "0 0 6px rgba(226,201,132,0.6)",
          }}
          animate={{
            y: [0, -18, 0],
            opacity: [0.3, 1, 0.3],
          }}
          transition={{
            duration: 6 + (i % 3),
            repeat: Infinity,
            ease: "easeInOut",
            delay: p.delay,
          }}
        />
      ))}
    </div>
  );
}
