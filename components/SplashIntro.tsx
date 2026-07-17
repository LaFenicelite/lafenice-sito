"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  GoldParticleField,
  type Attractor,
} from "./ui/particle-effect-for-hero";
import { hasSeenSplash, markSplashSeen } from "@/lib/sessionFlags";

/**
 * SplashIntro V5 — splash cinematografico interattivo.
 *
 * Tre stati:
 *   1) PLAYING — il video logo gira. Solo particelle multicolore di sfondo.
 *   2) READY — il video è finito. Appare pulsante "RINASCI DA QUI" + logo cliccabile.
 *   3) TAKING_OFF — l'utente ha cliccato. Logo zooma + sbiadisce ("decollo"),
 *      lo splash sfuma. Sotto si rivela l'hero.
 *
 * Sfondo: particelle interattive multicolore (oro + arancione + rosso granato)
 * con repulsione mouse (come l'hero, palette estesa, più grandi, più dense).
 *
 * Background color: fissato al colore del video (#d8d2c7 — warm gray del Kling).
 */

const FALLBACK_TIMEOUT_MS = 15000;
const EXIT_DURATION_S = 0.4;       // solo cleanup veloce: l'effetto è in TAKEOFF
const TAKEOFF_DURATION_S = 1.6;    // durata del "risucchio nel buco nero"
// Fallback prima del sample; rimpiazzato dal pixel (2,2) del primo frame video.
const FALLBACK_BG = "#faf7f0";

interface Props {
  onComplete: () => void;
}

