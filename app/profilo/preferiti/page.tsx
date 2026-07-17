"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { ProfileGuard } from "@/components/ProfileGuard";
import {
  FavoritesToolbar,
  type SortMode,
  type ViewMode,
} from "@/components/FavoritesToolbar";
import { FavoriteCollectionTabs } from "@/components/FavoriteCollectionTabs";
import { PRODUCTS, type Product } from "@/lib/products";
import { useAuth } from "@/contexts/AuthContext";
import {
  loadCollections,
  createCollection,
  deleteCollection,
  toggleInCollection,
  type FavoriteCollection,
} from "@/lib/favorites-collections";
import {
  loadFavoriteSlugs,
  syncFavoritesFromRemote,
  toggleFavorite,
  FAVORITES_EVENT,
} from "@/lib/favorites";

/**
 * /profilo/preferiti — pagina Preferiti potenziata.
 *
 * Feature aggiunte rispetto alla V1:
 *  - Collezioni tematiche ("Da regalare", "Rituale sera"…) con tab
 *  - Toolbar con filtri brand/categoria, ordinamento, view grid/list, search
 *  - Bulk actions: selezione multipla con checkbox al hover
 *  - Vista lista (compatta) oltre alla griglia
 */

export default function PreferitiPage() {
  return (
    <ProfileGuard eyebrow="Il tuo rituale" title="Preferiti">
      <PreferitiContent />
    </ProfileGuard>
  );
}

