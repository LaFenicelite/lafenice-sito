"use client";

import { motion } from "framer-motion";

/**
 * FavoritesToolbar — barra di controllo della pagina Preferiti.
 *
 * Contiene:
 *  - Filtri per brand (chip stile segmented, active con background oro)
 *  - Filtri per categoria (idem)
 *  - Ordinamento (Recenti / A-Z / Per brand)
 *  - Toggle vista (griglia / lista)
 *  - Search box compatta
 *
 * Tutti i valori sono controlled — la pagina li gestisce come state.
 */

export type SortMode = "recent" | "alpha" | "brand";
export type ViewMode = "grid" | "list";

interface Props {
  brands: string[];        // brand disponibili nella collezione corrente
  categories: string[];    // categorie disponibili
  activeBrand: string | null;
  activeCategory: string | null;
  sort: SortMode;
  view: ViewMode;
  search: string;
  onBrandChange: (b: string | null) => void;
  onCategoryChange: (c: string | null) => void;
  onSortChange: (s: SortMode) => void;
  onViewChange: (v: ViewMode) => void;
  onSearchChange: (q: string) => void;
  resultCount: number;
}

const SORT_LABELS: Record<SortMode, string> = {
  recent: "Recenti",
  alpha: "A → Z",
  brand: "Per brand",
};

