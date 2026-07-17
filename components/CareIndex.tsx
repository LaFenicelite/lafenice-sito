"use client";

import { motion, animate } from "framer-motion";
import { useEffect, useState } from "react";
import {
  CARE_LEVELS,
  getCurrentLevel,
  getNextLevel,
  levelName,
  type Gender,
} from "@/lib/care-system";

/**
 * CareIndex — la centrale visiva del profilo.
 * - Livello corrente in Bodoni grande a sinistra
 * - Contatore animato 0 → punti a destra
 * - Barra con gradient tinta problematica + oro
 * - Marker di transizione livelli sotto la barra
 * - Quote motivazionale + prossimo passo
 */

interface CareIndexProps {
  points: number;
  gender: Gender;
  tint: string;
  tintDeep: string;
}

export function CareIndex({ points, gender, tint, tintDeep }: CareIndexProps) {
  const level = getCurrentLevel(points);
  const nextLevel = getNextLevel(points);
  const currentName = levelName(level, gender);
  const nextName = nextLevel ? levelName(nextLevel, gender) : null;
  const pointsToNext = nextLevel ? nextLevel.min - points : 0;

  // Contatore animato 0 → points
  const [displayedPct, setDisplayedPct] = useState(0);
  const [displayedNum, setDisplayedNum] = useState(0);

  useEffect(() => {
    const c1 = animate(0, points, {
      duration: 2.0,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (v) => setDisplayedPct(v),
    });
    const c2 = animate(0, points, {
      duration: 1.8,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (v) => setDisplayedNum(Math.round(v)),
    });
    return () => {
      c1.stop();
      c2.stop();
    };
  }, [points]);

  return (
    <section className="w-full">
      {/* Header — livello + counter */}
      <div className="flex items-end justify-between gap-4 mb-6">
        <div>
          <p className="text-[10px] uppercase tracking-[0.32em] text-gold-700 mb-2">
            Indice di Cura
          </p>
          <h2 className="font-serif text-2xl md:text-4xl leading-[0.95] text-ink-900">
            {currentName}
          </h2>
        </div>
        <div className="text-right">
          <p className="font-serif leading-none" style={{ color: tintDeep }}>
            <span className="text-3xl md:text-4xl tabular-nums">{displayedNum}</span>
            <span className="text-sm text-ink-400 ml-1">/100</span>
          </p>
        </div>
      </div>

      {/* Barra + marker livelli */}
      <div className="relative mb-3">
        {/* Track */}
        <div className="h-2 rounded-full bg-ivory-200 overflow-hidden">
          <motion.div
            className="h-full rounded-full relative"
            style={{
              width: `${displayedPct}%`,
              background: `linear-gradient(90deg, ${tint} 0%, ${tintDeep} 65%, #b48b3e 100%)`,
              boxShadow: `0 0 10px ${tint}66`,
            }}
          />
        </div>
        {/* Puntino luminoso sulla testa della progress */}
        <motion.div
          className="absolute top-1/2 -translate-y-1/2 rounded-full"
          style={{
            left: `calc(${displayedPct}% - 8px)`,
            width: 16,
            height: 16,
            background: `radial-gradient(circle, ${tintDeep} 30%, ${tint} 60%, transparent 80%)`,
            boxShadow: `0 0 12px ${tint}, 0 0 24px ${tint}66`,
          }}
        />
      </div>

      {/* Marker livelli sotto la barra */}
      <div className="relative h-8 mb-6">
        {CARE_LEVELS.map((l) => {
          const attained = points >= l.min;
          const isCurrent = level.min === l.min;
          return (
            <div
              key={l.min}
              className="absolute flex flex-col items-center"
              style={{
                left: `${l.min}%`,
                transform:
                  l.min === 0
                    ? "translateX(0)"
                    : l.min === 100
                      ? "translateX(-100%)"
                      : "translateX(-50%)",
              }}
            >
              <span
                className="block w-[1px] h-2 mb-1.5"
                style={{
                  background: attained ? tintDeep : "#c1b9a4",
                }}
                aria-hidden="true"
              />
              <span
                className={[
                  "text-[9px] uppercase tracking-[0.22em] whitespace-nowrap",
                  isCurrent ? "text-ink-800" : attained ? "text-ink-600" : "text-ink-400",
                ].join(" ")}
              >
                {levelName(l, gender)}
              </span>
            </div>
          );
        })}
      </div>

      {/* Quote + prossimo passo */}
      <div className="mt-10 pt-6 border-t border-ink-100 flex flex-col md:flex-row md:items-center gap-4 md:gap-8 md:justify-between">
        <p className="font-serif italic text-sm md:text-base text-ink-700 leading-relaxed max-w-lg">
          &ldquo;{level.quote}&rdquo;
        </p>
        {nextLevel && (
          <div className="md:text-right shrink-0">
            <p className="text-[10px] uppercase tracking-[0.28em] text-gold-700 mb-1">
              Prossimo passo
            </p>
            <p className="font-serif text-base text-ink-800 leading-tight">
              <span className="tabular-nums" style={{ color: tintDeep }}>
                {pointsToNext}
              </span>{" "}
              punti a <em className="not-italic" style={{ color: tintDeep }}>{nextName}</em>
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
