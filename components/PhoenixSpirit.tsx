"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Image from "next/image";

/**
 * PhoenixSpirit — filo conduttore del sito.
 *
 * Una piccola fenice dorata vive in un layer fisso di sfondo e si riposiziona
 * man mano che lo scroll attraversa le sezioni. Vola da una posizione
 * all'altra con uno spring morbido (sensazione di "volo" naturale, non di
 * scatto), cambiando anche scala, rotazione e opacità.
 *
 * Identifica la sezione corrente via IntersectionObserver e legge la
 * posizione corrispondente da `SECTION_POSITIONS`. Sezioni non mappate →
 * "default" (lievemente nascosta).
 *
 * Disabilitata su mobile (md:block) per non saturare schermi piccoli.
 * Disabilitata anche con prefers-reduced-motion.
 */

type SpiritPose = {
  x: number;       // posizione X in % del viewport (0-100)
  y: number;       // posizione Y in % del viewport (0-100)
  rotate: number;  // gradi
  scale: number;
  opacity: number;
  flip?: boolean;  // mirror orizzontale (la fenice guarda a sinistra invece che a destra)
};

const SECTION_POSITIONS: Record<string, SpiritPose> = {
  // Hero: invisibile (c'è già la fenice video gigante)
  hero: { x: 50, y: 50, rotate: 0, scale: 0.4, opacity: 0 },
  // Manifesto Display: appare in alto a sinistra (introduce il suo "compagno")
  "manifesto-display": { x: 14, y: 28, rotate: -12, scale: 0.55, opacity: 0.32 },
  // Manifesto: vola sul lato opposto, più grande, in volo
  manifesto: { x: 88, y: 28, rotate: 10, scale: 0.7, opacity: 0.38, flip: true },
  // Diagnostico: piccola in basso a destra (ti osserva mentre rispondi)
  diagnostico: { x: 91, y: 75, rotate: -18, scale: 0.55, opacity: 0.3, flip: true },
  // Prodotti: alto a sinistra, posa di "guida"
  prodotti: { x: 10, y: 18, rotate: 8, scale: 0.6, opacity: 0.32 },
  // Pagelle: lato destro, alto
  pagelle: { x: 90, y: 18, rotate: -8, scale: 0.6, opacity: 0.32, flip: true },
  // Tutorial: in basso a sinistra
  tutorial: { x: 10, y: 78, rotate: 18, scale: 0.55, opacity: 0.3 },
  // Profilo di cura: centro-destra, "vegliante"
  profilo: { x: 92, y: 55, rotate: 0, scale: 0.65, opacity: 0.36, flip: true },
  // Chi Siamo: vicino al ritratto del fondatore (basso sinistra)
  "chi-siamo": { x: 12, y: 70, rotate: -10, scale: 0.65, opacity: 0.4 },
  // Contatti: alto, vicino al titolo
  contatti: { x: 12, y: 22, rotate: -8, scale: 0.6, opacity: 0.36 },
  // Brands: si ritira (vuole far spazio ai marchi)
  brands: { x: 50, y: 120, rotate: 0, scale: 0.4, opacity: 0 },
};

const DEFAULT_POSE: SpiritPose = {
  x: 90,
  y: 50,
  rotate: 0,
  scale: 0.5,
  opacity: 0,
};

export function PhoenixSpirit() {
  const [activeSection, setActiveSection] = useState<string>("hero");
  const [enabled, setEnabled] = useState<boolean>(true);

  useEffect(() => {
    // Rispetta prefers-reduced-motion
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reducedMotion) {
      setEnabled(false);
      return;
    }

    const ids = Object.keys(SECTION_POSITIONS);
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    // Tieni traccia di tutte le sezioni con il loro ratio in vista,
    // scegli quella col ratio più alto come "attiva".
    const ratios = new Map<string, number>();

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          ratios.set(entry.target.id, entry.intersectionRatio);
        });
        // Pick sezione con ratio più alto
        let bestId: string | null = null;
        let bestRatio = 0;
        ratios.forEach((r, id) => {
          if (r > bestRatio) {
            bestRatio = r;
            bestId = id;
          }
        });
        if (bestId && bestRatio > 0.15) {
          setActiveSection(bestId);
        }
      },
      {
        // Più step di soglia → osservatore reattivo
        threshold: [0.15, 0.3, 0.5, 0.7, 0.9],
      }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  if (!enabled) return null;

  const pose = SECTION_POSITIONS[activeSection] ?? DEFAULT_POSE;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[6] hidden md:block overflow-hidden"
    >
      <motion.div
        className="absolute will-change-transform"
        initial={false}
        animate={{
          left: `${pose.x}%`,
          top: `${pose.y}%`,
          rotate: pose.rotate,
          scale: pose.scale,
          opacity: pose.opacity,
          scaleX: pose.flip ? -pose.scale : pose.scale,
        }}
        transition={{
          type: "spring",
          stiffness: 28,
          damping: 16,
          mass: 1.4,
          opacity: { duration: 1.2, ease: [0.22, 1, 0.36, 1] },
        }}
        style={{
          width: 140,
          height: 140,
          translateX: "-50%",
          translateY: "-50%",
          filter:
            "drop-shadow(0 8px 28px rgba(180, 139, 62, 0.22)) drop-shadow(0 0 16px rgba(226, 201, 132, 0.18))",
        }}
      >
        {/* Battito alare simulato — scaleX oscillation (compressione laterale
            delle ali in prospettiva) + bounce verticale sincronizzato.
            Limite del PNG flat: niente vero rigging, solo trick 2D. */}
        <motion.div
          className="w-full h-full"
          animate={{
            scaleX: [1, 0.78, 1, 0.78, 1],
            y: [0, -4, 0, -4, 0],
          }}
          transition={{
            duration: 0.7,
            repeat: Infinity,
            ease: [0.5, 0, 0.5, 1], // accelerato/decelerato (energia battito)
          }}
        >
          <motion.div
            className="w-full h-full"
            // micro-rotazione sincronizzata: il corpo si "sbilancia" col battito
            animate={{ rotate: [0, -2.5, 0, 2.5, 0] }}
            transition={{
              duration: 0.7,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          >
            <Image
              src="/phoenix-only.png"
              alt=""
              width={140}
              height={140}
              className="w-full h-full object-contain"
              priority={false}
            />
          </motion.div>
        </motion.div>
      </motion.div>
    </div>
  );
}
