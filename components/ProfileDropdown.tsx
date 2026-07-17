"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/contexts/AuthContext";
import { getProblem } from "@/lib/care-system";

/**
 * ProfileDropdown — trigger circolare in NavBar + dropdown al hover.
 * Voci coerenti col brand: Preferiti, Ordini, Tracciamento, Consulenza,
 * Miglioriamo insieme (FAQ+tutorial), Il mio account.
 *
 * Il simbolo del trigger è una "F" Bodoni italic — sigillo editoriale
 * che diventerà l'iniziale utente quando avremo l'auth.
 */

const MENU_SECTIONS: { title?: string; items: MenuItem[] }[] = [
  {
    items: [
      { label: "Il mio account", href: "/profilo", Icon: UserIcon },
      { label: "Preferiti", href: "/profilo/preferiti", Icon: HeartIcon, badge: "3" },
    ],
  },
  {
    title: "Ordini",
    items: [
      { label: "I miei ordini", href: "/profilo/ordini", Icon: BoxIcon },
      { label: "Tracciamento", href: "/profilo/tracciamento", Icon: RouteIcon },
    ],
  },
  {
    title: "Cura personale",
    items: [
      { label: "Prenota consulenza", href: "/profilo/consulenza", Icon: CalendarIcon },
      { label: "Miglioriamo insieme", href: "/profilo/percorso", Icon: SparkleIcon, hint: "FAQ · tutorial" },
    ],
  },
];

type MenuItem = {
  label: string;
  href: string;
  Icon: (p: { className?: string }) => JSX.Element;
  badge?: string;
  hint?: string;
};

interface ProfileDropdownProps {
  userInitial?: string; // opzionale, per quando avremo auth
  isAuthenticated?: boolean; // per il mockup: false = mostra CTA Accedi/Iscriviti
}

