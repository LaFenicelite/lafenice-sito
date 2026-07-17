"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { GoldButton } from "./ui/gold-button";

/**
 * ProfiloDiCura — costruzione del profilo cliente in 4 step.
 * Frontend only, nessun salvataggio reale. Output: "carta del cliente" con bordo oro.
 *
 * PLACEHOLDER: backend di salvataggio profili da implementare quando deciderete
 * (Supabase / Sanity / form-to-email).
 */

type Profile = {
  name: string;
  ageRange: string;
  problems: string[];
  habits: {
    washes: string;
    heat: string;
    sun: string;
    chemicals: string;
  };
  goals: string[];
};

const EMPTY: Profile = {
  name: "",
  ageRange: "",
  problems: [],
  habits: { washes: "", heat: "", sun: "", chemicals: "" },
  goals: [],
};

const AGE_RANGES = ["18-30", "31-45", "46-60", "60+"];
const PROBLEMS = [
  "Caduta",
  "Forfora",
  "Capelli sfibrati",
  "Secchezza cutanea",
  "Cute sensibile",
  "Capelli trattati",
  "Cuoio capelluto irritato",
  "Capelli sottili",
  "Capelli grassi",
];
const GOALS = [
  "Rinforzare",
  "Volume",
  "Lucentezza",
  "Idratazione",
  "Lenire irritazione",
  "Stimolare crescita",
];

