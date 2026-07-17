"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { AuthShell } from "@/components/AuthShell";
import { AuthInput } from "@/components/AuthInput";
import { useAuth } from "@/contexts/AuthContext";

/**
 * /accedi — login utente esistente. Un solo modulo, breve.
 */

export default function AccediPage() {
  const router = useRouter();
  const { login, loginWithGoogle } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleEmailSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    const res = await login(email, password);
    setSubmitting(false);
    if (res.ok) router.push("/");
    else setError(res.error ?? "Errore di accesso");
  }

  async function handleGoogle() {
    setError(null);
    setSubmitting(true);
    const res = await loginWithGoogle();
    setSubmitting(false);
    if (res.ok) router.push("/");
    else setError(res.error ?? "Errore Google");
  }

  return (
    <AuthShell>
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="mb-8">
          <p className="text-[10px] uppercase tracking-[0.32em] text-gold-700 mb-3">
            Bentornat*
          </p>
          <h1 className="font-serif text-3xl md:text-4xl leading-[1.05] text-ink-900 mb-3">
            Il tuo <em className="font-light text-gold-600">rituale</em> ti aspetta.
          </h1>
          <p className="text-ink-600 font-light leading-relaxed">
            Riprendi da dove hai lasciato. Ogni gesto conta.
          </p>
        </div>

        {/* Google */}
        <button
          type="button"
          onClick={handleGoogle}
          disabled={submitting}
          className="w-full flex items-center justify-center gap-3 border border-ink-200 hover:border-ink-800 bg-white text-ink-900 py-3 mb-6 transition-colors rounded-lg disabled:opacity-50"
        >
          <GoogleIcon />
          <span className="text-sm font-medium">Accedi con Google</span>
        </button>

        <div className="flex items-center gap-4 my-6">
          <span className="flex-1 h-px bg-ink-200" />
          <span className="text-[10px] uppercase tracking-[0.28em] text-ink-400">
            oppure con la tua email
          </span>
          <span className="flex-1 h-px bg-ink-200" />
        </div>

        <form onSubmit={handleEmailSubmit} className="flex flex-col gap-6">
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
            placeholder="La tua password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <div className="flex items-center justify-between text-xs">
            <label className="flex items-center gap-2 cursor-pointer text-ink-600 font-light">
              <input type="checkbox" className="accent-gold-500 w-3.5 h-3.5" />
              Ricordami
            </label>
            <Link href="#" className="text-gold-700 hover:text-gold-800 font-serif italic">
              Password dimenticata?
            </Link>
          </div>

          {error && (
            <p className="text-xs text-red-700 font-light -mt-2">{error}</p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="group flex items-center justify-center gap-2 border border-ink-800 bg-ink-800 text-ivory-50 py-3 px-6 hover:bg-ink-900 hover:border-ink-900 transition-colors text-sm font-serif rounded-lg disabled:opacity-50"
          >
            {submitting ? "Accesso in corso…" : "Entra nel tuo rituale"}
            {!submitting && (
              <svg width="12" height="10" viewBox="0 0 14 10" fill="none" className="group-hover:translate-x-1 transition-transform">
                <path d="M1 5h12M8 1l5 4-5 4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            )}
          </button>
        </form>

        <p className="mt-8 text-center text-sm text-ink-600 font-light">
          Prima volta qui?{" "}
          <Link href="/iscriviti" className="text-gold-700 hover:text-gold-800 font-serif italic">
            Inizia il tuo rituale
          </Link>
        </p>
      </motion.div>
    </AuthShell>
  );
}

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
      <path fill="#4285F4" d="M17.64 9.2c0-.64-.06-1.25-.16-1.84H9v3.48h4.84a4.14 4.14 0 01-1.8 2.72v2.26h2.92c1.7-1.57 2.68-3.88 2.68-6.62z" />
      <path fill="#34A853" d="M9 18c2.43 0 4.47-.8 5.96-2.18l-2.92-2.26c-.8.54-1.83.86-3.04.86-2.34 0-4.32-1.58-5.03-3.7H.96v2.32A9 9 0 009 18z" />
      <path fill="#FBBC05" d="M3.97 10.72A5.41 5.41 0 013.68 9c0-.6.1-1.18.29-1.72V4.96H.96A9 9 0 000 9c0 1.45.35 2.82.96 4.04l3.01-2.32z" />
      <path fill="#EA4335" d="M9 3.58c1.32 0 2.5.45 3.44 1.35l2.58-2.58C13.46.89 11.43 0 9 0A9 9 0 00.96 4.96l3.01 2.32C4.68 5.16 6.66 3.58 9 3.58z" />
    </svg>
  );
}
