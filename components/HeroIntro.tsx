"use client";

import { useEffect, useRef } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { GoldParticleField } from "./ui/particle-effect-for-hero";
import { GoldButton } from "./ui/gold-button";

/**
 * HeroIntro — versione minimale e affidabile.
 *
 * Base solida:
 *   - UN solo video (non due) → niente state sync complicato
 *   - `loop` HTML5 nativo → niente seek manuali fragili
 *   - autoPlay muted playsInline → garanzia di partenza in tutti i browser
 *   - Mouse parallax leggero (utile, non rompe nulla)
 *   - Vignette + halo per coprire i bordi (la tecnica che funzionava)
 *   - Filter colore sottile per ravvivare
 *
 * Rimosso (perché stava forzando troppo, peggiorando le cose):
 *   - dual video crossfade
 *   - playbackRate oscillante
 *   - scale breathing
 *   - blur dinamico
 *
 * Questa base funziona. Se vorremo loop perfettamente seamless dobbiamo
 * generare un video Kling che PER COSTRUZIONE sia un loop perfetto
 * (primo frame == ultimo frame). È l'unica soluzione vera.
 */

const WORDMARK = ["L", "A", " ", "F", "E", "N", "I", "C", "E"];
const TAGLINE_A = "La tua bellezza,";
const TAGLINE_B = "la nostra missione.";

