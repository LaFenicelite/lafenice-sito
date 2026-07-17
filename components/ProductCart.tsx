"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FavoriteHeart } from "./FavoriteHeart";

/**
 * ProductCart — sezione "Aggiungi al rituale" editoriale.
 * Selettore quantità minimal + bottone con micro-anim oro.
 * Distintivo: linguaggio editoriale ("rituale" invece di "carrello"),
 * indicatore disponibilità con dot animato, conferma con toast oro.
 */
export function ProductCart({
  productName,
  tint,
  tintDeep,
  price,
}: {
  productName: string;
  tint: string;
  tintDeep: string;
  price?: number;
}) {
  const [qty, setQty] = useState(1);
  const [adding, setAdding] = useState(false);
  const [confirmed, setConfirmed] = useState(false);

  const handleAdd = () => {
    if (adding || confirmed) return;
    setAdding(true);
    setTimeout(() => {
      setAdding(false);
      setConfirmed(true);
      setTimeout(() => setConfirmed(false), 2400);
    }, 700);
  };

  const inc = () => setQty((q) => Math.min(99, q + 1));
  const dec = () => setQty((q) => Math.max(1, q - 1));

  return (
    <div className="mt-10 mb-2">
      {/* Disponibilità */}
      <div className="flex items-center gap-2 mb-5">
        <span className="relative flex items-center justify-center w-2 h-2">
          <span
            className="absolute inset-0 rounded-full animate-ping"
            style={{ background: tint, opacity: 0.45 }}
          />
          <span
            className="relative w-2 h-2 rounded-full"
            style={{ background: tint }}
          />
        </span>
        <span className="text-[11px] uppercase tracking-editorial text-ink-600">
          Disponibilità immediata · spedizione 24–48h
        </span>
      </div>

      {/* Prezzo */}
      {typeof price === "number" && (
        <p
          className="font-serif text-3xl mb-6"
          style={{ color: tintDeep }}
        >
          € {price.toFixed(2).replace(".", ",")}
        </p>
      )}

      {/* Riga selettore + CTA */}
      <div className="flex items-stretch gap-3 mb-3">
        {/* Selettore quantità */}
        <div
          className="flex items-center select-none rounded-lg overflow-hidden"
          style={{ border: `1px solid ${tint}55` }}
        >
          <button
            type="button"
            onClick={dec}
            aria-label="Diminuisci quantità"
            data-cursor-grow
            className="w-11 h-12 flex items-center justify-center text-ink-700 hover:text-gold-700 transition-colors disabled:opacity-30"
            disabled={qty <= 1}
          >
            <svg width="12" height="2" viewBox="0 0 12 2" aria-hidden="true">
              <line x1="0" y1="1" x2="12" y2="1" stroke="currentColor" strokeWidth="1.2" />
            </svg>
          </button>
          <span
            className="w-10 text-center font-serif text-lg tabular-nums"
            style={{ color: tintDeep }}
            aria-live="polite"
          >
            {qty}
          </span>
          <button
            type="button"
            onClick={inc}
            aria-label="Aumenta quantità"
            data-cursor-grow
            className="w-11 h-12 flex items-center justify-center text-ink-700 hover:text-gold-700 transition-colors"
          >
            <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
              <line x1="0" y1="6" x2="12" y2="6" stroke="currentColor" strokeWidth="1.2" />
              <line x1="6" y1="0" x2="6" y2="12" stroke="currentColor" strokeWidth="1.2" />
            </svg>
          </button>
        </div>

        {/* Bottone Aggiungi */}
        <button
          type="button"
          onClick={handleAdd}
          disabled={adding || confirmed}
          data-cursor-grow
          aria-label={`Aggiungi ${qty} ${productName} al rituale`}
          className="relative flex-1 h-12 overflow-hidden text-ivory-50 text-[11px] uppercase tracking-[0.32em] font-medium transition-all duration-300 disabled:cursor-default rounded-lg"
          style={{
            background: confirmed
              ? "#3a342a"
              : `linear-gradient(135deg, ${tintDeep} 0%, ${tint} 50%, ${tintDeep} 100%)`,
            backgroundSize: "200% 200%",
            boxShadow: `0 4px 14px -3px ${tint}66`,
          }}
        >
          {/* Shimmer dorato che scorre da sx a dx */}
          <motion.span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "linear-gradient(110deg, transparent 30%, rgba(255,243,210,0.45) 50%, transparent 70%)",
            }}
            animate={
              adding
                ? { x: ["-100%", "100%"] }
                : { x: "-100%" }
            }
            transition={{
              duration: adding ? 0.7 : 0,
              ease: "easeInOut",
            }}
          />

          {/* Label che cambia in base allo stato */}
          <span className="relative z-10 flex items-center justify-center gap-2 h-full">
            <AnimatePresence mode="wait">
              {confirmed ? (
                <motion.span
                  key="ok"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.3 }}
                  className="flex items-center gap-2"
                >
                  <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
                    <path
                      d="M2 7l3.5 3.5L12 4"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      fill="none"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  Aggiunto al rituale
                </motion.span>
              ) : adding ? (
                <motion.span
                  key="adding"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="tracking-[0.32em]"
                >
                  Aggiungo…
                </motion.span>
              ) : (
                <motion.span
                  key="idle"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.3 }}
                >
                  Aggiungi al rituale
                </motion.span>
              )}
            </AnimatePresence>
          </span>
        </button>

        {/* Cuoricino preferiti — di fianco al CTA */}
        <FavoriteHeart
          variant="modal"
          tint={tint}
          tintDeep={tintDeep}
          className="!w-12 !h-12 shrink-0"
        />
      </div>

      {/* Nota spedizione — senza filetto */}
      <p className="text-[10px] uppercase tracking-[0.28em] text-ink-500 mt-6 text-center font-light">
        Spedizione gratuita oltre €60 · Reso entro 14 giorni
      </p>
    </div>
  );
}
