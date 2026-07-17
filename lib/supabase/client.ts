"use client";

import { createBrowserClient } from "@supabase/ssr";

/**
 * Supabase browser client — usato nei componenti React client-side.
 * Se le env var non ci sono ancora, il client viene istanziato con string vuote
 * ma tutte le call falliranno silenziosamente → AuthContext cadrà nel mock.
 */
export function getSupabaseBrowser() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anon) {
    return null;
  }
  return createBrowserClient(url, anon);
}
