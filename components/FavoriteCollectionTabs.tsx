"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { FavoriteCollection } from "@/lib/favorites-collections";

/**
 * FavoriteCollectionTabs — tab editoriali per switchare tra collezioni
 * di preferiti. Il tab "Tutti" mostra tutti i prodotti in preferiti;
 * gli altri tab sono raccolte tematiche create dall'utente
 * (es. "Da regalare", "Rituale sera").
 *
 * Include:
 *  - Tab "Tutti" (sempre presente)
 *  - Tab per ogni collezione custom
 *  - "+ Nuova raccolta" — apre inline un input per creare al volo
 */

interface Props {
  collections: FavoriteCollection[];
  activeId: string; // "all" o l'id di una collezione
  totalCount: number; // conteggio dei preferiti "Tutti"
  onChange: (id: string) => void;
  onCreate: (name: string) => void;
  onDelete?: (id: string) => void;
}

export function FavoriteCollectionTabs({
  collections,
  activeId,
  totalCount,
  onChange,
  onCreate,
  onDelete,
}: Props) {
  const [creating, setCreating] = useState(false);
  const [newName, setNewName] = useState("");

  function handleCreate() {
    const trimmed = newName.trim();
    if (!trimmed) {
      setCreating(false);
      return;
    }
    onCreate(trimmed);
    setNewName("");
    setCreating(false);
  }

  return (
    <div className="mb-8">
      <div className="flex items-center gap-3 mb-4">
        <div className="h-px flex-1 bg-gradient-to-r from-gold-400/60 to-transparent" />
        <span className="font-serif italic text-[11px] tracking-[0.42em] uppercase text-gold-700">
          Le tue raccolte
        </span>
        <div className="h-px flex-1 bg-gradient-to-l from-gold-400/60 to-transparent" />
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {/* Tab "Tutti" */}
        <CollectionTab
          active={activeId === "all"}
          onClick={() => onChange("all")}
          label="Tutti"
          count={totalCount}
        />

        {/* Tab per ogni collezione */}
        {collections.map((c) => (
          <CollectionTab
            key={c.id}
            active={activeId === c.id}
            onClick={() => onChange(c.id)}
            label={c.name}
            count={c.productSlugs.length}
            onDelete={onDelete ? () => onDelete(c.id) : undefined}
          />
        ))}

        {/* + Nuova raccolta */}
        <AnimatePresence mode="wait" initial={false}>
          {creating ? (
            <motion.div
              key="input"
              initial={{ opacity: 0, width: 100 }}
              animate={{ opacity: 1, width: "auto" }}
              exit={{ opacity: 0, width: 100 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="flex items-center gap-1 pl-1"
            >
              <input
                autoFocus
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleCreate();
                  if (e.key === "Escape") {
                    setCreating(false);
                    setNewName("");
                  }
                }}
                placeholder="Nome raccolta"
                className="bg-ivory-100 border border-gold-400 rounded-full px-3 py-1.5 text-[11px] uppercase tracking-[0.22em] text-ink-900 font-serif italic focus:outline-none focus:border-gold-600 min-w-[180px] max-w-[220px]"
              />
              <button
                type="button"
                onClick={handleCreate}
                aria-label="Crea raccolta"
                className="w-7 h-7 rounded-full bg-gold-700 text-ivory-50 flex items-center justify-center hover:bg-gold-800 transition-colors text-xs"
              >
                ✓
              </button>
              <button
                type="button"
                onClick={() => {
                  setCreating(false);
                  setNewName("");
                }}
                aria-label="Annulla"
                className="w-7 h-7 rounded-full bg-transparent text-ink-500 hover:text-ink-800 flex items-center justify-center text-sm"
              >
                ×
              </button>
            </motion.div>
          ) : (
            <motion.button
              key="add"
              type="button"
              onClick={() => setCreating(true)}
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.96 }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] uppercase tracking-[0.22em] rounded-full text-gold-700 border border-dashed border-gold-400 hover:bg-gold-50 hover:border-gold-500 transition-colors cursor-pointer"
            >
              <span className="text-lg leading-none -mt-0.5">+</span>
              <span>Nuova</span>
            </motion.button>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════

function CollectionTab({
  active,
  onClick,
  label,
  count,
  onDelete,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
  count: number;
  onDelete?: () => void;
}) {
  return (
    <motion.div
      className="relative group inline-flex items-center"
      whileHover={{ y: -1 }}
      transition={{ type: "spring", stiffness: 400, damping: 24 }}
    >
      <button
        type="button"
        onClick={onClick}
        className={[
          "relative inline-flex items-center gap-2 px-3.5 py-1.5 text-[11px] uppercase tracking-[0.22em] rounded-full transition-colors cursor-pointer",
          active
            ? "bg-ink-900 text-ivory-50"
            : "bg-transparent text-ink-600 border border-ink-100 hover:border-ink-300 hover:text-ink-900",
        ].join(" ")}
      >
        <span className="font-serif normal-case tracking-[0.02em]">
          {label}
        </span>
        <span
          className={[
            "tabular-nums text-[9px]",
            active ? "text-ivory-100/80" : "text-ink-400",
          ].join(" ")}
        >
          {count}
        </span>
      </button>
      {onDelete && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onDelete();
          }}
          aria-label={`Elimina raccolta ${label}`}
          className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-ink-900 text-ivory-50 text-[9px] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-700"
        >
          ×
        </button>
      )}
    </motion.div>
  );
}
