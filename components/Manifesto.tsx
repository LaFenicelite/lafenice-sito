"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitChars } from "./SplitChars";
import { CeremonyMarker } from "./CeremonyMarker";

/**
 * Manifesto — sezione narrativa con scroll-triggered text reveal.
 * Ogni paragrafo entra in vista con un fade morbido + leggero traslamento verticale.
 * Sullo sfondo: pattern di linee dorate sottili che evocano la struttura
 * di un capello al microscopio (placeholder, sostituibile con asset reale).
 */

// PLACEHOLDER: contenuti definitivi del manifesto — sostituire con copy reale del brand
const PARAGRAPHS = [
  "Non crediamo nel cosmetico come oggetto. Crediamo nel cosmetico come strumento.",
  "Ogni capello racconta una storia di salute. Ogni pelle è un linguaggio. La Fenice ascolta, interpreta, e propone — mai impone.",
  "Selezioniamo poche linee professionali. Le conosciamo nei loro principi attivi, nei loro limiti, nei loro punti di forza. Quando consigliamo, è perché abbiamo studiato.",
  "Crediamo che la bellezza autentica sia la conseguenza di una cura precisa. Mai il contrario.",
];

export function Manifesto() {
  const rootRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const patternRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    // Reveal classici (intersection observer) per i paragrafi/eyebrow
    const paras = root.querySelectorAll<HTMLElement>("[data-reveal]");
    const eyebrows = root.querySelectorAll<HTMLElement>("[data-reveal-eyebrow]");

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            (e.target as HTMLElement).dataset.in = "1";
            io.unobserve(e.target);
          }
        }
      },
      { threshold: 0.2, rootMargin: "0px 0px -10% 0px" }
    );
    [...Array.from(paras), ...Array.from(eyebrows)].forEach((el) =>
      io.observe(el)
    );

    // === Scroll-driven (GSAP ScrollTrigger) ===
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let scrubTitle: gsap.core.Tween | null = null;
    let parallaxPattern: gsap.core.Tween | null = null;

    if (!reducedMotion) {
      gsap.registerPlugin(ScrollTrigger);

      // Titolo in scrub: opacity+translate legati esattamente alla posizione di scroll
      if (titleRef.current) {
        gsap.set(titleRef.current, { opacity: 0.0, y: 60 });
        scrubTitle = gsap.to(titleRef.current, {
          opacity: 1,
          y: 0,
          ease: "power2.out",
          scrollTrigger: {
            trigger: titleRef.current,
            start: "top 95%",
            end: "top 40%",
            scrub: 1.2,
          },
        });
      }

      // Pattern di sfondo che scorre più LENTAMENTE del contenuto (parallax depth)
      if (patternRef.current) {
        parallaxPattern = gsap.to(patternRef.current, {
          yPercent: -20,
          ease: "none",
          scrollTrigger: {
            trigger: root,
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          },
        });
      }
    }

    return () => {
      io.disconnect();
      scrubTitle?.scrollTrigger?.kill();
      scrubTitle?.kill();
      parallaxPattern?.scrollTrigger?.kill();
      parallaxPattern?.kill();
    };
  }, []);

  return (
    <section
      ref={rootRef}
      id="manifesto"
      className="relative py-32 md:py-44 overflow-hidden bg-ivory-50"
    >
      {/* Pattern di linee dorate sottili sullo sfondo (parallax depth) */}
      <div
        ref={patternRef}
        aria-hidden="true"
        className="absolute inset-x-0 -top-[10vh] -bottom-[10vh] opacity-[0.06] pointer-events-none will-change-transform"
        style={{
          backgroundImage: `repeating-linear-gradient(
            115deg,
            transparent 0px,
            transparent 32px,
            #b48b3e 32px,
            #b48b3e 32.6px,
            transparent 32.6px,
            transparent 60px,
            #7d5d24 60px,
            #7d5d24 60.4px
          )`,
        }}
      />

      <div className="container-editorial relative">
        <CeremonyMarker className="mb-6" />
        <div
          data-reveal-eyebrow
          className="reveal-eyebrow flex items-center gap-4 mb-12"
        >
          <div className="rule-gold-h" />
          <span className="editorial-eyebrow">Manifesto</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 md:gap-16">
          <div className="md:col-span-5">
            <h2
              ref={titleRef}
              className="editorial-title text-4xl md:text-5xl lg:text-6xl leading-tight will-change-transform"
            >
              <SplitChars text="Cura prima" />
              <br />
              <SplitChars text="di tutto." delay={0.3} />
            </h2>
          </div>

          <div className="md:col-span-7 md:col-start-7 lg:col-span-6 lg:col-start-7">
            <div className="space-y-7">
              {PARAGRAPHS.map((p, i) => (
                <p
                  key={i}
                  data-reveal
                  data-delay={i * 120}
                  className="reveal text-lg md:text-xl leading-relaxed text-ink-800 font-light"
                >
                  {p}
                </p>
              ))}
            </div>

            <div data-reveal className="reveal mt-12 flex items-center gap-4">
              <div className="rule-gold-h" />
              <span className="text-xs uppercase tracking-editorial text-gold-600">
                Carmine — Fondatore
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Le regole .reveal e .reveal-eyebrow vivono in globals.css per
          evitare hydration mismatch da template-literal inline. */}
    </section>
  );
}
