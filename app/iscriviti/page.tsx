"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { AuthShell } from "@/components/AuthShell";
import { AuthInput } from "@/components/AuthInput";
import { CARE_PROBLEMS, type Gender, type ProblemSlug } from "@/lib/care-system";
import { useAuth } from "@/contexts/AuthContext";

/**
 * /iscriviti — flusso registrazione in 3 atti.
 * Stato locale (nessuna auth reale). Al termine → redirect a /profilo.
 */

type Act = 1 | 2 | 3;

export default function IscrivitiPage() {
  const router = useRouter();
  const { register, loginWithGoogle } = useAuth();
  const [act, setAct] = useState<Act>(1);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [gender, setGender] = useState<Gender>("F");
  const [problem, setProblem] = useState<ProblemSlug | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [gdprAccepted, setGdprAccepted] = useState(false);

  async function finalizeRegistration() {
    if (!problem) return;
    if (!gdprAccepted) {
      setError("Devi accettare Termini e Privacy per continuare");
      return;
    }
    setSubmitting(true);
    setError(null);
    const res = await register({ email, password, name, gender, problem });
    setSubmitting(false);
    if (res.ok) router.push("/");
    else setError(res.error ?? "Errore registrazione");
  }

  async function handleGoogleSignup() {
    setSubmitting(true);
    const res = await loginWithGoogle();
    setSubmitting(false);
    if (res.ok) router.push("/");
  }

  return (
    <AuthShell>
      {/* Progress bar 3 atti */}
      <div className="mb-10 flex items-center gap-2">
        {[1, 2, 3].map((n) => (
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
              eyebrow="Atto I · Ingresso"
              title={<>Inizia il tuo <em className="font-light text-gold-600">rituale</em>.</>}
              lead="Un accesso, un percorso, la tua consapevolezza."
            />

            {/* Google button — al primo click Google auth reale skippa atti 2-3
                perché Google fornisce email+nome. Qui è tutto simulato: bypassa
                gli atti e crea utente demo. */}
            <button
              type="button"
              onClick={handleGoogleSignup}
              disabled={submitting}
              className="w-full flex items-center justify-center gap-3 border border-ink-200 hover:border-ink-800 bg-white text-ink-900 py-3 mb-6 transition-colors group rounded-lg disabled:opacity-50"
            >
              <GoogleIcon />
              <span className="text-sm font-medium">Continua con Google</span>
            </button>

            <div className="flex items-center gap-4 my-6">
              <span className="flex-1 h-px bg-ink-200" />
              <span className="text-[10px] uppercase tracking-[0.28em] text-ink-400">
                oppure con la tua email
              </span>
              <span className="flex-1 h-px bg-ink-200" />
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (email && password) setAct(2);
              }}
              className="flex flex-col gap-6"
            >
              <AuthInput
                id="email"
                type="email"
                label="Email"
                placeholder="la.tua@email.it"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              <AuthInput
                id="password"
                type="password"
                label="Password"
                placeholder="Almeno 8 caratteri"
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                minLength={8}
                required
              />
              <PrimaryButton type="submit">Continua</PrimaryButton>
            </form>

            <p className="mt-8 text-center text-sm text-ink-600 font-light">
              Hai già un rituale?{" "}
              <Link href="/accedi" className="text-gold-700 hover:text-gold-800 font-serif italic">
                Accedi
              </Link>
            </p>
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
              eyebrow="Atto II · Presentazione"
              title={<>Come possiamo <em className="font-light text-gold-600">chiamarti</em>?</>}
              lead="Il tuo nome apre ogni gesto che compi con noi."
            />

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (name.trim()) setAct(3);
              }}
              className="flex flex-col gap-8"
            >
              <AuthInput
                id="name"
                type="text"
                label="Il tuo nome"
                placeholder="Elena, Marco…"
                autoComplete="given-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                autoFocus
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
                <SecondaryButton type="button" onClick={() => setAct(1)}>
                  Indietro
                </SecondaryButton>
                <PrimaryButton type="submit" disabled={!name.trim()}>
                  Avanti
                </PrimaryButton>
              </div>
            </form>
          </motion.div>
        )}

        {act === 3 && (
          <motion.div
            key="act3"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -12 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          >
            <ActHeader
              eyebrow="Atto III · Il primo gesto"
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

            {/* GDPR + consenso obbligatorio */}
            <label className="flex items-start gap-3 mb-5 cursor-pointer text-xs text-ink-700 leading-relaxed">
              <input
                type="checkbox"
                className="mt-0.5 accent-gold-500 w-4 h-4 shrink-0"
                checked={gdprAccepted}
                onChange={(e) => setGdprAccepted(e.target.checked)}
              />
              <span>
                Accetto i{" "}
                <Link href="/termini" className="text-gold-700 hover:text-gold-800 font-serif italic underline underline-offset-2" target="_blank">
                  Termini e Condizioni
                </Link>{" "}
                e la{" "}
                <Link href="/privacy" className="text-gold-700 hover:text-gold-800 font-serif italic underline underline-offset-2" target="_blank">
                  Privacy Policy
                </Link>
                . Consento il trattamento dei miei dati personali per la creazione dell'account.
              </span>
            </label>

            <div className="flex items-center gap-3">
              <SecondaryButton type="button" onClick={() => setAct(2)}>
                Indietro
              </SecondaryButton>
              <PrimaryButton
                type="button"
                disabled={!problem || submitting || !gdprAccepted}
                onClick={finalizeRegistration}
              >
                {submitting ? "Creazione…" : "Inizia il rituale · +15 pt"}
              </PrimaryButton>
            </div>

            {error && (
              <p className="mt-4 text-center text-xs text-red-700 font-light">{error}</p>
            )}
            <p className="mt-6 text-center text-xs text-ink-500 font-light">
              Il primo gesto vale 15 punti al tuo Indice di Cura.
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </AuthShell>
  );
}

// ─── SUB-COMPONENTI ─────────────────────────────────────────────────────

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

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M17.64 9.2c0-.64-.06-1.25-.16-1.84H9v3.48h4.84a4.14 4.14 0 01-1.8 2.72v2.26h2.92c1.7-1.57 2.68-3.88 2.68-6.62z"
      />
      <path
        fill="#34A853"
        d="M9 18c2.43 0 4.47-.8 5.96-2.18l-2.92-2.26c-.8.54-1.83.86-3.04.86-2.34 0-4.32-1.58-5.03-3.7H.96v2.32A9 9 0 009 18z"
      />
      <path
        fill="#FBBC05"
        d="M3.97 10.72A5.41 5.41 0 013.68 9c0-.6.1-1.18.29-1.72V4.96H.96A9 9 0 000 9c0 1.45.35 2.82.96 4.04l3.01-2.32z"
      />
      <path
        fill="#EA4335"
        d="M9 3.58c1.32 0 2.5.45 3.44 1.35l2.58-2.58C13.46.89 11.43 0 9 0A9 9 0 00.96 4.96l3.01 2.32C4.68 5.16 6.66 3.58 9 3.58z"
      />
    </svg>
  );
}
