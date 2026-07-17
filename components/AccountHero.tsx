"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { useAuth } from "@/contexts/AuthContext";
import {
  getProblem,
  getCurrentLevel,
  levelName,
} from "@/lib/care-system";

/**
 * AccountHero — header editoriale della pagina /profilo/account.
 *
 * Combina in un unico pannello:
 *  - Avatar grande con upload drag&drop (fallback iniziale su gradient tint)
 *  - Nome utente + problematica + giorni con noi (tipografia serif)
 *  - 3 stat editoriali (giorni · sconto/punti · livello)
 *  - Barra di completamento profilo con checklist visiva delle azioni
 *
 * L'avatar è salvato in localStorage come dataURL ridimensionata a 400px
 * (evita di saturare lo storage; per Supabase Storage vero servirebbe un
 * bucket "avatars" configurato).
 */

const AVATAR_KEY = "lafenice:avatar";

interface CompletionItem {
  key: string;
  label: string;
  done: boolean;
}

export function AccountHero() {
  const { user } = useAuth();
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(AVATAR_KEY);
      if (raw) setAvatarUrl(raw);
    } catch {
      // localStorage non disponibile
    }
  }, []);

  if (!user) return null;

  const problem = getProblem(user.problem);
  const level = getCurrentLevel(user.currentPoints);
  const discount = (user.cumulatedPoints / 100).toFixed(2).replace(".", ",");

  const items: CompletionItem[] = [
    { key: "name", label: "Nome", done: !!user.name && user.name.length > 1 },
    { key: "gender", label: "Forma di indirizzo", done: !!user.gender },
    { key: "problem", label: "Problematica", done: !!user.problem },
    { key: "avatar", label: "Foto profilo", done: !!avatarUrl },
    { key: "email", label: "Email verificata", done: !!user.email },
  ];
  const doneCount = items.filter((i) => i.done).length;
  const totalCount = items.length;
  const percent = Math.round((doneCount / totalCount) * 100);

  function handleFile(file: File | null | undefined) {
    if (!file || !file.type.startsWith("image/")) return;
    setUploading(true);
    const reader = new FileReader();
    reader.onload = async (e) => {
      const dataUrl = e.target?.result as string;
      const resized = await resizeImage(dataUrl, 400);
      try {
        localStorage.setItem(AVATAR_KEY, resized);
        setAvatarUrl(resized);
      } catch {
        console.warn("Immagine troppo grande per localStorage");
      }
      setUploading(false);
    };
    reader.readAsDataURL(file);
  }

  function handleRemoveAvatar(e: React.MouseEvent) {
    e.stopPropagation();
    try {
      localStorage.removeItem(AVATAR_KEY);
    } catch {}
    setAvatarUrl(null);
  }

  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className="mb-10 md:mb-14"
    >
      <div className="flex flex-col md:flex-row md:items-start gap-6 md:gap-8">
        {/* ═══ AVATAR con upload drag&drop ═══ */}
        <div
          role="button"
          tabIndex={0}
          aria-label="Cambia foto profilo"
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragOver(false);
            handleFile(e.dataTransfer.files?.[0]);
          }}
          onClick={() => inputRef.current?.click()}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") inputRef.current?.click();
          }}
          className={[
            "group relative shrink-0 w-24 h-24 md:w-28 md:h-28 rounded-full cursor-pointer",
            "transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-500 focus-visible:ring-offset-4",
            dragOver
              ? "scale-105 ring-2 ring-gold-500 ring-offset-4 ring-offset-ivory-50"
              : "",
          ].join(" ")}
          data-cursor-grow
        >
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            className="sr-only"
            onChange={(e) => handleFile(e.target.files?.[0])}
          />

          {/* Cerchio principale */}
          <div
            className="w-full h-full rounded-full overflow-hidden flex items-center justify-center relative"
            style={{
              background: avatarUrl
                ? "transparent"
                : `linear-gradient(135deg, ${problem.tint} 0%, ${problem.tintDeep} 100%)`,
              boxShadow: `0 8px 32px -8px ${problem.tintDeep}55`,
            }}
          >
            {avatarUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={avatarUrl}
                alt=""
                className="w-full h-full object-cover"
              />
            ) : (
              <span className="font-serif text-4xl md:text-5xl text-ivory-50 leading-none">
                {user.name.charAt(0).toUpperCase()}
              </span>
            )}

            {/* Overlay hover — "Cambia" */}
            <div className="absolute inset-0 bg-ink-900/60 backdrop-blur-sm flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
              {uploading ? (
                <span className="text-[9px] uppercase tracking-[0.28em] text-ivory-50">
                  Salvo…
                </span>
              ) : (
                <>
                  <svg
                    className="w-6 h-6 text-ivory-50 mb-1"
                    viewBox="0 0 20 20"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M4 15v-1a3 3 0 013-3h6a3 3 0 013 3v1M10 11V3m0 0l-3 3m3-3l3 3"
                      stroke="currentColor"
                      strokeWidth="1.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <span className="text-[8px] uppercase tracking-[0.28em] text-ivory-50">
                    {avatarUrl ? "Cambia" : "Aggiungi"}
                  </span>
                </>
              )}
            </div>

            {/* Piccolo × per rimuovere avatar (solo se presente) */}
            {avatarUrl && !uploading && (
              <button
                type="button"
                onClick={handleRemoveAvatar}
                aria-label="Rimuovi foto"
                className="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-ink-800 text-ivory-50 flex items-center justify-center text-xs opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10 hover:bg-red-700"
              >
                ×
              </button>
            )}
          </div>

          {/* Bordo oro sottile */}
          <div
            aria-hidden="true"
            className="absolute -inset-1 rounded-full pointer-events-none border border-gold-300/40"
          />
        </div>

        {/* ═══ TESTO + STAT ═══ */}
        <div className="flex-1 min-w-0">
          <p className="text-[10px] uppercase tracking-[0.32em] text-gold-700 mb-1.5">
            Il tuo profilo
          </p>
          <h1 className="font-serif text-3xl md:text-4xl lg:text-5xl leading-[0.95] text-ink-900">
            Bentornat
            {user.gender === "M" ? "o" : user.gender === "F" ? "a" : "*"}, {user.name}
          </h1>
          <p className="mt-3 text-sm md:text-base text-ink-600 font-light">
            <em className="font-serif" style={{ color: problem.tintDeep }}>
              {problem.name}
            </em>
            <span className="text-ink-400 mx-2">·</span>
            con noi da {user.daysWithUs} giorni
          </p>

          {/* Stat row */}
          <div className="mt-6 grid grid-cols-3 gap-3 md:gap-6 max-w-lg">
            <Stat
              value={String(user.daysWithUs)}
              label="Giorni con noi"
            />
            <Stat
              value={`${discount}€`}
              label={`${user.cumulatedPoints} pt totali`}
            />
            <Stat
              value={levelName(level, user.gender)}
              label="Livello"
              tint={problem.tintDeep}
              italic
            />
          </div>
        </div>
      </div>

      {/* ═══ PROGRESS BAR COMPLETAMENTO PROFILO ═══ */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
        className="mt-8 md:mt-10 p-5 md:p-6 border border-ink-100 bg-ivory-100 rounded-2xl relative overflow-hidden"
      >
        {/* Ambient blob */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-16 -right-16 w-56 h-56 rounded-full"
          style={{
            background: `radial-gradient(circle, ${problem.tint}22 0%, transparent 65%)`,
            filter: "blur(24px)",
          }}
        />

        <div className="relative">
          <div className="flex items-baseline justify-between gap-4 mb-3">
            <div>
              <p className="text-[10px] uppercase tracking-[0.32em] text-gold-700 mb-1">
                Profilo completo
              </p>
              <p className="font-serif text-lg md:text-xl text-ink-900">
                <span className="tabular-nums">{percent}%</span>
                <span className="text-ink-500 text-sm ml-2 font-light">
                  ({doneCount} su {totalCount})
                </span>
              </p>
            </div>
            {percent === 100 && (
              <span className="text-[10px] uppercase tracking-[0.28em] text-gold-700 flex items-center gap-1.5">
                <span className="text-gold-500">✦</span> Perfetto
              </span>
            )}
          </div>

          {/* Barra oro */}
          <div className="h-1.5 bg-ink-100 rounded-full overflow-hidden mb-5">
            <motion.div
              className="h-full rounded-full"
              style={{
                background:
                  "linear-gradient(90deg, #e2c984 0%, #b48b3e 50%, #7d5d24 100%)",
              }}
              initial={{ width: 0 }}
              animate={{ width: `${percent}%` }}
              transition={{
                duration: 1.2,
                ease: [0.22, 1, 0.36, 1],
                delay: 0.35,
              }}
            />
          </div>

          {/* Checklist */}
          <ul className="flex flex-wrap gap-2">
            {items.map((item) => (
              <li
                key={item.key}
                className={[
                  "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] uppercase tracking-[0.22em] transition-colors",
                  item.done
                    ? "bg-gold-50 text-gold-800 border border-gold-300/70"
                    : "bg-transparent text-ink-500 border border-ink-200",
                ].join(" ")}
              >
                {item.done ? (
                  <svg
                    width="10"
                    height="10"
                    viewBox="0 0 10 10"
                    className="text-gold-600"
                    aria-hidden="true"
                  >
                    <path
                      d="M1.5 5 L 4 7.5 L 8.5 2.5"
                      stroke="currentColor"
                      strokeWidth="1.4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      fill="none"
                    />
                  </svg>
                ) : (
                  <span
                    className="w-2 h-2 rounded-full border border-current opacity-50"
                    aria-hidden="true"
                  />
                )}
                {item.label}
              </li>
            ))}
          </ul>
        </div>
      </motion.div>
    </motion.section>
  );
}

