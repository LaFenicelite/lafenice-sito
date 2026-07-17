"use client";

import { useEffect, useRef } from "react";
import { motion, useAnimation, useInView } from "framer-motion";

/**
 * CeremonyMarker — orchestratore di entrata cinematografico.
 *
 * Da inserire in cima alle "sezioni altare" (Manifesto, Pagelle, ChiSiamo,
 * Contatti). Quando la sezione entra nel viewport per la prima volta, gira
 * una mini-timeline coordinata:
 *
 *   1) 0 → 600ms — un filetto oro orizzontale traccia da centro a tutta la
 *      larghezza disponibile (effetto sigillo che si forma)
 *   2) 300 → 1200ms — un burst di micro-particelle dorate sale dietro al
 *      titolo (12 scintille con stagger 50ms)
 *   3) 800 → 1700ms — un secondo filetto sottile sotto il primo che si
 *      traccia in senso opposto (decorazione editoriale)
 *
 * Visivamente è UN SIGILLO che si forma in cima alla sezione, sotto
 * l'eyebrow. Lavora in tandem con lo SplitChars del titolo (che parte
 * automaticamente quando entra in view) per dare la sensazione che la
 * sezione "si presenti" come un atto, non come una mera comparsa.
 */
export function CeremonyMarker({
  className = "",
  variant = "full",
}: {
  className?: string;
  variant?: "full" | "minimal";
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-15%" });
  const controls = useAnimation();

  useEffect(() => {
    if (inView) {
      controls.start("show");
    }
  }, [inView, controls]);

  const SPARKS = variant === "minimal" ? 6 : 14;

  return (
    <motion.div
      ref={ref}
      aria-hidden="true"
      initial="hidden"
      animate={controls}
      className={[
        "relative w-full flex flex-col items-center pointer-events-none",
        "py-2 md:py-3 mb-1",
        className,
      ].join(" ")}
    >
      {/* Filetto principale: si traccia dal centro */}
      <motion.span
        variants={{
          hidden: { scaleX: 0 },
          show: {
            scaleX: 1,
            transition: { duration: 0.9, ease: [0.22, 1, 0.36, 1] },
          },
        }}
        style={{ transformOrigin: "center" }}
        className="block h-px w-44 md:w-60 bg-gradient-to-r from-transparent via-gold-500 to-transparent"
      />

      {/* Filetto secondario sottile sotto, traccia in senso opposto */}
      {variant === "full" && (
        <motion.span
          variants={{
            hidden: { scaleX: 0 },
            show: {
              scaleX: 1,
              transition: {
                duration: 1.0,
                ease: [0.22, 1, 0.36, 1],
                delay: 0.6,
              },
            },
          }}
          style={{ transformOrigin: "center" }}
          className="mt-1 block h-px w-24 md:w-32 bg-gradient-to-r from-gold-400/40 via-gold-400 to-gold-400/40 opacity-70"
        />
      )}

      {/* Burst di particelle: scintille dorate che salgono dietro */}
      <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-12 md:h-16 overflow-visible flex justify-center">
        {Array.from({ length: SPARKS }).map((_, i) => {
          // distribuzione asimmetrica attorno al centro
          const offsetX = (i - SPARKS / 2) * 16 + (Math.random() - 0.5) * 12;
          const offsetY = -8 + Math.random() * 16;
          const size = i % 4 === 0 ? 3.5 : 1.6 + Math.random() * 1.2;
          const delay = 0.3 + (i / SPARKS) * 0.7;
          return (
            <motion.span
              key={i}
              variants={{
                hidden: { opacity: 0, y: 12, scale: 0.4 },
                show: {
                  opacity: [0, 1, 0.7, 0],
                  y: [12, -16],
                  scale: [0.4, 1, 0.8],
                  transition: {
                    duration: 1.6,
                    delay,
                    ease: [0.22, 1, 0.36, 1],
                    times: [0, 0.3, 0.6, 1],
                  },
                },
              }}
              className="absolute rounded-full"
              style={{
                left: `calc(50% + ${offsetX}px)`,
                top: `${50 + offsetY}%`,
                width: size,
                height: size,
                backgroundColor: i % 3 === 0 ? "#e2c984" : i % 3 === 1 ? "#b48b3e" : "#d4a850",
                boxShadow: `0 0 ${size * 2}px rgba(226, 201, 132, 0.6)`,
              }}
            />
          );
        })}
      </div>
    </motion.div>
  );
}