export function ProfileDropdown({ userInitial, isAuthenticated = false }: ProfileDropdownProps) {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const closeTimer = useRef<number | null>(null);
  const problemLabel = user ? getProblem(user.problem).name : null;

  const cancelClose = () => {
    if (closeTimer.current) {
      window.clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
  };
  const scheduleClose = (delay = 200) => {
    cancelClose();
    closeTimer.current = window.setTimeout(() => setOpen(false), delay);
  };

  return (
    <div
      className="relative"
      onMouseEnter={() => {
        cancelClose();
        setOpen(true);
      }}
      onMouseLeave={() => scheduleClose()}
    >
      {/* Trigger — omino thin-line SENZA cerchio.
          Al hover: ali grandi in stile stroke escono simmetricamente da dietro. */}
      <Link
        href="/profilo"
        aria-label="Il tuo profilo"
        aria-expanded={open}
        className="group relative flex items-center justify-center h-10 w-10 text-gold-700 hover:text-gold-800 transition-colors duration-300"
      >
        {/* ALI FENICE — piume calligrafiche che si DISEGNANO al hover.
            Tecnica: pathLength={1} normalizza ogni path → dasharray 1,
            dashoffset 1→0 con delay a cascata = tratto di penna oro che
            si estende dall'interno verso la punta. Pure CSS, zero JS/frame.
            Gap centrale x∈[38,62] libero per l'omino. */}
        <svg
          aria-hidden="true"
          width="84"
          height="40"
          viewBox="0 0 100 46"
          fill="none"
          stroke="currentColor"
          strokeLinecap="round"
          className="wings pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 transition-transform duration-500 ease-cinematic group-hover:-translate-y-[60%]"
        >
          <style>{`
            .wings path {
              stroke-dasharray: 1;
              stroke-dashoffset: 1;
              opacity: 0;
              transition:
                opacity .25s ease,
                stroke-dashoffset .001s linear .3s;
            }
            .group:hover .wings path {
              stroke-dashoffset: 0;
              opacity: 1;
              transition:
                stroke-dashoffset .55s cubic-bezier(.22,1,.36,1),
                opacity .18s ease-out;
            }
            /* cascata: dalla piuma alta alla più corta */
            .group:hover .wings path:nth-of-type(1),
            .group:hover .wings path:nth-of-type(6)  { transition-delay: 0s; }
            .group:hover .wings path:nth-of-type(2),
            .group:hover .wings path:nth-of-type(7)  { transition-delay: .07s; }
            .group:hover .wings path:nth-of-type(3),
            .group:hover .wings path:nth-of-type(8)  { transition-delay: .14s; }
            .group:hover .wings path:nth-of-type(4),
            .group:hover .wings path:nth-of-type(9)  { transition-delay: .21s; }
            .group:hover .wings path:nth-of-type(5),
            .group:hover .wings path:nth-of-type(10) { transition-delay: .28s; }
          `}</style>

          {/* ALA DESTRA — 5 piume dallo shoulder (62) verso fuori.
              La prima è la remigante lunga con S-curve elegante. */}
          <path pathLength={1} strokeWidth="1.6" d="M 62 18 C 72 7, 86 5, 97 12 C 92 13.5, 89 15, 87 17" />
          <path pathLength={1} strokeWidth="1.5" d="M 62 22.5 C 72 15, 84 14.5, 93 20.5 C 88.5 21.5, 86 23, 84.2 25" />
          <path pathLength={1} strokeWidth="1.4" d="M 62 27 C 71 22, 81 22.5, 88 28.5 C 84 29.3, 81.5 30.5, 80 32.5" />
          <path pathLength={1} strokeWidth="1.3" d="M 62 31.5 C 70 28.5, 77 29.5, 82 35 C 78.7 35.4, 76.5 36.4, 75 38" />
          <path pathLength={1} strokeWidth="1.2" d="M 62 35.5 C 68 34, 72 35.5, 75 40" />

          {/* ALA SINISTRA — mirror perfetto (x' = 100 − x) */}
          <path pathLength={1} strokeWidth="1.6" d="M 38 18 C 28 7, 14 5, 3 12 C 8 13.5, 11 15, 13 17" />
          <path pathLength={1} strokeWidth="1.5" d="M 38 22.5 C 28 15, 16 14.5, 7 20.5 C 11.5 21.5, 14 23, 15.8 25" />
          <path pathLength={1} strokeWidth="1.4" d="M 38 27 C 29 22, 19 22.5, 12 28.5 C 16 29.3, 18.5 30.5, 20 32.5" />
          <path pathLength={1} strokeWidth="1.3" d="M 38 31.5 C 30 28.5, 23 29.5, 18 35 C 21.3 35.4, 23.5 36.4, 25 38" />
          <path pathLength={1} strokeWidth="1.2" d="M 38 35.5 C 32 34, 28 35.5, 25 40" />
        </svg>

        {/* OMINO / iniziale — sempre in primo piano.
            SVG "profile #1341" da svgrepo.com, riscalato in viewBox 0 0 20 20. */}
        <span className="relative z-10 flex items-center justify-center">
          {userInitial ? (
            <span className="font-serif italic text-xl leading-none">{userInitial}</span>
          ) : (
            <svg
              width="18"
              height="18"
              viewBox="0 0 20 20"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <g fill="currentColor" fillRule="evenodd">
                <g transform="translate(-180 -2159)">
                  <g transform="translate(56 160)">
                    <path d="M134,2008.99998 C131.783496,2008.99998 129.980955,2007.20598 129.980955,2004.99998 C129.980955,2002.79398 131.783496,2000.99998 134,2000.99998 C136.216504,2000.99998 138.019045,2002.79398 138.019045,2004.99998 C138.019045,2007.20598 136.216504,2008.99998 134,2008.99998 M137.775893,2009.67298 C139.370449,2008.39598 140.299854,2006.33098 139.958235,2004.06998 C139.561354,2001.44698 137.368965,1999.34798 134.722423,1999.04198 C131.070116,1998.61898 127.971432,2001.44898 127.971432,2004.99998 C127.971432,2006.88998 128.851603,2008.57398 130.224107,2009.67298 C126.852128,2010.93398 124.390463,2013.89498 124.004634,2017.89098 C123.948368,2018.48198 124.411563,2018.99998 125.008391,2018.99998 C125.519814,2018.99998 125.955881,2018.61598 126.001095,2018.10898 C126.404004,2013.64598 129.837274,2010.99998 134,2010.99998 C138.162726,2010.99998 141.595996,2013.64598 141.998905,2018.10898 C142.044119,2018.61598 142.480186,2018.99998 142.991609,2018.99998 C143.588437,2018.99998 144.051632,2018.48198 143.995366,2017.89098 C143.609537,2013.89498 141.147872,2010.93398 137.775893,2009.67298" />
                  </g>
                </g>
              </g>
            </svg>
          )}
        </span>
      </Link>

      {/* Dropdown pannello */}
      <AnimatePresence>
        {open && (
          <motion.div
            role="menu"
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.98 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="absolute right-0 top-full mt-3 w-72 bg-ivory-50 border border-gold-200/60 shadow-[0_20px_50px_-15px_rgba(30,26,20,0.25)] p-2 z-50 rounded-2xl"
          >
            {/* Puntino di raccordo col trigger */}
            <span
              aria-hidden="true"
              className="absolute -top-1.5 right-4 h-3 w-3 rotate-45 bg-ivory-50 border-l border-t border-gold-200/60"
            />

            {/* ─── VISITATORE NON LOGGATO ─── */}
            {!isAuthenticated ? (
              <div className="p-2">
                <div className="px-3 pt-3 pb-4 border-b border-ink-100 mb-2">
                  <p className="text-[9px] uppercase tracking-[0.32em] text-gold-700 mb-1">
                    Il tuo rituale
                  </p>
                  <p className="font-serif italic text-base leading-snug text-ink-800">
                    Un accesso, un percorso,<br />la tua consapevolezza.
                  </p>
                </div>

                <Link
                  href="/iscriviti"
                  className="group flex items-center justify-between gap-3 px-3 py-3 mb-2 bg-ink-800 text-ivory-50 hover:bg-ink-900 transition-colors rounded-lg"
                >
                  <span className="text-sm font-serif">Inizia il tuo rituale</span>
                  <svg width="12" height="10" viewBox="0 0 14 10" fill="none" className="group-hover:translate-x-1 transition-transform" aria-hidden="true">
                    <path d="M1 5h12M8 1l5 4-5 4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </Link>

                <Link
                  href="/accedi"
                  className="group flex items-center justify-between gap-3 px-3 py-3 border border-ink-200 hover:border-ink-800 text-ink-800 transition-colors rounded-lg"
                >
                  <span className="text-sm font-serif">Ho già un account · Accedi</span>
                  <svg width="12" height="10" viewBox="0 0 14 10" fill="none" className="group-hover:translate-x-1 transition-transform" aria-hidden="true">
                    <path d="M1 5h12M8 1l5 4-5 4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </Link>

                <p className="mt-3 px-3 pb-2 text-[10px] uppercase tracking-[0.24em] text-ink-400 text-center">
                  100 pt = 1 € · Nessun limite
                </p>
              </div>
            ) : (
              <>
                {/* ─── UTENTE LOGGATO ─── */}
                <div className="px-3 pt-3 pb-4 border-b border-ink-100 mb-1">
                  <p className="text-[9px] uppercase tracking-[0.32em] text-gold-700 mb-0.5">
                    Bentornat{user?.gender === "M" ? "o" : "a"}
                  </p>
                  <p className="font-serif text-lg leading-tight text-ink-900">
                    {user?.name ?? "Utente"}
                  </p>
                  {problemLabel && (
                    <p className="text-xs text-ink-500 font-light mt-0.5">
                      {problemLabel} · {user?.daysWithUs ?? 0} giorni
                    </p>
                  )}
                </div>

            {MENU_SECTIONS.map((section, idx) => (
              <div key={idx} className={idx > 0 ? "mt-1 pt-1 border-t border-ink-100" : ""}>
                {section.title && (
                  <p className="px-3 pt-2 pb-1 text-[9px] uppercase tracking-[0.28em] text-ink-400">
                    {section.title}
                  </p>
                )}
                {section.items.map((item) => (
                  <Link
                    key={item.label}
                    href={item.href}
                    role="menuitem"
                    className="group flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-ivory-100 transition-colors"
                  >
                    <item.Icon className="w-4 h-4 text-gold-700 group-hover:text-gold-800 transition-colors shrink-0" />
                    <span className="flex-1 min-w-0">
                      <span className="block text-sm text-ink-800 group-hover:text-ink-900 leading-tight">
                        {item.label}
                      </span>
                      {item.hint && (
                        <span className="block text-[10px] uppercase tracking-[0.22em] text-ink-400 mt-0.5">
                          {item.hint}
                        </span>
                      )}
                    </span>
                    {item.badge && (
                      <span className="text-[10px] font-serif text-gold-700 tabular-nums shrink-0">
                        {item.badge}
                      </span>
                    )}
                  </Link>
                ))}
              </div>
            ))}

            {/* Footer — logout funzionante */}
            <div className="mt-1 pt-1 border-t border-ink-100">
              <button
                type="button"
                onClick={() => {
                  logout();
                  setOpen(false);
                }}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-ivory-100 transition-colors text-left"
              >
                <SignOutIcon className="w-4 h-4 text-ink-500 shrink-0" />
                <span className="text-sm text-ink-500 leading-tight">
                  Esci dal tuo rituale
                </span>
              </button>
            </div>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ═══ Icone editoriali — thin stroke, coerenti col resto del sito ══════════
// Nessuna dipendenza esterna, disegnate a mano per rispettare lo stile.

function UserIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className}>
      <circle cx="10" cy="7" r="3" stroke="currentColor" strokeWidth="1.1" />
      <path
        d="M3.5 17 C 4 13, 6.5 12, 10 12 C 13.5 12, 16 13, 16.5 17"
        stroke="currentColor"
        strokeWidth="1.1"
        strokeLinecap="round"
      />
    </svg>
  );
}

function HeartIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className}>
      <path
        d="M10 16 C 10 16, 3 12, 3 7.5 C 3 5, 5 3.5, 7 4 C 8.5 4.3, 10 6, 10 6 C 10 6, 11.5 4.3, 13 4 C 15 3.5, 17 5, 17 7.5 C 17 12, 10 16, 10 16 Z"
        stroke="currentColor"
        strokeWidth="1.1"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function BoxIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className}>
      <path
        d="M3 6.5 L 10 3 L 17 6.5 L 17 14 L 10 17.5 L 3 14 Z"
        stroke="currentColor"
        strokeWidth="1.1"
        strokeLinejoin="round"
      />
      <path d="M3 6.5 L 10 10 L 17 6.5" stroke="currentColor" strokeWidth="1.1" strokeLinejoin="round" />
      <path d="M10 10 L 10 17.5" stroke="currentColor" strokeWidth="1.1" />
    </svg>
  );
}

function RouteIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className}>
      <circle cx="5" cy="5" r="1.6" stroke="currentColor" strokeWidth="1.1" />
      <circle cx="15" cy="15" r="1.6" stroke="currentColor" strokeWidth="1.1" />
      <path
        d="M5 7 C 5 11, 8 10, 10 10 C 12 10, 15 11, 15 13"
        stroke="currentColor"
        strokeWidth="1.1"
        strokeLinecap="round"
        strokeDasharray="1.5 2"
      />
    </svg>
  );
}

function CalendarIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className}>
      <rect x="3" y="4.5" width="14" height="12.5" stroke="currentColor" strokeWidth="1.1" />
      <path d="M3 8 L 17 8" stroke="currentColor" strokeWidth="1.1" />
      <path d="M6.5 3 L 6.5 6" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" />
      <path d="M13.5 3 L 13.5 6" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" />
      <circle cx="10" cy="12" r="1" fill="currentColor" />
    </svg>
  );
}

function SparkleIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className}>
      <path
        d="M10 3 L 11 8.5 L 16.5 10 L 11 11.5 L 10 17 L 9 11.5 L 3.5 10 L 9 8.5 Z"
        stroke="currentColor"
        strokeWidth="1"
        strokeLinejoin="round"
      />
      <path d="M15 4 L 15.5 6 L 17.5 6.5 L 15.5 7 L 15 9 L 14.5 7 L 12.5 6.5 L 14.5 6 Z" fill="currentColor" opacity="0.6" />
    </svg>
  );
}

function SignOutIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className}>
      <path
        d="M8 3 L 3.5 3 L 3.5 17 L 8 17"
        stroke="currentColor"
        strokeWidth="1.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M8 10 L 17 10 M 13 6 L 17 10 L 13 14" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
