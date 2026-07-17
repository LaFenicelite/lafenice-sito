"use client";

import { ReactNode } from "react";
import { SmoothScrollProvider } from "./SmoothScrollProvider";
import { GoldCursor } from "./GoldCursor";
import { ScrollProgressBar } from "./ScrollProgressBar";
import { CookieBanner } from "./CookieBanner";
import { GlobalParticles } from "./GlobalParticles";
import { OnboardingGuard } from "./OnboardingGuard";
import { AuthProvider } from "@/contexts/AuthContext";

/**
 * AppShell — wrappa OGNI route con gli elementi globali del sito.
 * Montato in app/layout.tsx così funziona su /, /professionisti, /journal, /prodotti/*.
 * AuthProvider al livello più esterno così useAuth() è disponibile ovunque.
 */
export function AppShell({ children }: { children: ReactNode }) {
  return (
    <AuthProvider>
      <SmoothScrollProvider>
        <GoldCursor />
        <GlobalParticles />
        <ScrollProgressBar />
        <OnboardingGuard />
        {children}
        <CookieBanner />
      </SmoothScrollProvider>
    </AuthProvider>
  );
}