export function FavoritesToolbar({
  brands,
  categories,
  activeBrand,
  activeCategory,
  sort,
  view,
  search,
  onBrandChange,
  onCategoryChange,
  onSortChange,
  onViewChange,
  onSearchChange,
  resultCount,
}: Props) {
  const anyFilterActive = !!activeBrand || !!activeCategory || !!search;

  return (
    <div className="mb-8 space-y-4">
      {/* ═══ RIGA 1: search + view + sort ═══ */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-3 pb-4 border-b border-ink-100">
        {/* Search */}
        <div className="flex-1 relative">
          <svg
            width="14"
            height="14"
            viewBox="0 0 14 14"
            fill="none"
            className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400 pointer-events-none"
            aria-hidden="true"
          >
            <circle cx="6" cy="6" r="4" stroke="currentColor" strokeWidth="1.1" />
            <path
              d="M9 9 L 12.5 12.5"
              stroke="currentColor"
              strokeWidth="1.1"
              strokeLinecap="round"
            />
          </svg>
          <input
            type="search"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Cerca tra i preferiti"
            className="w-full bg-ivory-100 border border-ink-100 rounded-lg pl-9 pr-3 py-2 text-sm font-serif italic text-ink-800 placeholder:text-ink-400 focus:outline-none focus:border-gold-500 transition-colors"
          />
        </div>

        {/* Sort */}
        <div className="flex items-center gap-2">
          <label className="text-[10px] uppercase tracking-[0.28em] text-gold-700 shrink-0">
            Ordina
          </label>
          <div className="relative">
            <select
              value={sort}
              onChange={(e) => onSortChange(e.target.value as SortMode)}
              className="appearance-none bg-ivory-100 border border-ink-100 rounded-lg pl-3 pr-8 py-2 text-sm font-serif text-ink-800 cursor-pointer focus:outline-none focus:border-gold-500 transition-colors"
            >
              {(Object.keys(SORT_LABELS) as SortMode[]).map((k) => (
                <option key={k} value={k}>
                  {SORT_LABELS[k]}
                </option>
              ))}
            </select>
            <svg
              width="10"
              height="10"
              viewBox="0 0 10 10"
              className="absolute right-2 top-1/2 -translate-y-1/2 text-ink-500 pointer-events-none"
              aria-hidden="true"
            >
              <path
                d="M2 4 L 5 7 L 8 4"
                stroke="currentColor"
                strokeWidth="1.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
              />
            </svg>
          </div>
        </div>

        {/* View toggle */}
        <div className="flex items-center gap-1 bg-ivory-100 border border-ink-100 rounded-lg p-1">
          <ViewButton
            active={view === "grid"}
            onClick={() => onViewChange("grid")}
            label="Vista griglia"
          >
            <svg viewBox="0 0 16 16" fill="none" className="w-4 h-4">
              <rect x="2" y="2" width="5" height="5" stroke="currentColor" strokeWidth="1.1" />
              <rect x="9" y="2" width="5" height="5" stroke="currentColor" strokeWidth="1.1" />
              <rect x="2" y="9" width="5" height="5" stroke="currentColor" strokeWidth="1.1" />
              <rect x="9" y="9" width="5" height="5" stroke="currentColor" strokeWidth="1.1" />
            </svg>
          </ViewButton>
          <ViewButton
            active={view === "list"}
            onClick={() => onViewChange("list")}
            label="Vista lista"
          >
            <svg viewBox="0 0 16 16" fill="none" className="w-4 h-4">
              <path d="M2 4 H 14 M 2 8 H 14 M 2 12 H 14" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" />
            </svg>
          </ViewButton>
        </div>
      </div>

      {/* ═══ RIGA 2: filtri brand + categoria ═══ */}
      {(brands.length > 1 || categories.length > 1) && (
        <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6">
          {brands.length > 1 && (
            <FilterRow
              label="Brand"
              options={brands}
              active={activeBrand}
              onChange={onBrandChange}
            />
          )}
          {categories.length > 1 && (
            <FilterRow
              label="Categoria"
              options={categories}
              active={activeCategory}
              onChange={onCategoryChange}
            />
          )}
        </div>
      )}

      {/* ═══ RIGA 3: contatore + reset ═══ */}
      <div className="flex items-center justify-between gap-4 text-sm">
        <p className="text-ink-600 font-light">
          <span className="tabular-nums font-serif text-ink-900">{resultCount}</span>{" "}
          {resultCount === 1 ? "risultato" : "risultati"}
        </p>
        {anyFilterActive && (
          <button
            type="button"
            onClick={() => {
              onBrandChange(null);
              onCategoryChange(null);
              onSearchChange("");
            }}
            className="text-[11px] uppercase tracking-[0.28em] text-ink-500 hover:text-gold-700 transition-colors"
          >
            Reset filtri
          </button>
        )}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════

function FilterRow({
  label,
  options,
  active,
  onChange,
}: {
  label: string;
  options: string[];
  active: string | null;
  onChange: (v: string | null) => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-[10px] uppercase tracking-[0.28em] text-gold-700 shrink-0 mr-1">
        {label}
      </span>
      <FilterChip active={active === null} onClick={() => onChange(null)}>
        Tutti
      </FilterChip>
      {options.map((opt) => (
        <FilterChip
          key={opt}
          active={active === opt}
          onClick={() => onChange(opt)}
        >
          {opt}
        </FilterChip>
      ))}
    </div>
  );
}

function FilterChip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      whileHover={{ y: -1 }}
      whileTap={{ scale: 0.96 }}
      transition={{ type: "spring", stiffness: 400, damping: 24 }}
      className={[
        "relative px-3 py-1.5 text-[11px] uppercase tracking-[0.22em] rounded-full transition-colors cursor-pointer",
        active
          ? "bg-gold-50 text-ink-900 border border-gold-400"
          : "bg-transparent text-ink-500 hover:text-ink-900 border border-ink-100 hover:border-ink-200",
      ].join(" ")}
    >
      {children}
    </motion.button>
  );
}

function ViewButton({
  active,
  onClick,
  label,
  children,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      aria-pressed={active}
      className={[
        "w-8 h-8 flex items-center justify-center rounded-md transition-colors cursor-pointer",
        active
          ? "bg-ivory-50 text-ink-900 shadow-sm"
          : "text-ink-500 hover:text-ink-800",
      ].join(" ")}
    >
      {children}
    </button>
  );
}
