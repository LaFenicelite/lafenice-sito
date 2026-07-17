"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { NavBar } from "@/components/NavBar";
import { CareIndex } from "@/components/CareIndex";
import { CareStats } from "@/components/CareStats";
import { CareActionsList } from "@/components/CareActionsList";
import { ProfileSidebar } from "@/components/ProfileSidebar";
import { useAuth } from "@/contexts/AuthContext";
import {
  getProblem,
  PROBLEM_ACTIONS,
  GENERAL_ACTIONS,
  getCurrentLevel,
  getNextLevel,
  levelName,
} from "@/lib/care-system";

/**
 * /profilo — mockup visivo.
 * Layout: sidebar sinistra (voci = quelle del ProfileDropdown) + main content.
 * Tipografia ridotta rispetto alla prima iterazione.
 */

export default function ProfiloPage() {
  const { user, isAuthenticated, isLoading } = useAuth();

  // Loading stato: mostro spinner solo mentre isLoading è true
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

  // Non loggato — mostro messaggio con link, NO redirect automatico
  // (evita loop col middleware quando le sessioni divergono per qualche istante)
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
              Il tuo profilo ti aspetta.
            </h1>
            <p className="text-ink-600 font-light mb-8 leading-relaxed">
              Per accedere al tuo Indice di Cura, alle azioni consigliate e allo storico ordini, entra col tuo account.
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

  const problem = getProblem(user.problem);
  const specificActions = PROBLEM_ACTIONS[user.problem];
  const universalActions = GENERAL_ACTIONS.slice(0, 4);
  const level = getCurrentLevel(user.currentPoints);
  const nextLevel = getNextLevel(user.currentPoints);
  const discount = (user.cumulatedPoints / 100).toFixed(2).replace(".", ",");
  const isInactive = user.lastActivityDays >= 7;

  return (
    <>
      <NavBar />
      <main className="min-h-screen bg-ivory-50 pt-24 pb-24">
      <div className="w-full px-4 md:px-6 lg:px-8">
        {/* ═══ BACK BUTTON ═══ */}
        <Link
          href="/"
          className="group inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.28em] text-ink-500 hover:text-gold-700 transition-colors mb-8 md:mb-10"
        >
          <svg width="14" height="10" viewBox="0 0 14 10" fill="none" aria-hidden="true" className="group-hover:-translate-x-1 transition-transform duration-300">
            <path d="M13 5 H 1 M 5 1 L 1 5 L 5 9" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span>Torna al sito</span>
        </Link>

        <div className="flex flex-col md:flex-row md:gap-8 lg:gap-10">
          {/* ═══ SIDEBAR ═══ */}
          <div className="md:w-56 lg:w-60 md:shrink-0">
            <ProfileSidebar />
          </div>

          {/* ═══ MAIN ═══ */}
          <div className="flex-1 min-w-0">
            {/* Hero — Bentornato/a */}
            <section className="mb-10 md:mb-12">
              <div className="flex items-center gap-4 md:gap-5">
                <Avatar name={user.name} tint={problem.tint} tintDeep={problem.tintDeep} />
                <div className="flex-1 min-w-0">
                  <p className="text-[10px] uppercase tracking-[0.32em] text-gold-700 mb-1.5">
                    Bentornat{user.gender === "M" ? "o" : "a"}
                  </p>
                  <h1 className="font-serif text-2xl md:text-4xl leading-[0.95] text-ink-900">
                    {user.name}
                  </h1>
                  <p className="mt-2 text-sm text-ink-600 font-light">
                    <em className="font-serif" style={{ color: problem.tintDeep }}>
                      {problem.name}
                    </em>
                    <span className="text-ink-400 mx-2">·</span>
                    con noi da {user.daysWithUs} giorni
                  </p>
                </div>
              </div>
            </section>

            {/* CARE INDEX */}
            <motion.section
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              className="mb-10 md:mb-12 p-6 md:p-8 bg-ivory-100 border border-ink-100 rounded-2xl relative overflow-hidden"
            >
              <div
                aria-hidden="true"
                className="absolute -top-20 -right-20 w-64 h-64 rounded-full pointer-events-none"
                style={{
                  background: `radial-gradient(circle, ${problem.tint}22 0%, transparent 70%)`,
                  filter: "blur(30px)",
                }}
              />
              <CareIndex
                points={user.currentPoints}
                gender={user.gender}
                tint={problem.tint}
                tintDeep={problem.tintDeep}
              />
            </motion.section>

            {/* COUNTERS */}
            <section className="mb-10 md:mb-12">
              <CareStats
                days={user.daysWithUs}
                products={user.productsInRitual}
                actions={user.actionsCompleted}
              />
            </section>

            {/* REWARD */}
            <motion.section
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.15 }}
              className="mb-10 md:mb-14 grid grid-cols-1 md:grid-cols-12 gap-6 items-end border-b border-ink-100 pb-10 md:pb-12"
            >
              <div className="md:col-span-7">
                <p className="text-[10px] uppercase tracking-[0.32em] text-gold-700 mb-2">
                  Sconto accumulato
                </p>
                <p className="font-serif leading-none text-ink-900">
                  <span className="text-4xl md:text-5xl tabular-nums">{discount}</span>
                  <span className="text-xl md:text-2xl text-gold-500 ml-2">€</span>
                </p>
                <p className="mt-3 text-sm text-ink-600 font-light max-w-md leading-relaxed">
                  Dai tuoi {user.cumulatedPoints} punti totali · 100 pt = 1 €
                  <span className="block mt-0.5 text-xs text-ink-400">
                    Spendibili senza scadenza sul prossimo ordine.
                  </span>
                </p>
              </div>
              <div className="md:col-span-5 md:text-right">
                <button
                  type="button"
                  className="inline-flex items-center gap-2.5 px-6 py-3 border border-ink-800 bg-ink-800 text-ivory-50 hover:bg-ink-900 hover:border-ink-900 transition-colors group text-sm rounded-lg"
                >
                  <span className="font-serif">Spendi al prossimo ordine</span>
                  <svg width="12" height="12" viewBox="0 0 14 14" fill="none" className="group-hover:translate-x-1 transition-transform">
                    <path d="M1 7h12M8 2l5 5-5 5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
              </div>
            </motion.section>

            {/* DECADIMENTO */}
            {isInactive && (
              <motion.section
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="mb-10 md:mb-14 p-5 md:p-7 border relative overflow-hidden rounded-xl"
                style={{
                  borderColor: `${problem.tintDeep}55`,
                  background: `${problem.tint}10`,
                }}
              >
                <p className="text-[10px] uppercase tracking-[0.32em] mb-2" style={{ color: problem.tintDeep }}>
                  Ti stiamo aspettando
                </p>
                <p className="font-serif italic text-base md:text-lg leading-relaxed text-ink-800 max-w-2xl">
                  Sono passati {user.lastActivityDays} giorni dall&apos;ultimo gesto.
                  Nessuna colpa: <em className="not-italic" style={{ color: problem.tintDeep }}>la Fenice rinasce sempre.</em>
                </p>
                <p className="mt-2 text-sm text-ink-600 font-light max-w-2xl">
                  Dopo 30 giorni di inattività l&apos;Indice scende di 1 punto a settimana. Un promemoria dolce.
                </p>
              </motion.section>
            )}

            {/* AZIONI */}
            <motion.section
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.25 }}
            >
              <CareActionsList
                actions={specificActions}
                universalActions={universalActions}
                tint={problem.tint}
                tintDeep={problem.tintDeep}
              />
            </motion.section>

            {/* Footer stato */}
            <section className="mt-14 pt-6 border-t border-ink-100 text-[10px] uppercase tracking-[0.28em] text-ink-500">
              Livello raggiunto ·{" "}
              <span style={{ color: problem.tintDeep }}>{levelName(level, user.gender)}</span>
              {nextLevel && (
                <>
                  {" "}→ <span className="text-ink-400">{levelName(nextLevel, user.gender)}</span>
                </>
              )}
            </section>
          </div>
        </div>
      </div>
      </main>
    </>
  );
}

function Avatar({ name, tint, tintDeep }: { name: string; tint: string; tintDeep: string }) {
  const initial = name.charAt(0).toUpperCase();
  return (
    <div className="relative shrink-0">
      <div
        className="w-16 h-16 md:w-20 md:h-20 rounded-full flex items-center justify-center relative overflow-hidden"
        style={{
          background: `linear-gradient(135deg, ${tint} 0%, ${tintDeep} 100%)`,
          boxShadow: `0 6px 24px -6px ${tintDeep}55`,
        }}
      >
        <span className="font-serif text-2xl md:text-3xl text-ivory-50 leading-none">
          {initial}
        </span>
      </div>
      <div
        aria-hidden="true"
        className="absolute inset-0 rounded-full pointer-events-none"
        style={{
          border: "1px solid rgba(180,139,62,0.35)",
          margin: -3,
        }}
      />
    </div>
  );
}
