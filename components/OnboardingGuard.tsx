"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";

/**
 * OnboardingGuard — client-side redirect verso /onboarding.
 *
 * Quando un utente arriva con `gender === "X"` (sentinel usato per Google
 * OAuth su nuovo profilo o account incompleti), viene reindirizzato a
 * `/onboarding` per scegliere Maestro/Maestra + problematica.
 *
 * Rispetta un'allowlist di path in cui NON reindirizza (per evitare loop):
 *   /onboarding, /accedi, /iscriviti, /auth/*
 *
 * Aggiunto a AppShell.tsx così copre TUTTE le route del sito.
 * Il route handler /auth/callback fa già il redirect server-side, questo
 * guard è la rete di sicurezza client per casi in cui il profilo è stato
 * salvato con gender=X ma l'utente non è passato via callback.
 */

const ALLOW_LIST = [
  "/onboarding",
  "/accedi",
  "/iscriviti",
  "/auth",
];

export function OnboardingGuard() {
  const { user, isLoading } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (isLoading) return;
    if (!user) return;
    if (user.gender !== "X") return;

    const isInAllowList = ALLOW_LIST.some((p) => pathname?.startsWith(p));
    if (isInAllowList) return;

    // Redirect a onboarding preservando la pagina corrente in `next`
    const next = pathname && pathname !== "/" ? pathname : "/";
    router.push(`/onboarding?next=${encodeURIComponent(next)}`);
  }, [user, isLoading, pathname, router]);

  return null;
}
