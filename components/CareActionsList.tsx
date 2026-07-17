"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import type { CareAction } from "@/lib/care-system";

/**
 * CareActionsList — checklist di azioni giornaliere.
 * Interattiva (locale) per il mockup: click segna come completata e
 * dà feedback visivo. In produzione salverà stato + punti.
 */

interface CareActionsListProps {
  actions: CareAction[];
  tint: string;
  tintDeep: string;
  universalActions?: CareAction[];
}

export function CareActionsList({
  actions,
  tint,
  tintDeep,
  universalActions = [],
}: CareActionsListProps) {
  const [done, setDone] = useState<Set<string>>(new Set());
  const toggle = (id: string) =>
    setDone((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const totalPoints = [...actions, ...universalActions]
    .filter((a) => done.has(a.id))
    .reduce((s, a) => s + a.points, 0);

  return (
    <div>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[10px] uppercase tracking-[0.32em] text-gold-700 mb-2">
            Specifico per te
          </p>
          <h3 className="editorial-title text-2xl md:text-3xl">Il tuo rituale · oggi</h3>
        </div>
        {totalPoints > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            key={totalPoints}
            className="text-right"
          >
            <p className="text-[10px] uppercase tracking-[0.28em] text-ink-500 mb-1">
              Guadagnati oggi
            </p>
            <p className="font-serif text-3xl leading-none" style={{ color: tintDeep }}>
              +{totalPoints}
              <span className="text-sm text-ink-500 ml-1">pt</span>
            </p>
          </motion.div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {actions.map((a) => (
          <ActionCard key={a.id} action={a} tint={tint} tintDeep={tintDeep} checked={done.has(a.id)} onToggle={() => toggle(a.id)} />
        ))}
      </div>

      {universalActions.length > 0 && (
        <>
          <div className="mt-14 mb-6 flex items-center gap-3">
            <span className="inline-block h-[1px] w-8" style={{ background: "#b48b3e" }} aria-hidden="true" />
            <p className="text-[10px] uppercase tracking-[0.32em] text-gold-700">
              Per il tuo benessere generale
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {universalActions.map((a) => (
              <ActionCard
                key={a.id}
                action={a}
                tint="#cdac5e"
                tintDeep="#7d5d24"
                checked={done.has(a.id)}
                onToggle={() => toggle(a.id)}
                subtle
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function ActionCard({
  action,
  tint,
  tintDeep,
  checked,
  onToggle,
  subtle,
}: {
  action: CareAction;
  tint: string;
  tintDeep: string;
  checked: boolean;
  onToggle: () => void;
  subtle?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className={[
        "group text-left border transition-all duration-500 ease-cinematic p-5 md:p-6 flex items-start gap-4 rounded-2xl",
        checked
          ? "border-transparent"
          : subtle
            ? "border-ink-100 bg-ivory-50 hover:border-gold-300"
            : "border-ink-100 bg-ivory-50 hover:border-ink-200",
      ].join(" ")}
      style={
        checked
          ? { background: `${tint}12`, borderColor: `${tint}70` }
          : undefined
      }
    >
      {/* Checkbox custom */}
      <span
        aria-hidden="true"
        className="mt-1 flex items-center justify-center shrink-0 rounded-full border transition-all duration-300"
        style={{
          width: 24,
          height: 24,
          borderColor: checked ? tintDeep : "#c1b9a4",
          background: checked ? tintDeep : "transparent",
        }}
      >
        {checked && (
          <motion.svg
            initial={{ scale: 0, rotate: -45 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            width="12"
            height="10"
            viewBox="0 0 12 10"
            fill="none"
          >
            <path
              d="M1 4.5 L 4.5 8 L 11 1.5"
              stroke="#fdfbf6"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </motion.svg>
        )}
      </span>

      <div className="flex-1 min-w-0">
        <div className="flex items-baseline justify-between gap-3">
          <p
            className={[
              "font-serif text-lg leading-tight transition-colors",
              checked ? "text-ink-900" : "text-ink-800",
            ].join(" ")}
          >
            {action.label}
          </p>
          <span
            className="text-[10px] uppercase tracking-[0.22em] shrink-0 tabular-nums"
            style={{ color: tintDeep }}
          >
            +{action.points} pt
          </span>
        </div>
        {action.detail && (
          <p className="mt-2 text-sm text-ink-600 font-light leading-relaxed">
            {action.detail}
          </p>
        )}
      </div>
    </button>
  );
}
