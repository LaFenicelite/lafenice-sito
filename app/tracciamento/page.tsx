"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { NavBar } from "@/components/NavBar";
import {
  publicTrackOrder,
  orderStatusLabel,
  shipmentStatusLabel,
  type OrderStatus,
  type TrackingEvent,
} from "@/lib/orders";

/**
 * /tracciamento — tracciamento ordine pubblico (senza login).
 *
 * Il cliente inserisce codice ordine (LF-2026-XXXXXX) + email usata.
 * La query passa dalla function SQL `public_track_order` che ritorna
 * SOLO i dati minimi di tracking (mai indirizzo o totali).
 *
 * Usata anche come landing dalle email di conferma spedizione
 * (link ?order=LF-2026-XXXXXX&email=... precompila i campi).
 */

interface TrackingResult {
  orderNumber: string;
  status: OrderStatus;
  shippedAt?: string;
  deliveredAt?: string;
  carrier?: string;
  trackingNumber?: string;
  trackingUrl?: string;
  events: TrackingEvent[];
}

export default function TrackingPage() {
  const [orderNumber, setOrderNumber] = useState("");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<TrackingResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setResult(null);

    if (!orderNumber.trim() || !email.trim()) {
      setError("Compila entrambi i campi per procedere.");
      return;
    }

    setLoading(true);
    try {
      const found = await publicTrackOrder(orderNumber.trim(), email.trim());
      if (!found) {
        setError(
          "Non abbiamo trovato ordini con questi dati. Verifica di aver copiato il codice esatto e usato l'email dell'ordine.",
        );
      } else {
        setResult(found);
      }
    } catch {
      setError("Qualcosa è andato storto. Riprova tra qualche istante.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-ivory-50">
      <NavBar />

      <main className="pt-32 pb-24 px-6 md:px-12">
        <div className="max-w-4xl mx-auto">
          {/* HEADER */}
          <motion.header
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="text-center mb-14 md:mb-20"
          >
            <p className="text-[10px] uppercase tracking-[0.36em] text-gold-700 mb-4">
              Traccia il tuo ordine
            </p>
            <h1 className="editorial-title text-4xl md:text-6xl leading-[0.95] mb-5">
              Dov'è il mio ordine?
            </h1>
            <p className="text-ink-600 font-light text-lg max-w-xl mx-auto leading-relaxed">
              Inserisci il codice del tuo ordine e l'email che hai usato al
              checkout. Non serve accedere.
            </p>
          </motion.header>

          {/* FORM */}
          <motion.form
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.7,
              delay: 0.15,
              ease: [0.22, 1, 0.36, 1],
            }}
            onSubmit={handleSubmit}
            className="max-w-2xl mx-auto p-8 md:p-10 rounded-2xl border border-ink-100 bg-ivory-100 shadow-[0_20px_60px_-30px_rgba(60,45,20,0.15)]"
          >
            <div className="space-y-5">
              <div>
                <label
                  htmlFor="orderNumber"
                  className="block text-[10px] uppercase tracking-[0.32em] text-ink-600 mb-2"
                >
                  Numero ordine
                </label>
                <input
                  id="orderNumber"
                  type="text"
                  value={orderNumber}
                  onChange={(e) => setOrderNumber(e.target.value.toUpperCase())}
                  placeholder="LF-2026-000042"
                  autoComplete="off"
                  spellCheck={false}
                  className="w-full px-4 py-3.5 rounded-xl border border-ink-200 bg-ivory-50 font-mono text-base text-ink-900 placeholder-ink-400 focus:border-gold-500 focus:outline-none focus:ring-2 focus:ring-gold-200 transition"
                />
                <p className="text-xs text-ink-500 mt-1.5 font-light">
                  Lo trovi nella email di conferma dell'ordine.
                </p>
              </div>

              <div>
                <label
                  htmlFor="email"
                  className="block text-[10px] uppercase tracking-[0.32em] text-ink-600 mb-2"
                >
                  Email dell'ordine
                </label>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="tu@email.it"
                  autoComplete="email"
                  className="w-full px-4 py-3.5 rounded-xl border border-ink-200 bg-ivory-50 text-base text-ink-900 placeholder-ink-400 focus:border-gold-500 focus:outline-none focus:ring-2 focus:ring-gold-200 transition"
                />
              </div>
            </div>

            {error && (
              <motion.p
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-5 text-sm text-red-700 bg-red-50 border border-red-100 rounded-lg px-4 py-3"
              >
                {error}
              </motion.p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="mt-7 w-full py-4 rounded-full bg-gold-700 text-ivory-50 font-serif text-lg tracking-wide hover:bg-gold-800 disabled:bg-ink-300 disabled:cursor-not-allowed transition-colors"
            >
              {loading ? "Cerco il tuo ordine…" : "Traccia ordine"}
            </button>

            <p className="mt-5 text-xs text-center text-ink-500 font-light">
              Hai un account?{" "}
              <Link
                href="/accedi"
                className="text-gold-700 hover:text-gold-800 underline underline-offset-2"
              >
                Accedi
              </Link>{" "}
              per vedere tutti i tuoi ordini in un colpo solo.
            </p>
          </motion.form>

          {/* RISULTATO */}
          <AnimatePresence>
            {result && (
              <motion.section
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 12 }}
                transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                className="max-w-2xl mx-auto mt-12 md:mt-16"
              >
                <TrackingResultView result={result} />
              </motion.section>
            )}
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════
// RISULTATO TRACKING
// ═══════════════════════════════════════════════════════════════════════

function TrackingResultView({ result }: { result: TrackingResult }) {
  const events = [...result.events].sort(
    (a, b) => new Date(b.eventAt).getTime() - new Date(a.eventAt).getTime(),
  );

  return (
    <div className="p-8 md:p-10 rounded-2xl border border-ink-100 bg-ivory-100">
      {/* Testa */}
      <header className="mb-8 pb-6 border-b border-ink-100">
        <p className="text-[10px] uppercase tracking-[0.32em] text-gold-700 mb-2">
          Ordine {result.orderNumber}
        </p>
        <h2 className="editorial-title text-3xl md:text-4xl leading-[0.95] mb-4">
          {orderStatusLabel(result.status)}
        </h2>

        {/* Meta */}
        <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
          {result.carrier && (
            <div>
              <p className="text-[10px] uppercase tracking-[0.28em] text-ink-500">
                Corriere
              </p>
              <p className="font-serif text-ink-900">{result.carrier}</p>
            </div>
          )}
          {result.trackingNumber && (
            <div>
              <p className="text-[10px] uppercase tracking-[0.28em] text-ink-500">
                Numero tracking
              </p>
              <p className="font-mono text-ink-800">{result.trackingNumber}</p>
            </div>
          )}
          {result.deliveredAt && (
            <div>
              <p className="text-[10px] uppercase tracking-[0.28em] text-ink-500">
                Consegnato il
              </p>
              <p className="font-serif text-ink-900">
                {new Date(result.deliveredAt).toLocaleDateString("it-IT", {
                  day: "numeric",
                  month: "long",
                })}
              </p>
            </div>
          )}
        </div>

        {result.trackingUrl && (
          <a
            href={result.trackingUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-5 inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.28em] text-gold-700 hover:text-gold-800"
          >
            <span>Apri sul sito del corriere</span>
            <svg width="10" height="10" viewBox="0 0 10 10" fill="none" aria-hidden="true">
              <path
                d="M2 8 L 8 2 M 4 2 L 8 2 L 8 6"
                stroke="currentColor"
                strokeWidth="1"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </a>
        )}
      </header>

      {/* Timeline eventi */}
      {events.length === 0 ? (
        <p className="text-sm text-ink-500 italic">
          Non ci sono ancora eventi di tracking. Appena il corriere prende in
          carico il pacco, la timeline si popolerà.
        </p>
      ) : (
        <ol className="relative border-l-2 border-ink-100 ml-3 space-y-6 pt-2">
          {events.map((event, i) => {
            const isLast = i === 0;
            return (
              <motion.li
                key={i}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{
                  duration: 0.5,
                  delay: i * 0.08,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="pl-6 relative"
              >
                <span
                  aria-hidden="true"
                  className={[
                    "absolute -left-[9px] top-1 w-4 h-4 rounded-full border-2 bg-ivory-50",
                    isLast ? "border-gold-500" : "border-ink-200",
                  ].join(" ")}
                >
                  {isLast && (
                    <span
                      className="absolute inset-0.5 rounded-full bg-gold-500"
                      style={{ boxShadow: "0 0 8px rgba(226,201,132,0.7)" }}
                    />
                  )}
                </span>

                <p
                  className={[
                    "text-[9px] uppercase tracking-[0.28em] mb-1",
                    isLast ? "text-gold-700" : "text-ink-500",
                  ].join(" ")}
                >
                  {formatEventDate(event.eventAt)}
                </p>
                <p className="font-serif text-base leading-tight text-ink-900">
                  {event.description}
                </p>
                {event.location && (
                  <p className="text-xs text-ink-500 font-light mt-1">
                    {event.location}
                  </p>
                )}
              </motion.li>
            );
          })}
        </ol>
      )}
    </div>
  );
}

function formatEventDate(iso: string): string {
  const d = new Date(iso);
  const now = new Date();
  const isToday = d.toDateString() === now.toDateString();
  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);
  const isYesterday = d.toDateString() === yesterday.toDateString();
  const time = d.toLocaleTimeString("it-IT", { hour: "2-digit", minute: "2-digit" });
  if (isToday) return `Oggi · ${time}`;
  if (isYesterday) return `Ieri · ${time}`;
  return `${d.toLocaleDateString("it-IT", { day: "numeric", month: "short" })} · ${time}`;
}
