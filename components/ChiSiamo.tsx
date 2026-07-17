"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useScroll, useTransform, motion } from "framer-motion";
import { SplitChars } from "./SplitChars";
import { CeremonyMarker } from "./CeremonyMarker";

/**
 * ChiSiamo — sezione narrativa sul fondatore e sulla missione.
 * Il ritratto si rivela con un clip-path che si apre dal centro durante
 * lo scroll (effetto "sipario" cinematografico).
 */

export function ChiSiamo() {
  const portraitRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLElement>(null);
  // micro-parallax sul ritratto rispetto allo scroll della sezione
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });
  const portraitParallaxY = useTransform(scrollYProgress, [0, 1], [-40, 40]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!portraitRef.current) return;
    gsap.registerPlugin(ScrollTrigger);

    // Stato iniziale: clip-path chiuso al centro (linea verticale sottile)
    gsap.set(portraitRef.current, {
      clipPath: "inset(0% 50% 0% 50%)",
    });
    const tw = gsap.to(portraitRef.current, {
      clipPath: "inset(0% 0% 0% 0%)",
      ease: "power3.out",
      scrollTrigger: {
        trigger: portraitRef.current,
        start: "top 88%",
        end: "top 40%",
        scrub: 1.2,
      },
    });
    return () => {
      tw.scrollTrigger?.kill();
      tw.kill();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      id="chi-siamo"
      className="relative py-32 md:py-44 bg-ivory-50"
    >
      <div className="container-editorial">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 md:gap-16 items-start">
          {/* Ritratto */}
          <motion.div
            className="md:col-span-5 lg:col-span-4"
            style={{ y: portraitParallaxY }}
          >
            <div
              ref={portraitRef}
              className="relative aspect-[3/4] max-w-sm mx-auto md:mx-0 will-change-[clip-path]"
            >
              {/* PLACEHOLDER: foto B/N virata oro del fondatore — sostituire con immagine reale */}
              <div
                className="absolute inset-0 flex items-center justify-center overflow-hidden"
                style={{
                  background:
                    "linear-gradient(160deg, #3a342a 0%, #1c1a14 50%, #0f0d09 100%)",
                }}
              >
                <div
                  aria-hidden="true"
                  className="absolute inset-0 opacity-30"
                  style={{
                    backgroundImage:
                      "radial-gradient(circle at 30% 25%, rgba(226,201,132,0.5) 0%, transparent 55%)",
                  }}
                />
                <div className="relative text-center px-8">
                  <p
                    className="font-serif text-7xl"
                    style={{ color: "#e2c984" }}
                  >
                    C
                  </p>
                  <div className="rule-gold-h mx-auto my-4" />
                  <p className="text-[10px] uppercase tracking-editorial text-gold-300">
                    Carmine
                  </p>
                  <p className="text-[10px] tracking-editorial text-gold-200/70 mt-1">
                    Fondatore
                  </p>
                </div>
              </div>
              <div
                aria-hidden="true"
                className="absolute inset-3 border border-gold-400 pointer-events-none"
              />
            </div>
          </motion.div>

          {/* Testo */}
          <div className="md:col-span-7 lg:col-span-7 lg:col-start-6">
            <CeremonyMarker className="mb-4 items-start" variant="minimal" />
            <div className="flex items-center gap-4 mb-6">
              <div className="rule-gold-h" />
              <span className="editorial-eyebrow">Chi siamo</span>
            </div>
            <h2 className="editorial-title text-4xl md:text-5xl mb-8 leading-tight">
              <SplitChars text="La Fenice nasce" />
              <br />
              <SplitChars text="da una stanchezza." delay={0.32} />
            </h2>

            <div className="space-y-6 text-ink-800 font-light leading-relaxed text-lg max-w-2xl">
              <p>
                {/* PLACEHOLDER: copy reale fornito dal fondatore */}
                Per anni ho lavorato dietro al banco di un salone, poi al
                tavolo di un distributore. Ho visto centinaia di prodotti
                arrivare con la stessa promessa, ripetuta in dieci formati
                diversi.
              </p>
              <p>
                Ho fondato La Fenice perché credo che il mestiere della
                consulenza valga di più della logica del catalogo. Ai miei
                clienti — saloni, spa, hotel — devo l'onestà di sapere quando
                un prodotto non fa per loro. Lo faccio dal 2018, in cinque
                regioni del centro-sud Italia, una stretta di mano alla volta.
              </p>
              <p className="text-ink-600">
                Le linee che porto in valigia sono poche, scelte con
                ostinazione. Tahe, Cadiveu, Samudra Wellness — ogni partnership
                è nata dopo mesi di test sul campo.
              </p>
            </div>

            <div className="mt-10 grid grid-cols-3 gap-6 max-w-xl">
              <Stat n="5" label="Regioni servite" />
              <Stat n="3" label="Linee distribuite" />
              <Stat n="2018" label="Anno di fondazione" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Stat({ n, label }: { n: string; label: string }) {
  return (
    <div className="border-t border-gold-300 pt-4">
      <p className="font-serif text-3xl md:text-4xl text-ink-900">{n}</p>
      <p className="editorial-eyebrow text-ink-500 mt-1">{label}</p>
    </div>
  );
}
