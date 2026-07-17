"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

/**
 * AmbientAudioToggle — pulsante discreto in basso a destra che riproduce
 * un loop audio ambient (vento, scintillio cristallino, ambient piano).
 *
 * Stato iniziale: muted. Per policy browser, l'audio NON parte mai in autoplay.
 * Solo dopo che l'utente clicca, il loop comincia in fade-in volume.
 * Stato salvato in sessionStorage (resta attivo tra refresh).
 *
 * Audio file richiesto: /public/audio/ambient.mp3
 *   - Loop di 30-90 secondi
 *   - Suggerimenti royalty-free: Pixabay (cerca "ambient piano loop"),
 *     Freesound, Epidemic Sound (paid)
 *   - Volume basso (-20dB normalizzato) per non sovrastare la lettura
 *
 * Se il file non esiste, il pulsante mostra "audio in arrivo" e non rompe nulla.
 */
export function AmbientAudioToggle() {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [hasAudio, setHasAudio] = useState<boolean | null>(null);

  useEffect(() => {
    // verifica esistenza del file (HEAD request)
    fetch("/audio/ambient.mp3", { method: "HEAD" })
      .then((r) => setHasAudio(r.ok))
      .catch(() => setHasAudio(false));
  }, []);

  function toggle() {
    const a = audioRef.current;
    if (!a) return;
    if (playing) {
      // fade out
      const start = a.volume;
      let v = start;
      const fade = setInterval(() => {
        v -= 0.05;
        a.volume = Math.max(0, v);
        if (v <= 0) {
          clearInterval(fade);
          a.pause();
        }
      }, 30);
      setPlaying(false);
      sessionStorage.setItem("lafenice:audio", "off");
    } else {
      a.volume = 0;
      a.loop = true;
      a.play()
        .then(() => {
          // fade in
          let v = 0;
          const fade = setInterval(() => {
            v += 0.018;
            a.volume = Math.min(0.32, v);
            if (v >= 0.32) clearInterval(fade);
          }, 40);
          setPlaying(true);
          sessionStorage.setItem("lafenice:audio", "on");
        })
        .catch(() => {
          // policy violation o file mancante
          setHasAudio(false);
        });
    }
  }

  if (hasAudio === false) {
    // file non presente → mostriamo il pulsante in stato "soon"
    return (
      <div
        aria-hidden="true"
        title="Audio ambient in arrivo"
        className="fixed bottom-6 right-6 z-50 h-11 w-11 rounded-full border border-gold-300 bg-ivory-50/80 backdrop-blur-md flex items-center justify-center opacity-40"
      >
        <SpeakerIcon muted />
      </div>
    );
  }

  if (hasAudio === null) return null; // verifica in corso

  return (
    <>
      <audio ref={audioRef} src="/audio/ambient.mp3" preload="auto" />
      <motion.button
        type="button"
        onClick={toggle}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.94 }}
        transition={{ type: "spring", stiffness: 380, damping: 22 }}
        aria-label={playing ? "Disattiva atmosfera sonora" : "Attiva atmosfera sonora"}
        className="fixed bottom-6 right-6 z-50 h-11 w-11 rounded-full border border-gold-400 bg-ivory-50/85 backdrop-blur-md flex items-center justify-center text-gold-700 hover:text-gold-900 transition-colors cursor-pointer shadow-sm"
        style={{
          boxShadow: playing
            ? "0 0 0 1px rgba(180,139,62,0.55), 0 6px 22px -4px rgba(180,139,62,0.4)"
            : undefined,
        }}
        data-cursor-grow
      >
        {/* Pulsazioni concentriche quando attivo */}
        <AnimatePresence>
          {playing && (
            <>
              {[0, 1].map((i) => (
                <motion.span
                  key={i}
                  aria-hidden="true"
                  className="absolute inset-0 rounded-full border border-gold-400"
                  initial={{ scale: 1, opacity: 0.7 }}
                  animate={{ scale: 1.8, opacity: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{
                    duration: 2.4,
                    repeat: Infinity,
                    ease: "easeOut",
                    delay: i * 1.2,
                  }}
                />
              ))}
            </>
          )}
        </AnimatePresence>
        <SpeakerIcon muted={!playing} />
      </motion.button>
    </>
  );
}

function SpeakerIcon({ muted }: { muted: boolean }) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M2 6h2.2L7 3.6v8.8L4.2 10H2V6z"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinejoin="round"
        fill="currentColor"
        fillOpacity="0.25"
      />
      {!muted && (
        <>
          <path
            d="M9.5 5.2c1 0.8 1.6 1.9 1.6 2.8s-0.6 2-1.6 2.8"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M11.6 3.6c1.8 1.2 2.9 2.8 2.9 4.4s-1.1 3.2-2.9 4.4"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeLinecap="round"
            fill="none"
            opacity="0.6"
          />
        </>
      )}
      {muted && (
        <path
          d="M10 5 L14 11 M14 5 L10 11"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
      )}
    </svg>
  );
}
