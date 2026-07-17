"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useFavorite } from "@/lib/favorites";

/**
 * FavoriteHeart — bottone cuoricino con animazione + persistenza.
 *
 * Se `slug` è passato: usa il modulo `lib/favorites` internamente per
 * leggere/scrivere lo stato (Supabase o localStorage). Più cuoricini dello
 * stesso slug restano automaticamente in sync via evento globale.
 *
 * Se `slug` NON è passato: comportamento legacy con state locale, richiede
 * al parent di gestire la persistenza tramite `onToggle`.
 */

interface Props {
  variant?: "card" | "modal";
  tint?: string;
  tintDeep?: string;
  onToggle?: (active: boolean) => void;
  className?: string;
  /** Se presente, il componente gestisce persistenza automaticamente. */
  slug?: string;
}

export function FavoriteHeart({
  variant = "card",
  tint = "#b48b3e",
  tintDeep = "#7d5d24",
  onToggle,
  className = "",
  slug,
}: Props) {
  // Modalità "controlled by slug" (persistenza automatica) vs local state
  const [persistedActive, persistToggle] = useFavorite(slug ?? "");
  const [localActive, setLocalActive] = useState(false);
  const active = slug ? persistedActive : localActive;

  const [burst, setBurst] = useState(0);
  const prevActiveRef = useRef(active);

  // Se lo stato passa false→true (via slug o via local) → burst
  useEffect(() => {
    if (!prevActiveRef.current && active) {
      setBurst((b) => b + 1);
    }
    prevActiveRef.current = active;
  }, [active]);

  const toggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    if (slug) {
      persistToggle();
      onToggle?.(!active);
    } else {
      const next = !active;
      setLocalActive(next);
      onToggle?.(next);
    }
  };

  const isModal = variant === "modal";
  const size = isModal ? 48 : 36;
  const iconSize = isModal ? 20 : 14;

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={active}
      aria-label={active ? "Rimuovi dai preferiti" : "Aggiungi ai preferiti"}
      className={[
        "relative group flex items-center justify-center rounded-full transition-all duration-300 cursor-pointer",
        isModal
          ? "border border-ink-200 bg-ivory-50 hover:border-gold-400 hover:bg-ivory-100"
          : "bg-ivory-50/85 backdrop-blur-sm border border-ink-100/70 hover:border-gold-400 hover:bg-ivory-50 shadow-sm",
        className,
      ].join(" ")}
      style={{ width: size, height: size }}
    >
      {/* Burst scintille */}
      <AnimatePresence>
        {burst > 0 && (
          <motion.svg
            key={burst}
            className="absolute inset-0 pointer-events-none"
            viewBox="0 0 60 60"
            initial={{ opacity: 1, scale: 0.5 }}
            animate={{ opacity: 0, scale: 1.6 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            style={{ color: tint }}
          >
            {[0, 60, 120, 180, 240, 300].map((angle, i) => (
              <line
                key={i}
                x1="30"
                y1="14"
                x2="30"
                y2="6"
                stroke="currentColor"
                strokeWidth="1.2"
                strokeLinecap="round"
                transform={`rotate(${angle} 30 30)`}
              />
            ))}
          </motion.svg>
        )}
      </AnimatePresence>

      {/* Cuoricino */}
      <motion.svg
        viewBox="0 0 24 24"
        width={iconSize}
        height={iconSize}
        animate={active ? { scale: [1, 1.35, 1] } : { scale: 1 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        style={{
          color: active ? tintDeep : "#5a5142",
          transition: "color 0.3s",
        }}
      >
        <path
          d="M12 20 C 12 20, 3 14.5, 3 8.5 C 3 5.5, 5.5 3.5, 8 4 C 10 4.5, 12 6.5, 12 6.5 C 12 6.5, 14 4.5, 16 4 C 18.5 3.5, 21 5.5, 21 8.5 C 21 14.5, 12 20, 12 20 Z"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinejoin="round"
          fill={active ? "currentColor" : "none"}
          style={{ transition: "fill 0.3s" }}
        />
      </motion.svg>
    </button>
  );
}