function PreferitiContent() {
  const { user } = useAuth();

  const [favorites, setFavorites] = useState<string[]>([]);
  const [collections, setCollections] = useState<FavoriteCollection[]>([]);
  const [activeCollectionId, setActiveCollectionId] = useState<string>("all");
  const [loading, setLoading] = useState(true);

  // Toolbar state
  const [activeBrand, setActiveBrand] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [sort, setSort] = useState<SortMode>("recent");
  const [view, setView] = useState<ViewMode>("grid");
  const [search, setSearch] = useState("");

  // Bulk selection
  const [selected, setSelected] = useState<Set<string>>(new Set());

  // === Load preferiti + collezioni con sync remote + listener eventi ===
  useEffect(() => {
    if (!user) return;
    let cancelled = false;

    (async () => {
      setLoading(true);
      const slugs = await syncFavoritesFromRemote();
      if (!cancelled) {
        setFavorites(slugs);
        setCollections(loadCollections());
        setLoading(false);
      }
    })();

    // Sync in tempo reale: se un altro componente toggla, aggiorniamo
    const refresh = () => setFavorites(loadFavoriteSlugs());
    window.addEventListener(FAVORITES_EVENT, refresh);
    return () => {
      cancelled = true;
      window.removeEventListener(FAVORITES_EVENT, refresh);
    };
  }, [user]);

  // === Handlers ===
  async function removeFavorite(slug: string) {
    // Delega al modulo centralizzato (aggiorna storage + emette evento
    // che via listener reimposta favorites)
    await toggleFavorite(slug, false);

    // Rimuovi anche da tutte le collezioni
    const updatedCollections = collections.map((c) => ({
      ...c,
      productSlugs: c.productSlugs.filter((s) => s !== slug),
    }));
    setCollections(updatedCollections);
    try {
      localStorage.setItem(
        "lafenice:favorite-collections",
        JSON.stringify(updatedCollections),
      );
    } catch {}
  }

  function handleCreateCollection(name: string) {
    const seed = selected.size > 0 ? Array.from(selected) : undefined;
    const next = createCollection(name, seed);
    setCollections((prev) => [...prev, next]);
    setActiveCollectionId(next.id);
    setSelected(new Set());
  }

  function handleDeleteCollection(id: string) {
    deleteCollection(id);
    setCollections(loadCollections());
    if (activeCollectionId === id) setActiveCollectionId("all");
  }

  function handleToggleInCollection(collectionId: string, slug: string) {
    toggleInCollection(collectionId, slug);
    setCollections(loadCollections());
  }

  function toggleSelected(slug: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(slug)) next.delete(slug);
      else next.add(slug);
      return next;
    });
  }

  function bulkRemove() {
    selected.forEach((slug) => removeFavorite(slug));
    setSelected(new Set());
  }

  function bulkAddToCollection(collectionId: string) {
    selected.forEach((slug) => toggleInCollection(collectionId, slug));
    setCollections(loadCollections());
    setSelected(new Set());
  }

  // === Compute liste ===
  // Base: slugs della collezione attiva (o tutti i preferiti)
  const activeSlugs =
    activeCollectionId === "all"
      ? favorites
      : collections.find((c) => c.id === activeCollectionId)?.productSlugs ?? [];

  // Prodotti resolvati
  const allProducts = activeSlugs
    .map((slug) => PRODUCTS.find((p) => p.slug === slug))
    .filter((p): p is Product => Boolean(p));

  // Opzioni disponibili per i filtri
  const brands = Array.from(new Set(allProducts.map((p) => p.brand)));
  const categories = Array.from(new Set(allProducts.map((p) => p.category)));

  // Filtered + sorted
  const filteredProducts = useMemo(() => {
    let filtered = allProducts;
    if (activeBrand) filtered = filtered.filter((p) => p.brand === activeBrand);
    if (activeCategory)
      filtered = filtered.filter((p) => p.category === activeCategory);
    if (search.trim()) {
      const q = search.toLowerCase();
      filtered = filtered.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.line.toLowerCase().includes(q)
      );
    }
    // Sort
    const sorted = [...filtered];
    if (sort === "alpha") sorted.sort((a, b) => a.name.localeCompare(b.name));
    else if (sort === "brand")
      sorted.sort((a, b) => a.brand.localeCompare(b.brand));
    // "recent" = ordine originale (già è per data desc dalla query)
    return sorted;
  }, [allProducts, activeBrand, activeCategory, search, sort]);

  if (loading) {
    return (
      <p className="text-[10px] uppercase tracking-[0.32em] text-ink-500 py-12 text-center">
        Recupero i tuoi preferiti…
      </p>
    );
  }

  // Empty state globale (nessun preferito ovunque)
  if (favorites.length === 0 && collections.length === 0) {
    return <EmptyState />;
  }

  return (
    <div className="pb-24 relative">
      {/* Tab collezioni */}
      <FavoriteCollectionTabs
        collections={collections}
        activeId={activeCollectionId}
        totalCount={favorites.length}
        onChange={setActiveCollectionId}
        onCreate={handleCreateCollection}
        onDelete={handleDeleteCollection}
      />

      {/* Toolbar filtri/sort/view/search */}
      <FavoritesToolbar
        brands={brands}
        categories={categories}
        activeBrand={activeBrand}
        activeCategory={activeCategory}
        sort={sort}
        view={view}
        search={search}
        onBrandChange={setActiveBrand}
        onCategoryChange={setActiveCategory}
        onSortChange={setSort}
        onViewChange={setView}
        onSearchChange={setSearch}
        resultCount={filteredProducts.length}
      />

      {/* Vista griglia o lista */}
      {filteredProducts.length === 0 ? (
        <CollectionEmpty
          isFiltered={
            !!activeBrand || !!activeCategory || search.trim().length > 0
          }
        />
      ) : view === "grid" ? (
        <GridView
          products={filteredProducts}
          selected={selected}
          onToggleSelect={toggleSelected}
          onRemove={removeFavorite}
        />
      ) : (
        <ListView
          products={filteredProducts}
          selected={selected}
          onToggleSelect={toggleSelected}
          onRemove={removeFavorite}
        />
      )}

      {/* Bulk action bar (floating) */}
      <AnimatePresence>
        {selected.size > 0 && (
          <motion.div
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-2rem)] max-w-lg"
          >
            <div className="flex items-center gap-3 px-4 py-3 rounded-2xl bg-ink-900 text-ivory-50 shadow-2xl">
              <span className="text-sm font-serif flex-1">
                {selected.size} selezionat{selected.size === 1 ? "o" : "i"}
              </span>
              {collections.length > 0 && (
                <div className="relative group">
                  <button
                    type="button"
                    className="px-3 py-1.5 border border-ivory-100/30 hover:border-ivory-100/60 rounded-lg text-xs font-serif transition-colors"
                  >
                    Sposta in ▾
                  </button>
                  <div className="absolute bottom-full right-0 mb-2 hidden group-hover:block bg-ink-900 border border-ivory-100/20 rounded-lg overflow-hidden min-w-[160px]">
                    {collections.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => bulkAddToCollection(c.id)}
                        className="w-full text-left px-3 py-2 text-xs font-serif hover:bg-ivory-100/10 transition-colors"
                      >
                        {c.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              <button
                type="button"
                onClick={bulkRemove}
                className="px-3 py-1.5 bg-red-700 hover:bg-red-800 rounded-lg text-xs font-serif transition-colors"
              >
                Rimuovi
              </button>
              <button
                type="button"
                onClick={() => setSelected(new Set())}
                className="text-ivory-100/60 hover:text-ivory-50 text-xs px-2"
                aria-label="Annulla selezione"
              >
                ×
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════
// VIEW: griglia
// ═══════════════════════════════════════════════════════════════════════

function GridView({
  products,
  selected,
  onToggleSelect,
  onRemove,
}: {
  products: Product[];
  selected: Set<string>;
  onToggleSelect: (slug: string) => void;
  onRemove: (slug: string) => void;
}) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      <AnimatePresence mode="popLayout">
        {products.map((product) => (
          <motion.div
            key={product.slug}
            layout
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.25 } }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          >
            <FavoriteCard
              product={product}
              selected={selected.has(product.slug)}
              onToggleSelect={() => onToggleSelect(product.slug)}
              onRemove={() => onRemove(product.slug)}
            />
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════
// VIEW: lista compatta
// ═══════════════════════════════════════════════════════════════════════

function ListView({
  products,
  selected,
  onToggleSelect,
  onRemove,
}: {
  products: Product[];
  selected: Set<string>;
  onToggleSelect: (slug: string) => void;
  onRemove: (slug: string) => void;
}) {
  return (
    <ul className="border-y border-ink-100">
      <AnimatePresence>
        {products.map((product) => {
          const heroPhoto = product.photos?.[0];
          const isSelected = selected.has(product.slug);
          return (
            <motion.li
              key={product.slug}
              layout
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -8, transition: { duration: 0.2 } }}
              transition={{ duration: 0.3 }}
              className="group flex items-center gap-4 py-4 border-b border-ink-100 last:border-b-0 hover:bg-ivory-100 transition-colors"
            >
              {/* Select */}
              <button
                type="button"
                onClick={() => onToggleSelect(product.slug)}
                aria-label={isSelected ? "Deseleziona" : "Seleziona"}
                aria-pressed={isSelected}
                className={[
                  "shrink-0 w-5 h-5 rounded border transition-all flex items-center justify-center",
                  isSelected
                    ? "bg-gold-700 border-gold-700 text-ivory-50"
                    : "border-ink-300 opacity-0 group-hover:opacity-100 hover:border-gold-500",
                ].join(" ")}
              >
                {isSelected && (
                  <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                    <path
                      d="M1.5 5 L 4 7.5 L 8.5 2.5"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                )}
              </button>

              {/* Thumb */}
              <div className="w-14 h-14 shrink-0 rounded-lg bg-ivory-50 overflow-hidden relative">
                {heroPhoto ? (
                  <Image
                    src={heroPhoto}
                    alt=""
                    fill
                    sizes="56px"
                    className="object-contain p-1"
                  />
                ) : null}
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <p className="text-[10px] uppercase tracking-[0.28em] text-gold-700 mb-0.5">
                  {product.brand}
                </p>
                <p className="font-serif text-base text-ink-900 leading-tight truncate">
                  {product.name}
                </p>
                <p className="text-[11px] uppercase tracking-[0.22em] text-ink-500 mt-0.5">
                  {product.category} · {product.format}
                </p>
              </div>

              {/* Actions */}
              <Link
                href="/#prodotti"
                className="text-[10px] uppercase tracking-[0.28em] text-ink-600 hover:text-gold-700 transition-colors hidden md:inline-flex"
              >
                Vedi →
              </Link>
              <button
                type="button"
                onClick={() => onRemove(product.slug)}
                aria-label="Rimuovi dai preferiti"
                className="shrink-0 flex items-center justify-center w-8 h-8 rounded-full text-red-500 hover:bg-red-50 transition-colors"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                  <path
                    d="M12 20 C 12 20, 3 14.5, 3 8.5 C 3 5.5, 5.5 3.5, 8 4 C 10 4.5, 12 6.5, 12 6.5 C 12 6.5, 14 4.5, 16 4 C 18.5 3.5, 21 5.5, 21 8.5 C 21 14.5, 12 20, 12 20 Z"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
            </motion.li>
          );
        })}
      </AnimatePresence>
    </ul>
  );
}

// ═══════════════════════════════════════════════════════════════════════
// CARD (griglia)
// ═══════════════════════════════════════════════════════════════════════

function FavoriteCard({
  product,
  selected,
  onToggleSelect,
  onRemove,
}: {
  product: Product;
  selected: boolean;
  onToggleSelect: () => void;
  onRemove: () => void;
}) {
  const heroPhoto = product.photos?.[0];

  return (
    <article
      className={[
        "group relative bg-ivory-100 border rounded-2xl overflow-hidden transition-all duration-300 ease-cinematic hover:shadow-gold-soft hover:-translate-y-1",
        selected ? "border-gold-500 ring-2 ring-gold-300" : "border-ink-100 hover:border-gold-400",
      ].join(" ")}
    >
      {/* Select checkbox (top-left) */}
      <button
        type="button"
        onClick={onToggleSelect}
        aria-label={selected ? "Deseleziona" : "Seleziona"}
        aria-pressed={selected}
        className={[
          "absolute top-3 left-3 z-20 w-6 h-6 rounded-md border transition-all flex items-center justify-center backdrop-blur-sm",
          selected
            ? "bg-gold-700 border-gold-700 text-ivory-50 opacity-100"
            : "bg-ivory-50/85 border-ink-200 opacity-0 group-hover:opacity-100 hover:border-gold-500",
        ].join(" ")}
      >
        {selected && (
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
            <path
              d="M2 6 L 5 9 L 10 3"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        )}
      </button>

      {/* Foto */}
      <Link
        href="/#prodotti"
        aria-label={`Vedi ${product.name}`}
        className="block relative aspect-[5/6] bg-ivory-50 overflow-hidden"
      >
        {heroPhoto ? (
          <Image
            src={heroPhoto}
            alt={product.name}
            fill
            sizes="(min-width: 1024px) 300px, (min-width: 640px) 45vw, 100vw"
            className="object-cover transition-transform duration-500 ease-cinematic group-hover:scale-105"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-[10px] uppercase tracking-[0.28em] text-ink-400">
              Foto in arrivo
            </span>
          </div>
        )}

        {/* Chip categoria */}
        <span className="absolute top-3 right-3 z-10 px-2.5 py-1 text-[9px] uppercase tracking-[0.28em] bg-ivory-50/85 backdrop-blur-sm text-ink-700 border border-ink-100/60 rounded-sm">
          {product.category}
        </span>
      </Link>

      {/* Corpo card */}
      <div className="p-5 md:p-6">
        <div className="flex items-center gap-3 mb-3">
          <span
            aria-hidden="true"
            className="inline-block h-[1px] w-6 bg-gold-500"
          />
          <p className="text-[10px] uppercase tracking-[0.32em] text-gold-700">
            {product.brand}
          </p>
        </div>

        <h3 className="font-serif text-xl leading-tight text-ink-900 mb-2">
          {product.name}
        </h3>

        <p className="text-[11px] uppercase tracking-[0.22em] text-ink-500 font-light mb-5">
          {product.line} · {product.format}
        </p>

        <div className="flex items-center gap-3 pt-3 border-t border-ink-100/60">
          <Link
            href="/#prodotti"
            className="flex-1 text-[10px] uppercase tracking-[0.32em] text-ink-600 hover:text-gold-700 transition-colors inline-flex items-center gap-2"
          >
            <span>Vedi il prodotto</span>
            <span
              aria-hidden="true"
              className="inline-block transition-transform group-hover:translate-x-1"
            >
              →
            </span>
          </Link>

          <button
            type="button"
            onClick={onRemove}
            aria-label="Rimuovi dai preferiti"
            className="shrink-0 flex items-center justify-center w-9 h-9 rounded-full border border-ink-100 hover:border-red-300 hover:bg-red-50/40 transition-colors group/heart"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="currentColor"
              className="text-red-500 group-hover/heart:text-red-700 transition-colors"
              aria-hidden="true"
            >
              <path
                d="M12 20 C 12 20, 3 14.5, 3 8.5 C 3 5.5, 5.5 3.5, 8 4 C 10 4.5, 12 6.5, 12 6.5 C 12 6.5, 14 4.5, 16 4 C 18.5 3.5, 21 5.5, 21 8.5 C 21 14.5, 12 20, 12 20 Z"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </div>
      </div>
    </article>
  );
}

// ═══════════════════════════════════════════════════════════════════════
// EMPTY STATES
// ═══════════════════════════════════════════════════════════════════════

function EmptyState() {
  return (
    <div className="pb-16">
      <div className="relative overflow-hidden rounded-2xl border border-ink-100 bg-ivory-100 p-10 md:p-16 text-center">
        <div
          aria-hidden="true"
          className="absolute -top-32 -right-32 w-80 h-80 rounded-full pointer-events-none"
          style={{
            background:
              "radial-gradient(circle, rgba(226,201,132,0.25) 0%, transparent 65%)",
            filter: "blur(40px)",
          }}
        />

        <div className="relative max-w-xl mx-auto">
          <div className="mb-8 flex justify-center">
            <div className="relative">
              <svg
                width="72"
                height="72"
                viewBox="0 0 24 24"
                fill="none"
                className="text-gold-400"
                aria-hidden="true"
              >
                <path
                  d="M12 20 C 12 20, 3 14.5, 3 8.5 C 3 5.5, 5.5 3.5, 8 4 C 10 4.5, 12 6.5, 12 6.5 C 12 6.5, 14 4.5, 16 4 C 18.5 3.5, 21 5.5, 21 8.5 C 21 14.5, 12 20, 12 20 Z"
                  stroke="currentColor"
                  strokeWidth="1"
                  strokeLinejoin="round"
                />
              </svg>
              <span
                aria-hidden="true"
                className="absolute -top-2 -right-3 text-gold-500 text-xl leading-none"
              >
                ✦
              </span>
            </div>
          </div>

          <p className="text-[10px] uppercase tracking-[0.32em] text-gold-700 mb-3">
            Ancora vuoto
          </p>
          <h2 className="editorial-title text-3xl md:text-4xl mb-4">
            Il tuo taccuino aspetta
            <br />
            <em className="font-light text-gold-600">i primi segni.</em>
          </h2>
          <p className="text-ink-600 font-light max-w-md mx-auto mb-10 leading-relaxed">
            Salva qui i prodotti che ti incuriosiscono col cuoricino nelle
            schede. Ritroverai tutto in un posto solo, pronto per il tuo
            prossimo rituale.
          </p>

          <Link
            href="/#prodotti"
            className="inline-flex items-center gap-2.5 px-6 py-3 bg-ink-800 hover:bg-ink-900 text-ivory-50 rounded-lg transition-colors text-sm font-serif group"
          >
            <span>Esplora i prodotti</span>
            <svg
              width="12"
              height="10"
              viewBox="0 0 14 10"
              fill="none"
              className="group-hover:translate-x-1 transition-transform"
            >
              <path
                d="M1 5h12M8 1l5 4-5 4"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </Link>
        </div>
      </div>
    </div>
  );
}

function CollectionEmpty({ isFiltered }: { isFiltered: boolean }) {
  return (
    <div className="py-16 text-center">
      <p className="text-[10px] uppercase tracking-[0.32em] text-gold-700 mb-2">
        {isFiltered ? "Nessun risultato" : "Raccolta vuota"}
      </p>
      <p className="font-serif italic text-lg text-ink-700 max-w-md mx-auto">
        {isFiltered
          ? "Prova a modificare i filtri per vedere più prodotti."
          : "Aggiungi qui i prodotti selezionandoli e usando « Sposta in »."}
      </p>
    </div>
  );
}
