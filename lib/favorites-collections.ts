/**
 * Gestione collezioni preferiti (raccolte tematiche).
 * Mock su localStorage per ora — quando ci sarà Supabase, sostituire con una
 * tabella `favorite_collections` con foreign key a `favorites`.
 *
 * Ogni collezione ha: id univoco, name editoriale, array di product slug.
 */

const COLLECTIONS_KEY = "lafenice:favorite-collections";

export interface FavoriteCollection {
  id: string;
  name: string;
  productSlugs: string[];
  createdAt: string; // ISO
}

/** Genera un id kebab-case univoco a partire dal nome */
function slugify(name: string): string {
  const base = name
    .toLowerCase()
    .trim()
    .replace(/[àáâã]/g, "a")
    .replace(/[èéêë]/g, "e")
    .replace(/[ìíîï]/g, "i")
    .replace(/[òóôõ]/g, "o")
    .replace(/[ùúûü]/g, "u")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return base || `raccolta-${Date.now()}`;
}

export function loadCollections(): FavoriteCollection[] {
  try {
    const raw = localStorage.getItem(COLLECTIONS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed as FavoriteCollection[];
  } catch {
    return [];
  }
}

export function saveCollections(collections: FavoriteCollection[]): void {
  try {
    localStorage.setItem(COLLECTIONS_KEY, JSON.stringify(collections));
  } catch {
    // storage full o non disponibile: fallisce silenzioso
  }
}

export function createCollection(
  name: string,
  seed?: string[]
): FavoriteCollection {
  const collections = loadCollections();
  let id = slugify(name);
  // Se collide con id esistente, appendi timestamp
  if (collections.some((c) => c.id === id)) {
    id = `${id}-${Date.now().toString(36)}`;
  }
  const newCollection: FavoriteCollection = {
    id,
    name: name.trim() || "Nuova raccolta",
    productSlugs: seed ?? [],
    createdAt: new Date().toISOString(),
  };
  saveCollections([...collections, newCollection]);
  return newCollection;
}

export function deleteCollection(id: string): void {
  const collections = loadCollections().filter((c) => c.id !== id);
  saveCollections(collections);
}

export function toggleInCollection(
  collectionId: string,
  productSlug: string
): void {
  const collections = loadCollections();
  const idx = collections.findIndex((c) => c.id === collectionId);
  if (idx === -1) return;
  const c = collections[idx];
  const has = c.productSlugs.includes(productSlug);
  c.productSlugs = has
    ? c.productSlugs.filter((s) => s !== productSlug)
    : [...c.productSlugs, productSlug];
  collections[idx] = c;
  saveCollections(collections);
}
