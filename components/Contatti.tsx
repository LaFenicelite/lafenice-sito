"use client";

import { useState } from "react";
import { RegioniMap } from "./RegioniMap";
import { GoldButton } from "./ui/gold-button";
import { SplitChars } from "./SplitChars";
import { CeremonyMarker } from "./CeremonyMarker";

/**
 * Contatti — form minimal + mappa regioni servite.
 * Submit handler: PLACEHOLDER (al momento solo conferma client-side).
 * In produzione collegare a:
 *   - API route Next.js + servizio email (Resend, SendGrid)
 *   - oppure form provider (Formspree, Web3Forms)
 */

const TYPES = [
  "Salone professionale",
  "Spa o hotel",
  "Cliente finale",
  "Stampa o collaborazioni",
] as const;

export function Contatti() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    type: TYPES[0] as (typeof TYPES)[number],
    message: "",
  });
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      setError("Tutti i campi sono obbligatori.");
      return;
    }
    // PLACEHOLDER: invio reale (POST /api/contact con Resend/SendGrid)
    setSent(true);
  }

  return (
    <section id="contatti" className="relative py-32 md:py-44 bg-ivory-100">
      <div className="container-editorial">
        <CeremonyMarker className="mb-4" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-20 items-start">
          <div className="lg:col-span-7">
            <div className="flex items-center gap-4 mb-6">
              <div className="rule-gold-h" />
              <span className="editorial-eyebrow">Contatti</span>
            </div>
            <h2 className="editorial-title text-4xl md:text-5xl mb-6 leading-tight">
              <SplitChars text="Iniziamo" />
              <br />
              <em className="text-gold-500 font-serif italic">
                <SplitChars text="una conversazione." delay={0.3} />
              </em>
            </h2>
            <p className="text-ink-600 font-light max-w-lg mb-10 leading-relaxed">
              Saloni, spa, hotel, clienti finali: scrivici. Rispondiamo
              personalmente entro 24 ore lavorative, senza moduli automatici.
            </p>

            {!sent ? (
              <form onSubmit={onSubmit} className="space-y-7">
                <Field label="Nome">
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full bg-transparent border-b border-ink-200 focus:border-gold-400 outline-none py-3 text-lg font-serif text-ink-900 placeholder:text-ink-300 transition-colors"
                    placeholder="Es. Sofia Bianchi"
                    required
                  />
                </Field>

                <Field label="Email">
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full bg-transparent border-b border-ink-200 focus:border-gold-400 outline-none py-3 text-lg font-serif text-ink-900 placeholder:text-ink-300 transition-colors"
                    placeholder="sofia@studio.it"
                    required
                  />
                </Field>

                <Field label="In che veste ci scrivi?">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-2">
                    {TYPES.map((t) => (
                      <button
                        type="button"
                        key={t}
                        onClick={() => setForm({ ...form, type: t })}
                        className={[
                          "px-4 py-3 text-sm font-light border transition-all duration-400 ease-cinematic text-left cursor-pointer",
                          form.type === t
                            ? "border-gold-400 bg-gold-50 text-ink-900"
                            : "border-ink-100 bg-ivory-50 text-ink-700 hover:border-gold-300",
                        ].join(" ")}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </Field>

                <Field label="Il tuo messaggio">
                  <textarea
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    rows={5}
                    className="w-full bg-transparent border-b border-ink-200 focus:border-gold-400 outline-none py-3 text-base font-light text-ink-900 placeholder:text-ink-300 transition-colors resize-none"
                    placeholder="Raccontaci la tua realtà, i tuoi obiettivi, da dove parti…"
                    required
                  />
                </Field>

                {error && (
                  <p className="text-sm text-red-700 font-light">{error}</p>
                )}

                <div className="pt-2">
                  <GoldButton type="submit" variant="solid" size="lg">
                    Invia il messaggio
                  </GoldButton>
                </div>

                <p className="text-xs text-ink-500 font-light pt-2">
                  Inviando il messaggio acconsenti al trattamento dei dati per
                  ricevere risposta. PLACEHOLDER: collegare a privacy policy
                  reale.
                </p>
              </form>
            ) : (
              <div className="bg-ivory-50 border border-gold-300 p-8 text-center">
                <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-gold-400">
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                    <path
                      d="M4 10l4 4 8-8"
                      stroke="#b48b3e"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
                <p className="editorial-eyebrow text-gold-600 mb-2">
                  Messaggio ricevuto
                </p>
                <h3 className="font-serif text-2xl text-ink-900 mb-3">
                  Grazie {form.name.split(" ")[0]}.
                </h3>
                <p className="text-ink-700 font-light">
                  Ti risponderemo personalmente entro 24 ore lavorative.
                </p>
              </div>
            )}
          </div>

          {/* Mappa regioni */}
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-28">
              <div className="flex items-center gap-4 mb-6">
                <div className="rule-gold-h" />
                <span className="editorial-eyebrow">Dove operiamo</span>
              </div>
              <h3 className="editorial-title text-2xl md:text-3xl mb-8">
                Centro-sud Italia.
                <br />
                Cinque regioni, una valigia.
              </h3>
              <RegioniMap />

              <div className="mt-10 space-y-3 text-sm text-ink-600 font-light">
                <ContactLine
                  label="Email"
                  value="info@lafenice.example"
                  hint="PLACEHOLDER"
                />
                <ContactLine
                  label="Telefono"
                  value="+39 000 000 0000"
                  hint="PLACEHOLDER"
                />
                <ContactLine
                  label="Instagram"
                  value="@lafenice"
                  hint="PLACEHOLDER"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="editorial-eyebrow text-ink-500 block mb-1">
        {label}
      </label>
      {children}
    </div>
  );
}

function ContactLine({
  label,
  value,
  hint,
}: {
  label: string;
  value: string;
  hint?: string;
}) {
  return (
    <div className="flex items-baseline gap-3">
      <span className="editorial-eyebrow text-ink-500 min-w-[80px]">
        {label}
      </span>
      <span className="font-serif text-ink-900">{value}</span>
      {hint && (
        <span className="text-[9px] uppercase tracking-editorial text-gold-500/70">
          {hint}
        </span>
      )}
    </div>
  );
}