export function SplashIntro({ onComplete }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const portalRef = useRef<HTMLButtonElement>(null);
  const [exiting, setExiting] = useState(false);
  const [videoEnded, setVideoEnded] = useState(false);
  const [takingOff, setTakingOff] = useState(false);
  const [bgColor, setBgColor] = useState<string>(FALLBACK_BG);
  const [attractor, setAttractor] = useState<Attractor | null>(null);
  const [portalHover, setPortalHover] = useState(false);

  // === Auto-play + sample bg + CHROMA-KEY LIVE ===
  // Disegniamo il video frame per frame in canvas, e ogni pixel "abbastanza
  // vicino" al colore dell'angolo (lo sfondo) lo rendiamo trasparente.
  // Risultato: il logo galleggia su qualsiasi background, niente bordi.
  useEffect(() => {
    const v = videoRef.current;
    const cnv = canvasRef.current;
    if (!v || !cnv) return;
    v.play().catch(() => void 0);

    const ctx = cnv.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;

    let raf = 0;
    let sampledBg = false;
    // soglia di tolleranza colore (0–441). 50 ≈ tollerante alle micro-sfumature
    const TOLERANCE = 55;
    const FEATHER = 30; // sfumatura morbida sul bordo del key

    const render = () => {
      if (v.readyState >= 2 && v.videoWidth) {
        if (cnv.width !== v.videoWidth) cnv.width = v.videoWidth;
        if (cnv.height !== v.videoHeight) cnv.height = v.videoHeight;
        ctx.drawImage(v, 0, 0, cnv.width, cnv.height);
        const img = ctx.getImageData(0, 0, cnv.width, cnv.height);
        const d = img.data;
        const r0 = d[0],
          g0 = d[1],
          b0 = d[2];
        if (!sampledBg) {
          setBgColor(`rgb(${r0},${g0},${b0})`);
          sampledBg = true;
        }
        for (let i = 0; i < d.length; i += 4) {
          const dr = d[i] - r0;
          const dg = d[i + 1] - g0;
          const db = d[i + 2] - b0;
          const dist = Math.sqrt(dr * dr + dg * dg + db * db);
          if (dist < TOLERANCE) {
            d[i + 3] = 0;
          } else if (dist < TOLERANCE + FEATHER) {
            d[i + 3] = Math.round(
              (d[i + 3] * (dist - TOLERANCE)) / FEATHER
            );
          }
        }
        ctx.putImageData(img, 0, 0);
      }
      raf = requestAnimationFrame(render);
    };

    raf = requestAnimationFrame(render);
    return () => cancelAnimationFrame(raf);
  }, []);

  // === Termina lo splash (animazione di "decollo") ===
  function startTakeoff() {
    if (exiting || takingOff) return;
    setTakingOff(true);
    markSplashSeen();
    window.setTimeout(() => {
      setExiting(true);
      window.setTimeout(onComplete, EXIT_DURATION_S * 1000);
    }, TAKEOFF_DURATION_S * 1000);
  }

  // === Skip immediato (ESC) ===
  function instantSkip() {
    if (exiting) return;
    setExiting(true);
    markSplashSeen();
    window.setTimeout(onComplete, EXIT_DURATION_S * 1000);
  }

  // === Misura posizione del portale (cerchio "buco nero") + setta attractor ===
  // Si attiva solo quando il CTA è visibile e il decollo non è iniziato.
  useEffect(() => {
    if (!videoEnded || takingOff) {
      setAttractor(null);
      return;
    }
    const update = () => {
      const btn = portalRef.current;
      if (!btn) return;
      const rect = btn.getBoundingClientRect();
      setAttractor({
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2,
        // takingOff → tutto lo schermo viene risucchiato
        radius: takingOff ? 3000 : portalHover ? 560 : 240,
        absorbRadius: takingOff
          ? 8
          : portalHover
            ? 6
            : Math.max(rect.width / 2 - 2, 16),
        strength: takingOff ? 9 : portalHover ? 3.4 : 1.3,
        swirl: takingOff ? 1.0 : portalHover ? 0.88 : 0.55,
      });
    };
    // doppio rAF per assicurarci che il layout del button sia montato
    let r1 = requestAnimationFrame(() => {
      let r2 = requestAnimationFrame(update);
      void r2;
    });
    window.addEventListener("resize", update);
    window.addEventListener("scroll", update, { passive: true });
    return () => {
      cancelAnimationFrame(r1);
      window.removeEventListener("resize", update);
      window.removeEventListener("scroll", update);
    };
  }, [videoEnded, takingOff, portalHover]);

  // === Fallback timer (se per qualche motivo il video non finisce mai) ===
  useEffect(() => {
    const fallback = window.setTimeout(() => {
      if (!videoEnded) startTakeoff();
    }, FALLBACK_TIMEOUT_MS);
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") instantSkip();
      if (e.key === "Enter" && videoEnded) startTakeoff();
    }
    document.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(fallback);
      document.removeEventListener("keydown", onKey);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [videoEnded]);

  return (
    <>
      {/* === TUNNEL IPERSPAZIALE — striature radiali + luce centrale ===
          Le striature partono dalla posizione del portale ed esplodono verso
          i bordi dello schermo a velocità crescente (effetto warp drive).
          Al culmine, una luce dorata centrale fade-out e rivela il sito. */}
      <AnimatePresence>
        {takingOff && attractor && !exiting && (
          <motion.div
            key="warp"
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 z-[101] overflow-hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
          >
            {/* Striature di velocità: 40 raggi che si allungano dal portale */}
            {Array.from({ length: 40 }).map((_, i) => {
              const angle = (i / 40) * 360 + (i % 2) * 4.5;
              const delay = (i % 8) * 0.018;
              return (
                <motion.div
                  key={i}
                  className="absolute"
                  initial={{ height: 0, opacity: 0 }}
                  animate={{
                    height: 2400,
                    opacity: [0, 1, 0.85, 0],
                  }}
                  transition={{
                    duration: TAKEOFF_DURATION_S - 0.1,
                    ease: [0.55, 0, 0.85, 0],
                    delay,
                    times: [0, 0.18, 0.7, 1],
                  }}
                  style={{
                    left: attractor.x,
                    top: attractor.y,
                    width: i % 3 === 0 ? 3 : 1.5,
                    background:
                      "linear-gradient(to top, transparent 0%, rgba(226,201,132,0.95) 18%, rgba(255,236,180,1) 50%, rgba(226,201,132,0.7) 82%, transparent 100%)",
                    transformOrigin: "center bottom",
                    transform: `translate(-50%, -100%) rotate(${angle}deg)`,
                    filter: "blur(0.6px)",
                  }}
                />
              );
            })}

            {/* Luce centrale che cresce — "fine del tunnel" */}
            <motion.div
              className="absolute rounded-full"
              initial={{ scale: 0.2, opacity: 0 }}
              animate={{ scale: 18, opacity: [0, 0.6, 1, 0.7, 0] }}
              transition={{
                duration: TAKEOFF_DURATION_S,
                ease: [0.6, 0, 0.85, 0],
                times: [0, 0.3, 0.7, 0.92, 1],
              }}
              style={{
                left: attractor.x,
                top: attractor.y,
                width: 200,
                height: 200,
                marginLeft: -100,
                marginTop: -100,
                background:
                  "radial-gradient(circle, rgba(255,248,220,1) 0%, rgba(255,228,160,0.92) 22%, rgba(232,180,72,0.6) 48%, rgba(180,100,40,0.25) 75%, transparent 100%)",
                filter: "blur(14px)",
              }}
            />
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {!exiting && (
          <motion.div
            key="splash"
            initial={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
            animate={
              takingOff
                ? {
                    // ZOOM-IN (entriamo nel portale) — no rotate, no rettangoli
                    scale: 4.5,
                    opacity: 0,
                    filter: "blur(8px)",
                  }
                : { scale: 1, opacity: 1, filter: "blur(0px)" }
            }
            exit={{ opacity: 0 }}
            transition={
              takingOff
                ? {
                    duration: TAKEOFF_DURATION_S,
                    ease: [0.5, 0, 0.75, 0], // ease-in netto = accelerazione
                  }
                : { duration: EXIT_DURATION_S, ease: [0.22, 1, 0.36, 1] }
            }
            className="fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden"
            style={{
              backgroundColor: bgColor,
              transformOrigin: attractor
                ? `${attractor.x}px ${attractor.y}px`
                : "center",
            }}
            aria-label="Splash La Fenice"
          >
          {/* === LAYER 0 — LOGO (canvas con chroma-key live) ===
              Su takingOff: fade rapido. Il logo esce di scena lasciando spazio
              al tunnel iperspaziale (gli passiamo attraverso). */}
          <motion.div
            className="relative z-[1] flex items-center justify-center cursor-pointer"
            onClick={videoEnded ? startTakeoff : undefined}
            animate={
              takingOff
                ? { opacity: 0, filter: "blur(6px)" }
                : { opacity: 1, filter: "blur(0px)" }
            }
            transition={{
              duration: takingOff ? 0.45 : 0.6,
              ease: [0.7, 0, 0.84, 0],
            }}
            style={{ transformOrigin: "50% 50%" }}
          >
            <video
              ref={videoRef}
              src="/logo-flow.mp4"
              autoPlay
              muted
              playsInline
              preload="auto"
              onLoadedMetadata={(e) => {
                // Riproduzione fissa a 1.15x — leggermente più veloce del naturale
                e.currentTarget.playbackRate = 1.15;
              }}
              onPlay={(e) => {
                // Alcuni browser resettano playbackRate al primo play — riapplico
                e.currentTarget.playbackRate = 1.15;
              }}
              onEnded={() => {
                setVideoEnded(true);
                const v = videoRef.current;
                if (v) v.pause();
              }}
              onError={(e) =>
                console.error(
                  "[SplashIntro] video error",
                  e.currentTarget.error
                )
              }
              className="hidden"
            />
            <canvas
              ref={canvasRef}
              className="block max-h-[44vh] max-w-[44vw] w-auto h-auto object-contain -translate-y-[6vh]"
            />
          </motion.div>

          {/* === LAYER 1 — Particelle interattive multicolore (sopra il video) === */}
          <GoldParticleField
            palette="splash"
            sizeBoost={1.4}
            densityBoost={1.1}
            protectCenter
            cursorTrail
            attractor={attractor}
            className="z-[2]"
          />

          {/* === LAYER 2 — Vignetting morbido ai bordi === */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-[3]"
            style={{
              background:
                "radial-gradient(ellipse 90% 90% at 50% 50%, transparent 65%, rgba(0,0,0,0.06) 100%)",
            }}
          />

          {/* === LAYER 4 — Portale piccolo, sotto il logo === */}
          <AnimatePresence>
            {videoEnded && !takingOff && (
              <motion.div
                key="cta"
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{
                  duration: 0.8,
                  ease: [0.22, 1, 0.36, 1],
                  delay: 0.6,
                }}
                className="absolute bottom-[22vh] z-20 flex flex-col items-center gap-2"
              >
                <p className="text-[10px] uppercase tracking-[0.42em] text-ink-700 select-none">
                  Tocca la fenice o il portale
                </p>

                <MagnetizePortal
                  ref={portalRef}
                  onClick={startTakeoff}
                  onHoverChange={setPortalHover}
                />

                <p className="font-serif text-[11px] tracking-[0.42em] uppercase text-ink-800 select-none mt-1">
                  Rinasci da qui
                </p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Skip discreto in alto a destra (ESC equivalente) */}
          <motion.button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              instantSkip();
            }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.4 }}
            transition={{ delay: 2.5, duration: 1.0 }}
            whileHover={{ opacity: 1 }}
            className="absolute top-6 right-6 z-30 text-[10px] uppercase tracking-[0.32em] text-ink-700 hover:text-gold-700 transition-colors duration-300 cursor-pointer"
            aria-label="Salta lo splash"
          >
            Salta →
          </motion.button>
        </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

/**
 * MagnetizePortal — cerchio piccolo (80px / 96px md) con:
 *   - bordo principale NETTO (cerchio dorato continuo)
 *   - anello fluido esterno che CIRCOLA lentamente attorno (rotazione 30s).
 *     In stato base: oscillazione del bordo morbida, lenta.
 *     Al hover: il fluido SI AGITA — turbolenza più alta, rotazione più rapida.
 *   - particelle interne magnetizzanti (12) sparse → convergono al hover.
 *
 * Notifica al parent quando lo hover cambia (per amplificare l'attractor).
 */
const PORTAL_PARTICLES = 12;

const MagnetizePortal = React.forwardRef<
  HTMLButtonElement,
  { onClick: () => void; onHoverChange?: (h: boolean) => void }
>(function MagnetizePortal({ onClick, onHoverChange }, ref) {
  const [hover, setHover] = useState(false);
  const positions = useRef<Array<{ x: number; y: number }>>([]);
  if (positions.current.length === 0) {
    for (let i = 0; i < PORTAL_PARTICLES; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = Math.sqrt(Math.random()) * 28; // % del cerchio (più piccolo)
      positions.current.push({
        x: Math.cos(a) * r,
        y: Math.sin(a) * r,
      });
    }
  }

  const onEnter = () => {
    setHover(true);
    onHoverChange?.(true);
  };
  const onLeave = () => {
    setHover(false);
    onHoverChange?.(false);
  };

  return (
    <motion.button
      ref={ref}
      type="button"
      onClick={onClick}
      onHoverStart={onEnter}
      onHoverEnd={onLeave}
      onFocus={onEnter}
      onBlur={onLeave}
      animate={{ scale: [1, 1.03, 1] }}
      transition={{ duration: 3.6, repeat: Infinity, ease: "easeInOut" }}
      className="group relative h-10 w-10 md:h-12 md:w-12 cursor-pointer rounded-full focus:outline-none"
      aria-label="Entra nel sito"
    >
      {/* === Fluido = BORDO del pulsante (coincide con la circonferenza) ===
          Cerchio SVG che combacia col bordo del button, deformato da
          feTurbulence + feDisplacementMap. La rotazione del wrapper fa
          "scorrere" il fluido lungo la circonferenza.
          Hover → tempesta + rotazione più rapida. */}
      <motion.svg
        aria-hidden="true"
        viewBox="0 0 100 100"
        className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
        animate={{ rotate: 360 }}
        transition={{
          duration: hover ? 5 : 30,
          repeat: Infinity,
          ease: "linear",
        }}
      >
        <defs>
          <filter id="fluid-calm" x="-40%" y="-40%" width="180%" height="180%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.020"
              numOctaves="3"
              seed="3"
            >
              <animate
                attributeName="baseFrequency"
                dur="6s"
                values="0.014;0.030;0.014"
                repeatCount="indefinite"
              />
              <animate
                attributeName="seed"
                dur="4s"
                values="3;7;11;3"
                repeatCount="indefinite"
              />
            </feTurbulence>
            <feDisplacementMap in="SourceGraphic" scale="7">
              <animate
                attributeName="scale"
                dur="5.5s"
                values="4;11;4"
                repeatCount="indefinite"
              />
            </feDisplacementMap>
          </filter>
          <filter id="fluid-storm" x="-60%" y="-60%" width="220%" height="220%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.040"
              numOctaves="3"
              seed="5"
            >
              <animate
                attributeName="baseFrequency"
                dur="1.6s"
                values="0.030;0.070;0.030"
                repeatCount="indefinite"
              />
              <animate
                attributeName="seed"
                dur="0.8s"
                values="3;9;15;5"
                repeatCount="indefinite"
              />
            </feTurbulence>
            <feDisplacementMap in="SourceGraphic" scale="20">
              <animate
                attributeName="scale"
                dur="1.4s"
                values="14;28;14"
                repeatCount="indefinite"
              />
            </feDisplacementMap>
          </filter>
          <linearGradient id="goldFluid" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#e2c984" />
            <stop offset="50%" stopColor="#b48b3e" />
            <stop offset="100%" stopColor="#e2c984" />
          </linearGradient>
        </defs>
        <circle
          cx="50"
          cy="50"
          r="46"
          fill="none"
          stroke="url(#goldFluid)"
          strokeWidth={hover ? 6 : 4}
          strokeLinecap="round"
          filter={`url(#${hover ? "fluid-storm" : "fluid-calm"})`}
        />
      </motion.svg>

      {/* === Vortice interno scuro che pulsa ===
          Al hover, applico blur grosso così il bordo netto del cerchio
          sparisce sotto il fluido agitato (l'utente vuole come "contorno"
          solo il fluido, non un secondo cerchio definito sotto). */}
      <motion.span
        aria-hidden="true"
        className="absolute inset-[3px] rounded-full transition-all duration-500"
        animate={{ opacity: [0.62, 0.92, 0.62] }}
        transition={{ duration: 3.4, repeat: Infinity, ease: "easeInOut" }}
        style={{
          background:
            "radial-gradient(circle at 50% 50%, rgba(28,16,8,0.92) 0%, rgba(95,60,22,0.7) 30%, rgba(180,100,46,0.42) 60%, rgba(226,201,132,0.2) 88%, transparent 100%)",
          filter: hover ? "blur(7px)" : "blur(0px)",
          transform: hover ? "scale(0.92)" : "scale(1)",
        }}
      />

      {/* === Particelle interne magnetizzanti === */}
      {positions.current.map((p, i) => (
        <motion.span
          key={i}
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 h-1 w-1 -translate-x-1/2 -translate-y-1/2 rounded-full bg-gold-300"
          initial={false}
          animate={
            hover
              ? { x: 0, y: 0, opacity: 1, scale: 0.55 }
              : { x: `${p.x}%`, y: `${p.y}%`, opacity: 0.6, scale: 1 }
          }
          transition={{
            type: "spring",
            stiffness: hover ? 95 : 110,
            damping: hover ? 12 : 16,
            delay: hover ? i * 0.012 : 0,
          }}
          style={{ boxShadow: "0 0 5px rgba(226,201,132,0.65)" }}
        />
      ))}

      {/* === Glow esterno al hover === */}
      <span
        aria-hidden="true"
        className="absolute inset-0 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-500"
        style={{
          boxShadow:
            "0 0 0 1px rgba(180,139,62,0.55), 0 0 50px 10px rgba(180,139,62,0.5), 0 0 100px 20px rgba(212,126,64,0.28)",
        }}
      />
    </motion.button>
  );
});

/**
 * SplashGate — decide se mostrare lo splash all'apertura (1 volta per sessione).
 */
export function SplashGate({ children }: { children: React.ReactNode }) {
  const [showSplash, setShowSplash] = useState<boolean | null>(null);

  useEffect(() => {
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    setShowSplash(!hasSeenSplash() && !reducedMotion);
  }, []);

  return (
    <>
      {children}
      {showSplash === true && (
        <SplashIntro onComplete={() => setShowSplash(false)} />
      )}
    </>
  );
}
