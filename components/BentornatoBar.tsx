"use client";

import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/contexts/AuthContext";
import { getProblem, getCurrentLevel, levelName, PROBLEM_ACTIONS } from "@/lib/care-system";

/**
 * BentornatoBar — barra saluto per utenti loggati sulla home.
 *
 * Appare solo se autenticato. Mostra: saluto personale, livello attuale, e
 * un'azione consigliata "per oggi" con link diretto al profilo.
 * Design compatto, editorial — sotto la NavBar, sopra l'hero.
 *
 * Se non loggato: nulla renderizzato (return null). Non "impone" il login.
 */
export function BentornatoBar() {
  const { user, isAuthenticated } = useAuth();
  if (!isAuthenticated || !user) return null;

  const problem = getProblem(user.problem);
  const level = getCurrentLevel(user.currentPoints);
  const nome = levelName(level, user.gender);
  const azioniProblematica = PROBLEM_ACTIONS[user.problem];
  const azioneOggi = azioniProblematica[user.actionsCompleted % azioniProblematica.length];

  const salutoBase = user.gender === "M" ? "Bentornato" : "Bentornata";
  const primoNome = user.name.split(" ")[0];

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -8 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1], delay: 0.3 }}
        className="relative z-30 mt-20 md:mt-24 mx-3 md:mx-8"
      >
        <div
          className="max-w-6xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-4 md:gap-6 px-5 md:px-7 py-4 md:py-5 rounded-2xl backdrop-blur-md"
          style={{
            background: `linear-gradient(135deg, ${problem.tint}18 0%, ${problem.tintDeep}08 100%)`,
            border: `1px solid ${problem.tint}55`,
            boxShadow: `0 8px 32px -8px ${problem.tintDeep}22`,
          }}
        >
          {/* Sinistra: saluto */}
          <div className="flex items-center gap-4">
            {/* Piccolo avatar iniziale */}
            <div
              className="shrink-0 w-11 h-11 rounded-full flex items-center justify-center relative overflow-hidden"
              style={{
                background: `linear-gradient(135deg, ${problem.tint} 0%, ${problem.tintDeep} 100%)`,
              }}
            >
              <span className="font-serif text-lg text-ivory-50 leading-none">
                {primoNome.charAt(0).toUpperCase()}
              </span>
            </div>
            <div>
              <p
                className="text-[10px] uppercase tracking-[0.28em] mb-0.5"
                style={{ color: problem.tintDeep }}
              >
                {salutoBase}, {nome}
              </p>
              <p className="font-serif text-lg text-ink-900 leading-tight">
                {primoNome}
                <span className="text-ink-500 mx-2">·</span>
                <span className="font-light italic text-ink-700">
                  il tuo rituale ti aspetta
                </span>
              </p>
            </div>
          </div>

          {/* Centro: azione consigliata (nascosta su mobile) */}
          <div className="hidden lg:block flex-1 max-w-md text-center border-l border-r border-ink-100 px-6">
            <p
              className="text-[10px] uppercase tracking-[0.28em] mb-1"
              style={{ color: problem.tintDeep }}
            >
              Gesto consigliato oggi
            </p>
            <p className="text-sm font-serif italic text-ink-800 leading-tight">
              {azioneOggi.label}{" "}
              <span className="text-gold-700 tabular-nums font-sans not-italic">
                +{azioneOggi.points} pt
              </span>
            </p>
          </div>

          {/* Destra: shortcut al profilo */}
          <Link
            href="/profilo"
            className="group inline-flex items-center gap-2.5 px-5 py-2.5 bg-ink-800 hover:bg-ink-900 text-ivory-50 rounded-lg transition-colors text-sm shrink-0"
          >
            <span className="font-serif">Vai al tuo profilo</span>
            <svg width="12" height="10" viewBox="0 0 14 10" fill="none" className="group-hover:translate-x-1 transition-transform">
              <path d="M1 5h12M8 1l5 4-5 4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </Link>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
