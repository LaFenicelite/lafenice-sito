"use client";

import { motion, useScroll, useSpring } from "framer-motion";

/**
 * ScrollProgressBar — filetto oro sottilissimo in alto che si riempie da
 * sinistra a destra man mano che si scrolla. Indicatore di progresso
 * cinematografico, sempre presente, mai invadente.
 *
 * Usa useScroll di Framer Motion + spring per smussare ulteriormente
 * (il valore di scrollYProgress è già abbastanza pulito, ma lo spring
 * aggiunge un "ritardino" cinematografico).
 */

export function ScrollProgressBar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 80,
    damping: 22,
    mass: 0.3,
  });

  return (
    <motion.div
      aria-hidden="true"
      className="fixed left-0 right-0 top-0 z-[80] h-[2px] origin-left bg-gradient-to-r from-gold-300 via-gold-500 to-gold-700"
      style={{ scaleX }}
    />
  );
}
