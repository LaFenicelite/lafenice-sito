"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { AuthShell } from "@/components/AuthShell";
import { AuthInput } from "@/components/AuthInput";
import { CARE_PROBLEMS, type Gender, type ProblemSlug } from "@/lib/care-system";
import { useAuth } from "@/contexts/AuthContext";
import { getSupabaseBrowser } from "@/lib/supabase/client";

/**
 * /onboarding — completamento profilo per nuovi utenti Google.
 *
 * Google OAuth ci dà email + nome, ma NON gender/problematica.
 * Qui l'utente sceglie: nome (pre-compilato modificabile) + genere + problematica.
 * Al submit aggiorna il profilo Supabase e reindirizza a next (di default /).
 *
 * Se qualcuno atterra qui senza essere autenticato → redirect a /accedi.
 */

type Act = 1 | 2;

export default function OnboardingPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get("next") ?? "/";
  const { user, isAuthenticated, isLoading, updateUser } = useAuth();
  const supabase = getSupabaseBrowser();

  const [act, setAct] = useState<Act>(1);
  const [name, setName] = useState("");
  const [gender, setGender] = useState<Gender>("F");
  const [problem, setProblem] = useState<ProblemSlug | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Sync nome quando l'utente è idratato. NO redirect automatico → l'utente
  // vede un messaggio esplicito se non è loggato invece di essere rimbalzato.
  useEffect(() => {
    if (user) setName(user.name);
  }, [user]);

  async function finalize() {
    if (!problem || !user) return;
    setSubmitting(true);
    setError(null);

    if (supabase) {
      const { error: updateError } = await supabase
        .from("profiles")
        .update({
          name: name.trim(),
          gender,
          problem,
        })
        .eq("id", (await supabase.auth.getUser()).data.user?.id ?? "");

      if (updateError) {
        setError(updateError.message);
        setSubmitting(false);
        return;
      }
    }

    // Aggiorna anche lo stato locale così la UI si aggiorna subito
    updateUser({ name: name.trim(), gender, problem });
    setSubmitting(false);
    router.push(next);
  }

  // Stato: hydration in corso
  if (isLoading) {
    return (
      <AuthShell>
        <p className="text-center text-[10px] uppercase tracking-[0.32em] text-ink-500">
          Un momento…
        </p>
      </AuthShell>
    );
  }

  // Hydration finita ma nessun utente → mostro CTA invece di redirect
  // (evita il rimbalzo veloce che confonde l'utente)
  if (!user) {
    return (
      <AuthShell>
        <div className="text-center">
          <p className="text-[10px] uppercase tracking-[0.32em] text-gold-700 mb-3">
            Sessione scaduta
          </p>
          <h1 className="font-serif text-2xl md:text-3xl leading-tight text-ink-900 mb-4">
            Devi accedere per continuare.
          </h1>
          <p className="text-ink-600 font-light mb-8">
            La tua sessione non è più valida. Rientra col tuo account per completare il profilo.
          </p>
          <button
            type="button"
            onClick={() => router.push("/accedi")}
            className="inline-flex items-center gap-2 px-6 py-3 bg-ink-800 hover:bg-ink-900 text-ivory-50 rounded-lg transition-colors text-sm font-serif"
          >
            Accedi
          </button>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell>
      {/* Progress bar 2 atti */}
      <div className="mb-10 flex items-center gap-2">
        {[1, 2].map((n) => (
          <div key={n} className="flex-1 h-[2px] bg-ink-100 relative overflow-hidden">
            <motion.span
              className="absolute inset-y-0 left-0 bg-gold-500"
              initial={{ width: 0 }}
              animate={{ width: act >= n ? "100%" : "0%" }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            />
          </div>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {act === 1 && (
          <motion.div
            key="act1"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          >
            <ActHeader
              eyebrow="Un ultimo passo"
              title={<>Come possiamo <em className="font-light text-gold-600">chiamarti</em>?</>}
              lead="Google ci ha dato la tua email e il nome. Ci serve ancora sapere come preferisci essere trattato/a."
            />

            <div className="flex flex-col gap-8">
              <AuthInput
                id="name"
                type="text"
                label="Il tuo nome"
                placeholder="Elena, Marco…"
                autoComplete="given-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />

              <div>
                <p className="text-[10px] uppercase tracking-[0.28em] text-gold-700 mb-3">
                  Preferisco essere chiamat*
                </p>
                <div className="grid grid-cols-3 gap-2">
                  <GenderChoice active={gender === "F"} onClick={() => setGender("F")}>
                    Maestra
                  </GenderChoice>
                  <GenderChoice active={gender === "M"} onClick={() => setGender("M")}>
                    Maestro
                  </GenderChoice>
                  <GenderChoice active={gender === "X"} onClick={() => setGender("X")}>
                    Custode
                  </GenderChoice>
                </div>
                <p className="mt-3 text-xs text-ink-500 font-light leading-relaxed">
                  I livelli del tuo percorso useranno questa forma: Novizia/Novizio, Adepta/Adepto…
                </p>
              </div>

              <div className="flex items-center gap-3 pt-2">
                <PrimaryButton
                  type="button"
                  disabled={!name.trim() || gender === "X"}
                  onClick={() => setAct(2)}
                >
                  Avanti
                </PrimaryButton>
              </div>
              {gender === "X" && (
                <p className="text-xs text-ink-500 font-light -mt-4">
                  Scegli Maestra o Maestro per continuare — puoi modificare più tardi.
                </p>
              )}
            </div>
          </motion.div>
        )}

        {act === 2 && (
          <motion.div
            key="act2"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -12 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          >
            <ActHeader
              eyebrow="Il tuo primo gesto"
              title={<>Da dove vogliamo <em className="font-light text-gold-600">partire</em>?</>}
              lead="Scegli la tua problematica principale. Potrai cambiarla in ogni momento — il tuo rituale evolve con te."
            />

            <div className="grid grid-cols-2 gap-3 mb-8">
              {CARE_PROBLEMS.map((p) => (
                <ProblemCard
                  key={p.slug}
                  problem={p}
                  active={problem === p.slug}
                  onClick={() => setProblem(p.slug)}
                />
              ))}
            </div>

            <div className="flex items-center gap-3">
              <SecondaryButton type="button" onClick={() => setAct(1)}>
                Indietro
              </SecondaryButton>
              <PrimaryButton
                type="button"
                disabled={!problem || submitting}
                onClick={finalize}
              >
                {submitting ? "Salvo…" : "Inizia il rituale · +15 pt"}
              </PrimaryButton>
            </div>

            {error && (
              <p className="mt-4 text-center text-xs text-red-700 font-light">{error}</p>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </AuthShell>
  );
}

// ─── Sub-componenti (stessi di /iscriviti) ──────────────────────────────

function ActHeader({
  eyebrow,
  title,
  lead,
}: {
  eyebrow: string;
  title: React.ReactNode;
  lead: string;
}) {
  return (
    <div className="mb-8">
      <p className="text-[10px] uppercase tracking-[0.32em] text-gold-700 mb-3">
        {eyebrow}
      </p>
      <h1 className="font-serif text-3xl md:text-4xl leading-[1.05] text-ink-900 mb-3">
        {title}
      </h1>
      <p className="text-ink-600 font-light leading-relaxed">{lead}</p>
    </div>
  );
}

function PrimaryButton({
  children,
  type = "button",
  disabled,
  onClick,
}: {
  children: React.ReactNode;
  type?: "button" | "submit";
  disabled?: boolean;
  onClick?: () => void;
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className="flex-1 group relative overflow-hidden border border-ink-800 bg-ink-800 text-ivory-50 py-3 px-6 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-ink-900 hover:border-ink-900 transition-colors rounded-lg"
    >
      <span className="relative z-10 flex items-center justify-center gap-2 text-sm font-serif">
        {children}
        <svg width="12" height="10" viewBox="0 0 14 10" fill="none" className="group-hover:translate-x-1 transition-transform">
          <path d="M1 5h12M8 1l5 4-5 4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
    </button>
  );
}

function SecondaryButton({
  children,
  onClick,
  type = "button",
}: {
  children: React.ReactNode;
  onClick?: () => void;
  type?: "button" | "submit";
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      className="py-3 px-5 text-sm text-ink-600 hover:text-ink-900 transition-colors font-serif"
    >
      {children}
    </button>
  );
}

function GenderChoice({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={[
        "py-2.5 px-3 text-sm font-serif transition-all duration-300 rounded-lg",
        active
          ? "border border-gold-500 text-ink-900 bg-gold-50"
          : "border border-ink-200 text-ink-600 hover:border-gold-300 hover:text-ink-800",
      ].join(" ")}
    >
      {children}
    </button>
  );
}

function ProblemCard({
  problem,
  active,
  onClick,
}: {
  problem: (typeof CARE_PROBLEMS)[number];
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={[
        "text-left p-4 border transition-all duration-500 ease-cinematic group rounded-xl",
        active ? "" : "border-ink-100 hover:border-ink-200 bg-ivory-50",
      ].join(" ")}
      style={
        active
          ? {
              borderColor: problem.tintDeep,
              background: `${problem.tint}12`,
              boxShadow: `0 0 0 1px ${problem.tint}55, 0 8px 20px -8px ${problem.tintDeep}44`,
            }
          : undefined
      }
    >
      <div className="flex items-center gap-2.5 mb-1.5">
        <span
          className="block w-2 h-2 rounded-full transition-transform group-hover:scale-125"
          style={{
            background: problem.tintDeep,
            boxShadow: active ? `0 0 8px ${problem.tint}` : "none",
          }}
        />
        <p
          className="font-serif text-base leading-tight"
          style={{ color: active ? problem.tintDeep : "#1c1a14" }}
        >
          {problem.name}
        </p>
      </div>
      <p className="text-xs text-ink-500 font-light leading-relaxed pl-4">
        {problem.narrativeName}
      </p>
    </button>
  );
}
