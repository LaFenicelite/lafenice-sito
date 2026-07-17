"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ProfileGuard } from "@/components/ProfileGuard";
import { AccountHero } from "@/components/AccountHero";
import { useAuth } from "@/contexts/AuthContext";
import {
  CARE_PROBLEMS,
  getProblem,
  type Gender,
  type ProblemSlug,
} from "@/lib/care-system";
import { getSupabaseBrowser } from "@/lib/supabase/client";

/**
 * /profilo/account — pagina di gestione del profilo.
 *
 * Sezioni:
 * 1. Dati personali (nome, email, forma di indirizzo M/F/X)
 * 2. Il tuo percorso di cura (problematica principale, cambia)
 * 3. Consensi (marketing, data creazione)
 * 4. Zona rossa (logout, elimina account)
 *
 * Salvataggio: dirty state → bottone "Salva modifiche" appare in floating bar
 * quando ci sono cambiamenti. Persist su Supabase se configurato, altrimenti mock.
 */

export default function AccountPage() {
  // Passiamo senza eyebrow/title: l'AccountHero è header pieno editoriale
  return (
    <ProfileGuard>
      <AccountHero />
      <AccountContent />
    </ProfileGuard>
  );
}

function AccountContent() {
  const { user, updateUser, logout } = useAuth();
  const supabase = getSupabaseBrowser();

  const [name, setName] = useState(user?.name ?? "");
  const [gender, setGender] = useState<Gender>(user?.gender ?? "F");
  const [problem, setProblem] = useState<ProblemSlug>(user?.problem ?? "cute-sensibile");
  const [marketingConsent, setMarketingConsent] = useState(false);
  const [showProblemPicker, setShowProblemPicker] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  // Sync locale ↔ auth ogni volta che il context aggiorna
  useEffect(() => {
    if (user) {
      setName(user.name);
      setGender(user.gender);
      setProblem(user.problem);
    }
  }, [user]);

  // isDirty = c'è qualcosa da salvare?
  const isDirty =
    user &&
    (name !== user.name ||
      gender !== user.gender ||
      problem !== user.problem);

  const currentProblem = getProblem(problem);

  async function handleSave() {
    if (!user) return;
    setSaving(true);

    if (supabase) {
      const { data: authData } = await supabase.auth.getUser();
      if (authData.user) {
        await supabase
          .from("profiles")
          .update({
            name: name.trim(),
            gender,
            problem,
          })
          .eq("id", authData.user.id);
      }
    }

    updateUser({ name: name.trim(), gender, problem });
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2400);
  }

  async function handleDelete() {
    if (!supabase) {
      // Modalità mock: logout locale
      logout();
      return;
    }
    const { data: authData } = await supabase.auth.getUser();
    if (authData.user) {
      // Elimina riga profilo (CASCADE elimina tutte le tabelle collegate)
      await supabase.from("profiles").delete().eq("id", authData.user.id);
      // NB: per eliminare l'account auth serve un endpoint server-side con
      // service_role (non è possibile lato client). Per ora facciamo il logout;
      // in prod si chiama una route API /api/account/delete che usa il service key.
      await logout();
    }
  }

  if (!user) return null;

  return (
    <div className="space-y-8 md:space-y-10 pb-32">
      {/* ═══ SEZIONE — DATI PERSONALI ═══ */}
      <Section
        eyebrow="Sezione 01"
        title="Dati personali"
        description="Come ti presenti, come ti scriviamo, come ti chiamiamo nel percorso."
      >
        <div className="space-y-6">
          <Field label="Nome" hint="Come vuoi essere chiamato/a nelle comunicazioni">
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-transparent px-0 py-3 text-ink-900 font-serif text-lg outline-none border-b border-ink-200 focus:border-gold-500 transition-colors"
            />
          </Field>

          <Field label="Email" hint="L'email dell'account non è modificabile">
            <input
              type="email"
              value={user.email}
              readOnly
              className="w-full bg-transparent px-0 py-3 text-ink-500 font-serif text-lg outline-none border-b border-ink-100 cursor-not-allowed"
            />
          </Field>

          <div>
            <p className="text-[10px] uppercase tracking-[0.28em] text-gold-700 mb-3">
              Preferisco essere chiamato/a
            </p>
            <div className="grid grid-cols-3 gap-2 max-w-md">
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
            <p className="mt-3 text-xs text-ink-500 font-light leading-relaxed max-w-md">
              Determina la forma che useremo nei livelli e nelle comunicazioni personali.
            </p>
          </div>
        </div>
      </Section>

      {/* ═══ SEZIONE — PERCORSO DI CURA ═══ */}
      <Section
        eyebrow="Sezione 02"
        title="Il tuo percorso di cura"
        description="La tua problematica principale — quella su cui costruiamo il tuo rituale."
      >
        <div
          className="p-6 md:p-7 rounded-2xl border transition-colors"
          style={{
            borderColor: `${currentProblem.tint}88`,
            background: `${currentProblem.tint}12`,
          }}
        >
          <div className="flex items-center gap-3 mb-2">
            <span
              className="block w-2.5 h-2.5 rounded-full"
              style={{ background: currentProblem.tintDeep }}
              aria-hidden="true"
            />
            <p
              className="text-[10px] uppercase tracking-[0.28em]"
              style={{ color: currentProblem.tintDeep }}
            >
              La tua problematica attuale
            </p>
          </div>
          <p className="font-serif text-2xl md:text-3xl text-ink-900 mb-1">
            {currentProblem.name}
          </p>
          <p className="text-ink-600 font-serif italic text-sm mb-5">
            {currentProblem.narrativeName}
          </p>
          <button
            type="button"
            onClick={() => setShowProblemPicker(!showProblemPicker)}
            className="text-[11px] uppercase tracking-[0.28em] text-ink-700 hover:text-gold-700 transition-colors inline-flex items-center gap-2"
          >
            <span>{showProblemPicker ? "Chiudi" : "Cambia problematica"}</span>
            <svg
              width="10"
              height="10"
              viewBox="0 0 10 10"
              fill="none"
              className={`transition-transform duration-300 ${showProblemPicker ? "rotate-180" : ""}`}
              aria-hidden="true"
            >
              <path
                d="M2 4l3 3 3-3"
                stroke="currentColor"
                strokeWidth="1.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </div>

        <AnimatePresence initial={false}>
          {showProblemPicker && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-5">
                {CARE_PROBLEMS.map((p) => (
                  <ProblemCard
                    key={p.slug}
                    p={p}
                    active={problem === p.slug}
                    onClick={() => {
                      setProblem(p.slug);
                      setShowProblemPicker(false);
                    }}
                  />
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </Section>

      {/* ═══ SEZIONE — CONSENSI ═══ */}
      <Section
        eyebrow="Sezione 03"
        title="Consensi e comunicazioni"
        description="Cosa possiamo mandarti, quando, in che modo."
      >
        <div className="space-y-4">
          <Toggle
            label="Consulenza e consigli"
            description="Riceverai suggerimenti sul tuo percorso, articoli e nuovi prodotti. Nessuna promozione aggressiva."
            checked={marketingConsent}
            onChange={setMarketingConsent}
          />
          <div className="pt-4 border-t border-ink-100 flex items-center justify-between text-sm">
            <span className="text-ink-600 font-light">Iscritto/a dal</span>
            <span className="font-serif text-ink-800">
              {new Date(user.createdAt).toLocaleDateString("it-IT", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </span>
          </div>
        </div>
      </Section>

      {/* ═══ ZONA ROSSA ═══ */}
      <Section
        eyebrow="Zona rossa"
        title="Uscita e cancellazione"
        description="Puoi uscire in ogni momento o rimuovere il tuo profilo. La cancellazione è definitiva."
        danger
      >
        <div className="space-y-4">
          <button
            type="button"
            onClick={logout}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-3 px-6 py-3 border border-ink-300 text-ink-800 hover:border-ink-800 rounded-lg transition-colors font-serif text-sm"
          >
            Esci dal tuo rituale
          </button>
          <div className="pt-4 border-t border-red-100">
            {!showDeleteConfirm ? (
              <button
                type="button"
                onClick={() => setShowDeleteConfirm(true)}
                className="text-sm text-red-700 hover:text-red-900 transition-colors underline underline-offset-2 font-serif italic"
              >
                Elimina il mio profilo
              </button>
            ) : (
              <div className="p-5 rounded-xl border border-red-300 bg-red-50/40">
                <p className="font-serif text-lg text-ink-900 mb-2">
                  Sei sicuro?
                </p>
                <p className="text-sm text-ink-700 font-light leading-relaxed mb-5">
                  Tutti i tuoi dati — nome, indice di cura, storico ordini,
                  preferiti, punti accumulati — verranno rimossi. L&apos;operazione è
                  irreversibile.
                </p>
                <div className="flex flex-col sm:flex-row gap-3">
                  <button
                    type="button"
                    onClick={handleDelete}
                    className="px-5 py-2.5 bg-red-700 hover:bg-red-800 text-ivory-50 rounded-lg transition-colors text-sm font-serif"
                  >
                    Sì, elimina definitivamente
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowDeleteConfirm(false)}
                    className="px-5 py-2.5 text-ink-700 hover:text-ink-900 transition-colors text-sm font-serif"
                  >
                    Annulla
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </Section>

      {/* ═══ BAR DI SALVATAGGIO FLOATING ═══ */}
      <AnimatePresence>
        {(isDirty || saved) && (
          <motion.div
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 max-w-md w-[calc(100%-2rem)]"
          >
            <div className="flex items-center gap-4 px-5 py-4 rounded-2xl bg-ink-900 text-ivory-50 shadow-2xl">
              <span className="text-sm font-serif flex-1">
                {saved ? "Modifiche salvate ✓" : "Ci sono modifiche da salvare"}
              </span>
              {!saved && (
                <button
                  type="button"
                  onClick={handleSave}
                  disabled={saving}
                  className="px-4 py-2 bg-gold-700 hover:bg-gold-800 rounded-lg text-sm font-serif transition-colors disabled:opacity-60"
                >
                  {saving ? "Salvo…" : "Salva"}
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════
// SUB-COMPONENTI
// ═══════════════════════════════════════════════════════════════════════

function Section({
  eyebrow,
  title,
  description,
  children,
  danger,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  children: React.ReactNode;
  danger?: boolean;
}) {
  return (
    <section
      className={`p-6 md:p-8 lg:p-10 rounded-2xl border ${danger ? "border-red-200 bg-red-50/30" : "border-ink-100 bg-ivory-100"}`}
    >
      <header className="mb-6 md:mb-8">
        <p
          className={`text-[10px] uppercase tracking-[0.32em] mb-2 ${danger ? "text-red-700" : "text-gold-700"}`}
        >
          {eyebrow}
        </p>
        <h2 className="editorial-title text-2xl md:text-3xl mb-2">{title}</h2>
        {description && (
          <p className="text-sm md:text-base text-ink-600 font-light max-w-2xl leading-relaxed">
            {description}
          </p>
        )}
      </header>
      {children}
    </section>
  );
}

function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="block text-[10px] uppercase tracking-[0.28em] text-gold-700 mb-2">
        {label}
      </label>
      {children}
      {hint && (
        <p className="mt-2 text-xs text-ink-500 font-light">{hint}</p>
      )}
    </div>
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
  p,
  active,
  onClick,
}: {
  p: (typeof CARE_PROBLEMS)[number];
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={[
        "text-left p-4 border rounded-xl transition-all duration-500 group",
        active ? "" : "border-ink-100 hover:border-ink-200 bg-ivory-50",
      ].join(" ")}
      style={
        active
          ? {
              borderColor: p.tintDeep,
              background: `${p.tint}12`,
              boxShadow: `0 0 0 1px ${p.tint}55`,
            }
          : undefined
      }
    >
      <div className="flex items-center gap-2.5 mb-1.5">
        <span
          className="block w-2 h-2 rounded-full"
          style={{ background: p.tintDeep }}
          aria-hidden="true"
        />
        <p
          className="font-serif text-base leading-tight"
          style={{ color: active ? p.tintDeep : "#1c1a14" }}
        >
          {p.name}
        </p>
      </div>
      <p className="text-xs text-ink-500 font-light leading-relaxed pl-4">
        {p.narrativeName}
      </p>
    </button>
  );
}

function Toggle({
  label,
  description,
  checked,
  onChange,
}: {
  label: string;
  description?: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <div className="flex items-start justify-between gap-4 py-3">
      <div className="flex-1 min-w-0">
        <p className="font-serif text-base text-ink-900">{label}</p>
        {description && (
          <p className="text-xs text-ink-500 font-light mt-1 leading-relaxed">
            {description}
          </p>
        )}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={[
          "shrink-0 relative w-11 h-6 rounded-full transition-colors duration-300",
          checked ? "bg-gold-700" : "bg-ink-200",
        ].join(" ")}
      >
        <span
          className="absolute top-0.5 left-0.5 w-5 h-5 bg-ivory-50 rounded-full transition-transform duration-300 shadow-sm"
          style={{
            transform: checked ? "translateX(20px)" : "translateX(0)",
          }}
        />
      </button>
    </div>
  );
}
