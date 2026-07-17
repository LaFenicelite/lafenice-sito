"use client";

import { GoldParticleField } from "./ui/particle-effect-for-hero";

/**
 * GlobalParticles — overlay di pallini dorati su tutto il sito.
 * Versione meno densa e con opacità ridotta per non interferire con i contenuti.
 * Fixed inset-0, dietro a tutto (z-[1]), pointer-events-none.
 */
export function GlobalParticles() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[1]"
      style={{ opacity: 0.55 }}
    >
      <GoldParticleField densityBoost={0.45} sizeBoost={0.85} collisions={false} />
    </div>
  );
}