export function HeroIntro() {
  const rootRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  // === Mouse parallax sottile ===
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const sx = useSpring(mouseX, { stiffness: 60, damping: 20, mass: 0.4 });
  const sy = useSpring(mouseY, { stiffness: 60, damping: 20, mass: 0.4 });
  const videoX = useTransform(sx, [-0.5, 0.5], [10, -10]);
  const videoY = useTransform(sy, [-0.5, 0.5], [8, -8]);
  const particlesX = useTransform(sx, [-0.5, 0.5], [-4, 4]);
  const particlesY = useTransform(sy, [-0.5, 0.5], [-3, 3]);
  // Parallax 3D del wordmark — rotazione sottile su asse Y/X dipendente
  // dalla posizione del mouse (CSS perspective + rotate3d, niente WebGL).
  const wordmarkRotateY = useTransform(sx, [-0.5, 0.5], [6, -6]); // gradi
  const wordmarkRotateX = useTransform(sy, [-0.5, 0.5], [-4, 4]);

  // === Garanzia di play ===
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    const tryPlay = () => v.play().catch(() => void 0);
    tryPlay();

    const onVisibility = () => {
      if (!document.hidden && v.paused) tryPlay();
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  // === Mouse tracking ===
  useEffect(() => {
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reducedMotion) return;

    const onMove = (e: PointerEvent) => {
      const root = rootRef.current;
      if (!root) return;
      const rect = root.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      mouseX.set(nx);
      mouseY.set(ny);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [mouseX, mouseY]);

  // === Variants Framer Motion — entrata rapida del testo ===
  const fadeUp = {
    hidden: { opacity: 0, y: 14 },
    show: (delay: number) => ({
      opacity: 1,
      y: 0,
      transition: { duration: 0.8, ease: [0.22, 1, 0.36, 1], delay },
    }),
  };

  const wordmarkContainer = {
    hidden: {},
    show: { transition: { staggerChildren: 0.07, delayChildren: 0.25 } },
  };

  const wordmarkLetter = {
    hidden: { opacity: 0, y: 14 },
    show: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] },
    },
  };

  return (
    <section
      ref={rootRef}
      id="hero"
      className="relative min-h-screen w-full overflow-hidden bg-ivory-50"
      aria-label="La Fenice — apertura"
    >
      {/* === VIDEO FULL-BLEED — scalato e spostato a destra, sfumato a sx === */}
      <motion.div
        className="absolute inset-0 z-0"
        style={{
          x: videoX,
          y: videoY,
          scale: 0.88,
          translateX: "12%",
          transformOrigin: "right center",
          WebkitMaskImage:
            "linear-gradient(to right, transparent 0%, rgba(0,0,0,0.25) 18%, rgba(0,0,0,0.85) 38%, black 52%)",
          maskImage:
            "linear-gradient(to right, transparent 0%, rgba(0,0,0,0.25) 18%, rgba(0,0,0,0.85) 38%, black 52%)",
        }}
        aria-hidden="true"
      >
        <video
          ref={videoRef}
          src="/vola-fenice-vola.mov"
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          onError={(e) =>
            console.error("[HeroIntro] video error", e.currentTarget.error)
          }
          className="h-full w-full object-cover"
          style={{ filter: "contrast(1.06) saturate(1.08) brightness(1.02)" }}
        />
      </motion.div>

      {/* === Dim leggero per uniformare === */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1] bg-ivory-50/8"
      />

      {/* === Particelle dorate interattive con parallax inverso === */}
      <motion.div
        className="absolute inset-0 z-[2]"
        style={{ x: particlesX, y: particlesY }}
      >
        <GoldParticleField className="z-0" collisions={false} />
      </motion.div>

      {/* === Vignette TOP grande (avorio → trasparente) === */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-[3] h-[55vh]"
        style={{
          background:
            "linear-gradient(to bottom, #faf7f0 0%, rgba(250,247,240,0.92) 12%, rgba(250,247,240,0.55) 30%, rgba(250,247,240,0.18) 55%, transparent 85%)",
        }}
      />

      {/* === Vignette BOTTOM grande === */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[3] h-[62vh]"
        style={{
          background:
            "linear-gradient(to top, #faf7f0 0%, rgba(250,247,240,0.94) 18%, rgba(244,238,226,0.55) 38%, rgba(244,238,226,0.18) 60%, transparent 88%)",
        }}
      />

      {/* === Orizzonte di luce dorato (sotto la fenice) === */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[4] h-[40vh]"
        style={{
          background:
            "radial-gradient(ellipse 75% 100% at 50% 100%, rgba(226, 201, 132, 0.32) 0%, rgba(180, 139, 62, 0.12) 28%, transparent 65%)",
          mixBlendMode: "multiply",
        }}
      />

      {/* === Vignette laterali sobrie === */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 z-[3] w-[12vw]"
        style={{
          background:
            "linear-gradient(to right, rgba(250,247,240,0.65) 0%, transparent 100%)",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 z-[3] w-[12vw]"
        style={{
          background:
            "linear-gradient(to left, rgba(250,247,240,0.65) 0%, transparent 100%)",
        }}
      />

      {/* === UI CONTENT === */}
      <div className="relative z-10 flex min-h-screen w-full flex-col items-center md:items-start justify-end md:justify-center px-6 md:px-12 lg:px-20 pb-20 md:pb-0 text-center md:text-left">
        <div className="flex flex-col items-center md:items-start max-w-3xl md:max-w-xl mx-auto md:mx-0">
          {/* Eyebrow */}
          <motion.div
            variants={fadeUp}
            initial="hidden"
            animate="show"
            custom={0.1}
            className="mb-7 flex items-center justify-center md:justify-start gap-4"
          >
            <div className="h-px w-10 bg-gradient-to-r from-transparent via-gold-500 to-gold-500" />
            <span className="text-[10px] font-medium tracking-[0.42em] uppercase text-gold-700">
              Cosmetica professionale
            </span>
            <div className="h-px w-10 bg-gradient-to-l from-transparent via-gold-500 to-gold-500" />
          </motion.div>

          {/* Wordmark con parallax 3D mouse-driven */}
          <div style={{ perspective: 800 }}>
            <motion.h1
              variants={wordmarkContainer}
              initial="hidden"
              animate="show"
              className="wordmark mb-7"
              aria-label="LA FENICE"
              style={{
                color: "#2a1810",
                rotateY: wordmarkRotateY,
                rotateX: wordmarkRotateX,
                transformStyle: "preserve-3d",
                transformOrigin: "50% 50%",
              }}
            >
              {WORDMARK.map((ch, i) => (
                <motion.span
                  key={i}
                  variants={wordmarkLetter}
                  className="inline-block text-[clamp(2rem,5vw,4rem)]"
                  style={{ minWidth: ch === " " ? "0.42em" : undefined }}
                >
                  {ch === " " ? " " : ch}
                </motion.span>
              ))}
            </motion.h1>
          </div>

          {/* Filetto */}
          <motion.div
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{
              duration: 1.0,
              ease: [0.22, 1, 0.36, 1],
              delay: 0.5,
            }}
            style={{ originX: 0 }}
            className="h-px w-24 mb-7 bg-gradient-to-r from-gold-500 via-gold-500 to-transparent"
          />

          {/* Tagline */}
          <motion.p
            variants={fadeUp}
            initial="hidden"
            animate="show"
            custom={0.65}
            className="editorial-title text-[clamp(1.15rem,2vw,1.55rem)] leading-snug text-ink-900 mb-1"
          >
            {TAGLINE_A}
          </motion.p>
          <motion.p
            variants={fadeUp}
            initial="hidden"
            animate="show"
            custom={0.8}
            className="editorial-title text-[clamp(1.15rem,2vw,1.55rem)] leading-snug text-gold-600 italic mb-10"
          >
            {TAGLINE_B}
          </motion.p>

          {/* CTA — contenitore rounded con retroluminescenza costante */}
          <motion.div
            variants={fadeUp}
            initial="hidden"
            animate="show"
            custom={0.95}
            className="relative inline-flex"
          >
            {/* Alone dorato pulsante — retroluminescenza costante */}
            <span
              aria-hidden="true"
              className="absolute inset-0 -m-3 rounded-full pointer-events-none animate-hero-glow"
              style={{
                background:
                  "radial-gradient(ellipse at center, rgba(226,201,132,0.55) 0%, rgba(180,139,62,0.25) 45%, transparent 78%)",
                filter: "blur(18px)",
              }}
            />
            {/* Contenitore rounded */}
            <div
              className="relative flex items-center gap-2 sm:gap-4 px-3 sm:px-4 py-2 rounded-full bg-ivory-50/60 backdrop-blur-md"
              style={{
                border: "1px solid rgba(180,139,62,0.4)",
                boxShadow:
                  "0 4px 24px -6px rgba(180,139,62,0.35), inset 0 0 12px rgba(255,251,240,0.5)",
              }}
            >
              <a
                href="#diagnostico"
                className="group inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-full bg-gold-700 text-ivory-50 text-[11px] uppercase tracking-[0.28em] hover:bg-gold-800 transition-colors font-medium shadow-sm"
              >
                <span>Inizia la consulenza</span>
              </a>
              {/* Freccia separatrice */}
              <span
                aria-hidden="true"
                className="shrink-0 text-gold-600"
              >
                <svg width="18" height="12" viewBox="0 0 18 12" fill="none">
                  <path
                    d="M1 6 H 17 M 12 1 L 17 6 L 12 11"
                    stroke="currentColor"
                    strokeWidth="1.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
              <a
                href="#prodotti"
                className="group inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-full text-ink-900 text-[11px] uppercase tracking-[0.28em] hover:text-gold-800 transition-colors font-medium"
              >
                <span>Scopri le linee</span>
              </a>
            </div>
          </motion.div>
        </div>

        {/* Scroll hint */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2, duration: 0.8 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 select-none"
        >
          <div className="flex flex-col items-center gap-2 text-ink-500">
            <span className="text-[10px] tracking-[0.42em] uppercase">
              Scorri per scoprire
            </span>
            <svg
              width="14"
              height="22"
              viewBox="0 0 14 22"
              fill="none"
              className="animate-bounce"
              style={{ animationDuration: "2.4s" }}
              aria-hidden="true"
            >
              <rect
                x="1"
                y="1"
                width="12"
                height="20"
                rx="6"
                stroke="currentColor"
                strokeWidth="1"
                opacity="0.5"
              />
              <circle cx="7" cy="7" r="1.5" fill="currentColor" />
            </svg>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