// ═══════════════════════════════════════════════════════════════════════

function Stat({
  value,
  label,
  tint,
  italic,
}: {
  value: string;
  label: string;
  tint?: string;
  italic?: boolean;
}) {
  return (
    <div className="border-l border-gold-300 pl-3 md:pl-4">
      <p
        className={[
          "font-serif text-xl md:text-2xl leading-none tabular-nums",
          italic ? "italic" : "",
        ].join(" ")}
        style={{ color: tint ?? "#1c1a14" }}
      >
        {value}
      </p>
      <p className="mt-1.5 text-[9px] uppercase tracking-[0.22em] text-ink-500 leading-tight">
        {label}
      </p>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════
// Ridimensiona una dataURL a max N px (lato più lungo), qualità JPEG 0.82.
// Serve a evitare di saturare localStorage con foto originali da 5-10 MB.
async function resizeImage(dataUrl: string, maxSize: number): Promise<string> {
  return new Promise((resolve) => {
    const img = new window.Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      const ratio = Math.min(maxSize / img.width, maxSize / img.height, 1);
      canvas.width = Math.round(img.width * ratio);
      canvas.height = Math.round(img.height * ratio);
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        resolve(dataUrl);
        return;
      }
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      resolve(canvas.toDataURL("image/jpeg", 0.82));
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
}
