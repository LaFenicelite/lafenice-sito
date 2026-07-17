"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/**
 * ManifestoDisplay — frase editoriale gigante tra Hero e Manifesto.
 *
 * V2: niente più pin (bloccava lo scroll, "macchinoso"). Adesso è una
 * sezione di altezza normale (80vh) e le parole si rivelano in scrub legato
 * al passaggio dello scroll attraverso la sezione. Drama cinematografico
 * ma flusso libero: l'utente non si sente "trattenuto".
 *
 * Le parole entrano:
 *   - in opacity 0 → 1
 *   - in y 32 → 0
 *   - in stagger di 0.08 (rapide)
 *   - ease power2.out (morbido)
 */

const PHRASE = ["Non", "vendiamo", "prodotti.", "Costruiamo", "cura."];

export function ManifestoDisplay() {
  const rootRef = useRef<HTMLElement>(null);
  const wordsRef = useRef<HTMLSpanElement[]>([]);
  const subRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reducedMotion) {
      gsap.set(wordsRef.current, { opacity: 1, y: 0 });
      if (subRef.current) gsap.set(subRef.current, { opacity: 1 });
      return;
    }

    gsap.registerPlugin(ScrollTrigger);

    gsap.set(wordsRef.current, { opacity: 0, y: 32 });
    if (subRef.current) gsap.set(subRef.current, { opacity: 0, y: 12 });

    // Timeline scroll-driven SENZA pin: la sezione scorre normalmente,
    // ma il reveal è ancorato al progresso di scroll attraverso il trigger.
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: root,
        start: "top 75%",
        end: "top 15%",
        scrub: 0.8,
      },
    });

    tl.to(wordsRef.current, {
      opacity: 1,
      y: 0,
      ease: "power2.out",
      stagger: 0.08,
    });
    if (subRef.current) {
      tl.to(subRef.current, { opacity: 1, y: 0, ease: "power2.out" }, "-=0.1");
    }

    return () => {
      tl.scrollTrigger?.kill();
      tl.kill();
    };
  }, []);

  return (
    <section
      ref={rootRef}
      id="manifesto-display"
      className="relative min-h-[80vh] w-full overflow-hidden bg-ivory-50 flex items-center justify-center py-24"
      aria-label="Manifesto Display"
    >
      {/* Sfumatura di fondo radiale */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse at 50% 40%, rgba(226, 201, 132, 0.10) 0%, rgba(180, 139, 62, 0.03) 50%, transparent 80%)",
        }}
      />

      <div className="container-editorial relative text-center max-w-6xl">
        <h2
          className="editorial-title leading-[1.05] tracking-tight"
          style={{ fontSize: "clamp(2.4rem, 8vw, 6.5rem)" }}
        >
          {PHRASE.map((word, i) => (
            <span
              key={i}
              ref={(el) => {
                if (el) wordsRef.current[i] = el;
              }}
              className="inline-block mr-[0.3em] will-change-transform"
            >
              {i === 3 || i === 4 ? (
                <em className="text-gold-500">{word}</em>
              ) : (
                word
              )}
            </span>
          ))}
        </h2>

        <p
          ref={subRef}
          className="mt-8 max-w-xl mx-auto text-base md:text-lg text-ink-600 font-light leading-relaxed will-change-transform"
        >
          La nostra missione non è riempire scaffali, ma costruire percorsi.
        </p>
      </div>
    </section>
  );
}
