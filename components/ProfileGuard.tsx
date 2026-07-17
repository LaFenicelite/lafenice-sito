"use client";

import Link from "next/link";
import { ReactNode } from "react";
import { NavBar } from "./NavBar";
import { ProfileSidebar } from "./ProfileSidebar";
import { useAuth } from "@/contexts/AuthContext";

/**
 * ProfileGuard — wrapper condiviso per tutte le pagine /profilo/*.
 *
 * Fornisce: NavBar in cima, back link, sidebar sinistra, main content a
 * destra. Gestisce loading + non-loggato con stati coerenti (nessun redirect
 * automatico → evita cicli).
 */

interface Props {
  children: ReactNode;
  /** Header opzionale personalizzato (es. Bentornata + nome). Se assente si usa
   *  il title semplice passato via prop. */
  title?: string;
  eyebrow?: string;
}

export function ProfileGuard({ children, title, eyebrow }: Props) {
  const { user, isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <>
        <NavBar />
        <main className="min-h-screen bg-ivory-50 pt-24 flex items-center justify-center">
          <p className="text-[10px] uppercase tracking-[0.32em] text-ink-500">
            Un momento…
          </p>
        </main>
      </>
    );
  }

  if (!isAuthenticated || !user) {
    return (
      <>
        <NavBar />
        <main className="min-h-screen bg-ivory-50 pt-24 flex items-center justify-center px-6">
          <div className="max-w-md text-center">
            <p className="text-[10px] uppercase tracking-[0.32em] text-gold-700 mb-3">
              Area riservata
            </p>
            <h1 className="editorial-title text-3xl md:text-4xl mb-4">
              Devi accedere per continuare.
            </h1>
            <p className="text-ink-600 font-light mb-8 leading-relaxed">
              Per gestire il tuo profilo e i preferiti serve un account attivo.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link
                href="/accedi"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-ink-800 hover:bg-ink-900 text-ivory-50 rounded-lg transition-colors text-sm font-serif"
              >
                Accedi
              </Link>
              <Link
                href="/iscriviti"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 border border-ink-300 hover:border-ink-800 text-ink-800 rounded-lg transition-colors text-sm font-serif"
              >
                Registrati
              </Link>
            </div>
          </div>
        </main>
      </>
    );
  }

  return (
    <>
      <NavBar />
      <main className="min-h-screen bg-ivory-50 pt-24 pb-24">
        <div className="w-full px-4 md:px-6 lg:px-8">
          {/* Back link */}
          <Link
            href="/"
            className="group inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.28em] text-ink-500 hover:text-gold-700 transition-colors mb-8 md:mb-10"
          >
            <svg
              width="14"
              height="10"
              viewBox="0 0 14 10"
              fill="none"
              aria-hidden="true"
              className="group-hover:-translate-x-1 transition-transform duration-300"
            >
              <path
                d="M13 5 H 1 M 5 1 L 1 5 L 5 9"
                stroke="currentColor"
                strokeWidth="1.1"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span>Torna al sito</span>
          </Link>

          <div className="flex flex-col md:flex-row md:gap-8 lg:gap-10">
            {/* Sidebar */}
            <div className="md:w-56 lg:w-60 md:shrink-0">
              <ProfileSidebar />
            </div>

            {/* Main content */}
            <div className="flex-1 min-w-0">
              {/* Header opzionale sezione */}
              {(title || eyebrow) && (
                <header className="mb-10 md:mb-12">
                  {eyebrow && (
                    <p className="text-[10px] uppercase tracking-[0.32em] text-gold-700 mb-2">
                      {eyebrow}
                    </p>
                  )}
                  {title && (
                    <h1 className="editorial-title text-3xl md:text-5xl leading-[0.95]">
                      {title}
                    </h1>
                  )}
                </header>
              )}
              {children}
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
