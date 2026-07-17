/**
 * Flag in sessionStorage — one-shot per sessione.
 *
 *   intro-seen-* : controlla se l'intro completa del video hero è già stata
 *                   vista nella sessione. Bumpiamo la versione del flag quando
 *                   cambiamo il file video, così tutti rivedono la nuova intro.
 *
 *   splash-seen-*: controlla se lo splash logo iniziale è già stato visto.
 *                   Bumpiamo la versione quando il video logo cambia.
 */

const KEY_INTRO_SEEN = "lafenice:intro-seen-fenice-hero";
const KEY_SPLASH_SEEN = "lafenice:splash-seen-v1";

export function hasSeenIntro(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return sessionStorage.getItem(KEY_INTRO_SEEN) === "1";
  } catch {
    return false;
  }
}

export function markIntroSeen(): void {
  if (typeof window === "undefined") return;
  try {
    sessionStorage.setItem(KEY_INTRO_SEEN, "1");
  } catch {
    /* ok */
  }
}

export function resetIntroFlag(): void {
  if (typeof window === "undefined") return;
  try {
    sessionStorage.removeItem(KEY_INTRO_SEEN);
  } catch {
    /* ok */
  }
}

export function hasSeenSplash(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return sessionStorage.getItem(KEY_SPLASH_SEEN) === "1";
  } catch {
    return false;
  }
}

export function markSplashSeen(): void {
  if (typeof window === "undefined") return;
  try {
    sessionStorage.setItem(KEY_SPLASH_SEEN, "1");
  } catch {
    /* ok */
  }
}
