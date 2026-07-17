"use client";

import { ReactNode, useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";

/**
 * StickyStackPair — pattern "sticky stack scroll" cinematografico.
 *
 * Riceve esattamente 2 children (sezioni). Mentre scrolli:
 *   - La PRIMA sezione resta "pinnata" in posizione sticky a tutto schermo
 *   - La SECONDA scorre normalmente e si rivela DA SOTTO la prima
 *   - Durante il passaggio: la 1ª si comprime (scale-down, rotate, brightness-down)
 *     e la 2ª entra con leggero scale-up + rotate-correction
 *
 * Risultato: sensazione "carta sottile che gira" — la sezione precedente
 *   sembra essere "spinta indietro" dalla successiva. Pattern usato da
 *   Apple AirPods Pro, Aesop, alcune sezioni Notion.
 *
 * Disabilitato su mobile (md:) perché su touch lo sticky di una sezione
 * a tutto schermo bloccherebbe la lettura.
 */
export function StickyStackPair({ children }: { children: ReactNode[] }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  // Prima sezione: scale e filter mentre la seconda la spinge sotto (no rotate)
  const scale1 = useTransform(scrollYProgress, [0, 1], [1, 0.88]);
  const filter1 = useTransform(
    scrollYProgress,
    [0, 0.5, 1],
    ["brightness(1) saturate(1)", "brightness(0.98) saturate(0.96)", "brightness(0.9) saturate(0.85)"]
  );

  // Seconda sezione: piccolo scale (no rotate)
  const scale2 = useTransform(scrollYProgress, [0, 1], [0.94, 1]);

  if (!Array.isArray(children) || children.length < 2) {
    return <>{children}</>;
  }

  return (
    <div ref={containerRef} className="relative">
      {/* Wrapper della prima sezione: sticky a piena altezza viewport */}
      <motion.div
        className="md:sticky md:top-0 md:h-screen md:overflow-hidden"
        style={{
          scale: scale1,
          filter: filter1,
          transformOrigin: "50% 50%",
        }}
      >
        {children[0]}
      </motion.div>

      {/* Seconda sezione: scorre normalmente sopra la prima sticky */}
      <motion.div
        className="relative z-10"
        style={{
          scale: scale2,
          transformOrigin: "50% 0%",
        }}
      >
        {children[1]}
      </motion.div>
    </div>
  );
}
