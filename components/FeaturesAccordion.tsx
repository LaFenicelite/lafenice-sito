"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

/**
 * FeaturesAccordion — accordion stile FAQ per il tab "Funzionalità" del prodotto.
 * Mostra i problemi che il prodotto risolve. Multi-open: si possono aprire
 * più voci insieme. Animazione altezza fluida con Framer Motion.
 */
export function FeaturesAccordion({
  items,
  tint = "#b48b3e",
}: {
  items: Array<{ title: string; body: string }>;
  tint?: string;
}) {
  const [open, setOpen] = useState<Set<number>>(new Set([0]));

  const toggle = (i: number) => {
    setOpen((prev) => {
      const next = new Set(prev);
      if (next.has(i)) next.delete(i);
      else next.add(i);
      return next;
    });
  };

  return (
    <div className="mb-8">
      <div className="flex items-center gap-3 mb-4">
        <span className="text-[11px] uppercase tracking-editorial text-gold-600">
          Funzionalità
        </span>
        <div
          className="h-px flex-1 opacity-50"
          style={{ background: `linear-gradient(to right, ${tint}, transparent)` }}
        />
      </div>

      <ul className="border-t border-ink-100">
        {items.map((it, i) => {
          const isOpen = open.has(i);
          return (
            <li key={i} className="border-b border-ink-100">
              <button
                type="button"
                onClick={() => toggle(i)}
                aria-expanded={isOpen}
                className="w-full flex items-center justify-between gap-4 py-4 text-left group"
                data-cursor-grow
              >
                <span
                  className="font-serif text-base md:text-lg leading-snug transition-colors"
                  style={{ color: isOpen ? tint : "#1a1a1a" }}
                >
                  {it.title}
                </span>
                <motion.span
                  animate={{ rotate: isOpen ? 45 : 0 }}
                  transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                  className="shrink-0 inline-flex items-center justify-center w-6 h-6 text-base"
                  style={{ color: tint }}
                  aria-hidden="true"
                >
                  +
                </motion.span>
              </button>
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    key="content"
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                    className="overflow-hidden"
                  >
                    <p className="pb-5 pr-10 text-ink-700 font-light leading-relaxed">
                      {it.body}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