export function ProfiloDiCura() {
  const [step, setStep] = useState(0);
  const [profile, setProfile] = useState<Profile>(EMPTY);
  const [done, setDone] = useState(false);

  function toggleProblem(p: string) {
    setProfile((prev) => ({
      ...prev,
      problems: prev.problems.includes(p)
        ? prev.problems.filter((x) => x !== p)
        : [...prev.problems, p],
    }));
  }
  function toggleGoal(g: string) {
    setProfile((prev) => ({
      ...prev,
      goals: prev.goals.includes(g)
        ? prev.goals.filter((x) => x !== g)
        : [...prev.goals, g],
    }));
  }

  const canNext =
    (step === 0 && profile.name.trim().length > 0 && profile.ageRange) ||
    (step === 1 && profile.problems.length > 0) ||
    step === 2 ||
    (step === 3 && profile.goals.length > 0);

  function next() {
    if (step < 3) setStep(step + 1);
    else setDone(true);
  }
  function back() {
    if (step > 0) setStep(step - 1);
  }
  function reset() {
    setStep(0);
    setProfile(EMPTY);
    setDone(false);
  }

  return (
    <section id="profilo" className="relative py-32 md:py-44 bg-ivory-100">
      <div className="container-editorial">
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-4 mb-6">
            <div className="rule-gold-h" />
            <span className="editorial-eyebrow">Costruisci il tuo profilo</span>
            <div className="rule-gold-h" />
          </div>
          <h2 className="editorial-title text-4xl md:text-5xl lg:text-6xl">
            La tua carta
            <br />
            <em className="text-gold-500">personale</em> di cura.
          </h2>
          <p className="mt-6 max-w-xl mx-auto text-ink-600 font-light">
            Quattro tappe brevi per costruire la tua carta del cliente. Nessun
            dato lascia questo dispositivo.
          </p>
        </div>

        {/* Progress dots */}
        {!done && (
          <div className="mb-10 flex items-center justify-center gap-2">
            {[0, 1, 2, 3].map((i) => (
              <div
                key={i}
                className={[
                  "h-px transition-all duration-600 ease-cinematic",
                  i === step
                    ? "w-12 bg-gold-400"
                    : i < step
                    ? "w-6 bg-gold-300"
                    : "w-6 bg-ink-200",
                ].join(" ")}
              />
            ))}
          </div>
        )}

        <div className="mx-auto max-w-3xl">
          <div className="relative min-h-[460px] overflow-hidden border border-ink-100 bg-ivory-50 shadow-card">
            <AnimatePresence mode="wait" initial={false}>
              {!done && step === 0 && (
                <StepShell key="s0" title="Parlami di te" eyebrow="Passo 1 di 4">
                  <div className="space-y-6">
                    <Field label="Il tuo nome">
                      <input
                        type="text"
                        value={profile.name}
                        onChange={(e) =>
                          setProfile({ ...profile, name: e.target.value })
                        }
                        placeholder="Es. Sofia"
                        className="w-full bg-transparent border-b border-ink-200 focus:border-gold-400 outline-none py-3 text-lg font-serif text-ink-900 placeholder:text-ink-300 transition-colors"
                      />
                    </Field>

                    <Field label="Fascia d'età">
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-2">
                        {AGE_RANGES.map((a) => (
                          <ChoiceButton
                            key={a}
                            active={profile.ageRange === a}
                            onClick={() => setProfile({ ...profile, ageRange: a })}
                          >
                            {a}
                          </ChoiceButton>
                        ))}
                      </div>
                    </Field>
                  </div>
                </StepShell>
              )}

              {!done && step === 1 && (
                <StepShell
                  key="s1"
                  title="Le tue problematiche"
                  eyebrow="Passo 2 di 4"
                  sub="Seleziona tutto ciò che ti riguarda."
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {PROBLEMS.map((p) => (
                      <ChoiceButton
                        key={p}
                        active={profile.problems.includes(p)}
                        onClick={() => toggleProblem(p)}
                        block
                      >
                        {p}
                      </ChoiceButton>
                    ))}
                  </div>
                </StepShell>
              )}

              {!done && step === 2 && (
                <StepShell
                  key="s2"
                  title="Le tue abitudini"
                  eyebrow="Passo 3 di 4"
                  sub="Per capire il contesto della tua routine attuale."
                >
                  <div className="space-y-6">
                    <Field label="Quante volte lavi a settimana?">
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-2">
                        {["1-2", "3-4", "5-6", "7+"].map((v) => (
                          <ChoiceButton
                            key={v}
                            active={profile.habits.washes === v}
                            onClick={() =>
                              setProfile({
                                ...profile,
                                habits: { ...profile.habits, washes: v },
                              })
                            }
                          >
                            {v}
                          </ChoiceButton>
                        ))}
                      </div>
                    </Field>
                    <Field label="Usi phon o piastra?">
                      <div className="grid grid-cols-3 gap-2 mt-2">
                        {["Mai", "Talvolta", "Spesso"].map((v) => (
                          <ChoiceButton
                            key={v}
                            active={profile.habits.heat === v}
                            onClick={() =>
                              setProfile({
                                ...profile,
                                habits: { ...profile.habits, heat: v },
                              })
                            }
                          >
                            {v}
                          </ChoiceButton>
                        ))}
                      </div>
                    </Field>
                    <Field label="Esposizione al sole/mare?">
                      <div className="grid grid-cols-3 gap-2 mt-2">
                        {["Bassa", "Media", "Alta"].map((v) => (
                          <ChoiceButton
                            key={v}
                            active={profile.habits.sun === v}
                            onClick={() =>
                              setProfile({
                                ...profile,
                                habits: { ...profile.habits, sun: v },
                              })
                            }
                          >
                            {v}
                          </ChoiceButton>
                        ))}
                      </div>
                    </Field>
                    <Field label="Trattamenti chimici nell'ultimo anno?">
                      <div className="grid grid-cols-2 gap-2 mt-2">
                        {["Sì", "No"].map((v) => (
                          <ChoiceButton
                            key={v}
                            active={profile.habits.chemicals === v}
                            onClick={() =>
                              setProfile({
                                ...profile,
                                habits: { ...profile.habits, chemicals: v },
                              })
                            }
                          >
                            {v}
                          </ChoiceButton>
                        ))}
                      </div>
                    </Field>
                  </div>
                </StepShell>
              )}

              {!done && step === 3 && (
                <StepShell
                  key="s3"
                  title="I tuoi obiettivi"
                  eyebrow="Passo 4 di 4"
                  sub="Seleziona ciò che vuoi davvero ottenere."
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {GOALS.map((g) => (
                      <ChoiceButton
                        key={g}
                        active={profile.goals.includes(g)}
                        onClick={() => toggleGoal(g)}
                        block
                      >
                        {g}
                      </ChoiceButton>
                    ))}
                  </div>
                </StepShell>
              )}

              {done && (
                <FinalCard
                  key="done"
                  profile={profile}
                  onReset={reset}
                />
              )}
            </AnimatePresence>
          </div>

          {!done && (
            <div className="mt-6 flex items-center justify-between">
              <button
                type="button"
                onClick={back}
                disabled={step === 0}
                className="text-[11px] uppercase tracking-editorial text-ink-500 hover:text-ink-900 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer transition-colors"
              >
                ← Indietro
              </button>
              <GoldButton
                type="button"
                onClick={next}
                disabled={!canNext}
                variant={step === 3 ? "solid" : "outline"}
              >
                {step === 3 ? "Genera la carta" : "Avanti"}
              </GoldButton>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

/* ===== Sotto-componenti ===== */

function StepShell({
  title,
  eyebrow,
  sub,
  children,
}: {
  title: string;
  eyebrow: string;
  sub?: string;
  children: React.ReactNode;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, x: 40 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -40 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className="p-8 md:p-12"
    >
      <p className="editorial-eyebrow mb-3">{eyebrow}</p>
      <h3 className="editorial-title text-2xl md:text-3xl mb-2">{title}</h3>
      {sub && (
        <p className="text-ink-600 font-light mb-8">{sub}</p>
      )}
      {!sub && <div className="mb-8" />}
      {children}
    </motion.div>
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

function ChoiceButton({
  active,
  onClick,
  block,
  children,
}: {
  active: boolean;
  onClick: () => void;
  block?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={[
        block ? "w-full" : "",
        "px-4 py-3 text-sm font-light border transition-all duration-400 ease-cinematic cursor-pointer text-left",
        active
          ? "border-gold-400 bg-gold-50 text-ink-900 shadow-gold-glow"
          : "border-ink-100 bg-ivory-50 text-ink-700 hover:border-gold-300 hover:bg-gold-50/40",
      ].join(" ")}
    >
      {children}
    </button>
  );
}

function FinalCard({
  profile,
  onReset,
}: {
  profile: Profile;
  onReset: () => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
      className="p-8 md:p-12"
    >
      <p className="editorial-eyebrow mb-3 text-gold-600">Il tuo profilo è pronto</p>
      <h3 className="editorial-title text-3xl md:text-4xl mb-2">
        Carta di Cura
      </h3>
      <p className="text-ink-600 font-light mb-8">
        Salva questa pagina o condividila con noi durante una consulenza.
      </p>

      {/* Carta del cliente */}
      <div
        className="relative bg-ivory-50 p-8 md:p-10"
        style={{
          background:
            "linear-gradient(135deg, #fdfbf6 0%, #faf7f0 60%, #f4eee2 100%)",
          boxShadow: "0 10px 40px -12px rgba(180, 139, 62, 0.25)",
        }}
      >
        {/* Cornice oro doppia */}
        <div
          aria-hidden="true"
          className="absolute inset-2 border border-gold-400 pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="absolute inset-3 border border-gold-200 pointer-events-none"
        />

        <div className="relative">
          <div className="flex items-center justify-between mb-6">
            <div>
              <p className="editorial-eyebrow text-gold-700 mb-1">
                La Fenice — Carta del Cliente
              </p>
              <h4 className="font-serif text-2xl text-ink-900">
                {profile.name}
              </h4>
              <p className="text-xs text-ink-500 font-light">
                Fascia d'età: {profile.ageRange}
              </p>
            </div>
            <div className="text-right">
              <p className="text-[10px] uppercase tracking-editorial text-gold-600">
                Profilo n.
              </p>
              <p className="font-serif text-lg text-ink-900">
                {Math.floor(Math.random() * 9000 + 1000)}
              </p>
            </div>
          </div>

          <div className="rule-gold-h mb-6" />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <p className="editorial-eyebrow text-ink-500 mb-2">
                Problematiche
              </p>
              <ul className="space-y-1">
                {profile.problems.map((p) => (
                  <li key={p} className="text-sm font-light text-ink-800">
                    · {p}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="editorial-eyebrow text-ink-500 mb-2">Obiettivi</p>
              <ul className="space-y-1">
                {profile.goals.map((g) => (
                  <li key={g} className="text-sm font-light text-ink-800">
                    · {g}
                  </li>
                ))}
              </ul>
            </div>
            <div className="md:col-span-2">
              <p className="editorial-eyebrow text-ink-500 mb-2">Abitudini</p>
              <p className="text-sm font-light text-ink-800">
                Lavaggi: {profile.habits.washes} · Calore:{" "}
                {profile.habits.heat} · Sole: {profile.habits.sun} ·
                Trattamenti chimici: {profile.habits.chemicals}
              </p>
            </div>
          </div>

          <div className="mt-8 rule-gold-h" />
          <p className="mt-6 text-xs font-serif italic text-ink-600">
            Questa carta è una bozza consulenziale, non una diagnosi medica. Per
            un piano completo, contatta Carmine o un professionista della rete
            La Fenice.
          </p>
        </div>
      </div>

      <div className="mt-8 flex flex-col sm:flex-row gap-4 sm:items-center sm:justify-between">
        <button
          type="button"
          onClick={onReset}
          className="text-[11px] uppercase tracking-editorial text-ink-500 hover:text-ink-900 transition-colors cursor-pointer"
        >
          ← Rifai il profilo
        </button>
        <GoldButton asChild variant="solid">
          <a href="#contatti">Condividi con Carmine</a>
        </GoldButton>
      </div>
    </motion.div>
  );
}
