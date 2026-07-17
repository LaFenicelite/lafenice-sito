/**
 * Modulo centralizzato per la gestione preferiti.
 *
 * API pubblica:
 *  - loadFavoriteSlugs()      → string[] dei preferiti correnti (sync, mock/localStorage)
 *  - isFavorite(slug)         → boolean
 *  - toggleFavorite(slug, on) → aggiunge/rimuove (async: Supabase se disponibile)
 *  - useFavorite(slug)        → hook React con state reattivo per singolo prodotto
 *
 * Persistenza:
 *  - Con Supabase configurato → tabella `favorites (user_id, product_slug, added_at)`
 *  - Senza Supabase → localStorage chiave `lafenice:favorites` (array di slug)
 *
 * Broadcast: emettiamo un CustomEvent "lafenice:favorites-changed" così componenti
 * disaccoppiati (es. la pagina /profilo/preferiti aperta in un'altra tab) possono
 * risincronizzarsi senza polling.
 */

import { useEffect, useState } from "react";
import { getSupabaseBrowser } from "@/lib/supabase/client";

const STORAGE_KEY = "lafenice:favorites";
const EVENT_NAME = "lafenice:favorites-changed";

// ─── STORAGE HELPERS ────────────────────────────────────────────────────

function readLocal(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((s) => typeof s === "string") : [];
  } catch {
    return [];
  }
}

function writeLocal(slugs: string[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(slugs));
  } catch {
    // storage full — fallisce silenzioso
  }
}

function emitChange(): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(EVENT_NAME));
}

// ─── API SYNC (localStorage fallback) ───────────────────────────────────

export function loadFavoriteSlugs(): string[] {
  return readLocal();
}

export function isFavorite(slug: string): boolean {
  return readLocal().includes(slug);
}

// ─── API ASYNC (Supabase + fallback) ────────────────────────────────────

/**
 * Aggiunge o rimuove un prodotto dai preferiti.
 * @param slug - identificatore del prodotto
 * @param active - true = aggiungi ai preferiti, false = rimuovi
 */
export async function toggleFavorite(slug: string, active: boolean): Promise<void> {
  // 1) Update locale IMMEDIATO — così la UI reagisce senza attendere la rete
  const current = readLocal();
  const next = active
    ? current.includes(slug)
      ? current
      : [slug, ...current]
    : current.filter((s) => s !== slug);
  writeLocal(next);
  emitChange();

  // 2) Persist Supabase se disponibile
  const supabase = getSupabaseBrowser();
  if (!supabase) return;

  try {
    const { data: authData } = await supabase.auth.getUser();
    if (!authData.user) return; // utente non loggato → solo localStorage

    if (active) {
      // upsert: se esiste già, ignora
      await supabase
        .from("favorites")
        .upsert(
          { user_id: authData.user.id, product_slug: slug },
          { onConflict: "user_id,product_slug", ignoreDuplicates: true },
        );
    } else {
      await supabase
        .from("favorites")
        .delete()
        .eq("user_id", authData.user.id)
        .eq("product_slug", slug);
    }
  } catch (err) {
    // Non blocchiamo la UX: il localStorage ha già registrato il cambio
    console.warn("[favorites] Supabase sync failed:", err);
  }
}

/**
 * Carica i preferiti dall'origine autoritativa (Supabase se loggato,
 * altrimenti localStorage) e sincronizza il localStorage.
 * Utile alla prima apertura di /profilo/preferiti.
 */
export async function syncFavoritesFromRemote(): Promise<string[]> {
  const supabase = getSupabaseBrowser();
  if (!supabase) return readLocal();

  try {
    const { data: authData } = await supabase.auth.getUser();
    if (!authData.user) return readLocal();

    const { data } = await supabase
      .from("favorites")
      .select("product_slug")
      .eq("user_id", authData.user.id)
      .order("added_at", { ascending: false });

    if (!data) return readLocal();

    const slugs = data.map((r) => r.product_slug as string);
    writeLocal(slugs);
    emitChange();
    return slugs;
  } catch (err) {
    console.warn("[favorites] remote sync failed:", err);
    return readLocal();
  }
}

// ─── REACT HOOK ─────────────────────────────────────────────────────────

/**
 * useFavorite — stato reattivo per un singolo prodotto.
 * Ritorna [isFav, toggle] dove toggle() flippa lo stato e persiste.
 * Ascolta l'evento globale così più cuoricini dello stesso slug (uno in
 * card, uno in modal) restano in sync.
 */
export function useFavorite(slug: string): [boolean, () => void] {
  const [active, setActive] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    return isFavorite(slug);
  });

  useEffect(() => {
    // Al mount + ad ogni cambio globale, rilegge lo stato per lo slug
    const sync = () => setActive(isFavorite(slug));
    sync(); // in caso lo storage sia cambiato tra render iniziale e mount
    window.addEventListener(EVENT_NAME, sync);
    return () => window.removeEventListener(EVENT_NAME, sync);
  }, [slug]);

  function toggle() {
    const next = !active;
    setActive(next);
    void toggleFavorite(slug, next);
  }

  return [active, toggle];
}

export const FAVORITES_EVENT = EVENT_NAME;
export const FAVORITES_STORAGE_KEY = STORAGE_KEY;
