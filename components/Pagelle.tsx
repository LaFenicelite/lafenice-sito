"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitChars } from "./SplitChars";
import { CeremonyMarker } from "./CeremonyMarker";

/**
 * Pagelle — carosello orizzontale con snap scrolling delle pagelle dei professionisti.
 * Foto B/N virata oro (placeholder con avatar generato), citazione, nome, salone, città.
 */

type Pagella = {
  id: string;
  author: string;
  salon: string;
  city: string;
  quote: string;
  role: string;
  /** Voto in stile pagella scolastica: 6, 7, 8, 9, 9½, 10, 10 e lode */
  voto: string;
  /** Prodotto recensito (nome breve). */
  prodottoRecensito: string;
  /** Materie di valutazione (2-3 aspetti giudicati). */
  materie: Array<{ label: string; voto: string }>;
};

// PLACEHOLDER: pagelle definitive con foto reali — al momento avatar generati
const PAGELLE: Pagella[] = [
  {
    id: "p1",
    author: "Marco Vincenti",
    salon: "Atelier Capelli",
    city: "Cerignola",
    role: "Hair Designer",
    voto: "9½",
    prodottoRecensito: "Tahe Protection Cream",
    materie: [
      { label: "Efficacia", voto: "10" },
      { label: "Facilità d'uso", voto: "9" },
      { label: "Resa in salone", voto: "9" },
    ],
    quote:
      "Il mio preferito per chiudere le squame dopo una decolorazione. Risultato visibile al primo passaggio, mai un cliente deluso.",
  },
  {
    id: "p2",
    author: "Giuliana Pace",
    salon: "Studio Hair",
    city: "Roma",
    role: "Color Specialist",
    voto: "10 e lode",
    prodottoRecensito: "Consulenza La Fenice",
    materie: [
      { label: "Onestà", voto: "10" },
      { label: "Competenza", voto: "10" },
      { label: "Cura del cliente", voto: "10" },
    ],
    quote:
      "Lavoro con La Fenice da quattro anni. Carmine è l'unico distributore che mi ha mai detto 'questo prodotto non fa per te'. Onestà rara.",
  },
  {
    id: "p3",
    author: "Eleonora De Simone",
    salon: "Eleonora Beauty",
    city: "Napoli",
    role: "Hair Stylist",
    voto: "9",
    prodottoRecensito: "Samudra Shampoo Doccia",
    materie: [
      { label: "Efficacia", voto: "9" },
      { label: "Prezzo", voto: "8" },
      { label: "Fidelizzazione", voto: "10" },
    ],
    quote:
      "La consulenza tricologica che fornisce è di livello clinico. Ho ridotto del 40% i resi prodotto da quando lavoro con loro.",
  },
  {
    id: "p4",
    author: "Riccardo Mastella",
    salon: "Riccardo Hair Lab",
    city: "Bari",
    role: "Direttore Artistico",
    voto: "9",
    prodottoRecensito: "Catalogo intero",
    materie: [
      { label: "Selezione", voto: "10" },
      { label: "Coerenza brand", voto: "9" },
      { label: "Facilità di gestione", voto: "8" },
    ],
    quote:
      "Pochi prodotti, scelti bene. Esattamente quello che serve a un salone che fa qualità, non volume.",
  },
  {
    id: "p5",
    author: "Antonia Ruffo",
    salon: "AT Parrucchieri",
    city: "Crotone",
    role: "Owner",
    voto: "10",
    prodottoRecensito: "Protocollo Brasil Cacau",
    materie: [
      { label: "Risultato estetico", voto: "10" },
      { label: "Durata trattamento", voto: "9" },
      { label: "Passaparola generato", voto: "10" },
    ],
    quote:
      "Il loro protocollo Brasil Cacau ha trasformato il mio salone. Ho una lista d'attesa di sei settimane.",
  },
  {
    id: "p6",
    author: "Sara Loparco",
    salon: "Sara Beauty Concept",
    city: "Lecce",
    role: "Hair & Skin Therapist",
    voto: "10",
    prodottoRecensito: "Tahe Protection Dual",
    materie: [
      { label: "Fiducia personale", voto: "10" },
      { label: "Versatilità", voto: "9" },
      { label: "Riacquisto cliente", voto: "10" },
    ],
    quote:
      "Quando un cliente mi chiede 'cosa userebbe lei?', io rispondo: questo. È il livello di fiducia che La Fenice mi dà.",
  },
];

export function Pagelle() {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  function scrollBy(delta: number) {
    const el = scrollerRef.current;
    if (!el) return;
    el.scrollBy({ left: delta, behavior: "smooth" });
  }

  // === Horizontal scroll driven by vertical scroll (solo desktop) ===
  useEffect(() => {
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reducedMotion) return;
    if (window.innerWidth < 1024) return; // solo desktop (lg+)

    const section = sectionRef.current;
    const track = trackRef.current;
    if (!section || !track) return;

    gsap.registerPlugin(ScrollTrigger);

    // Distanza orizzontale da percorrere = larghezza traccia - viewport
    const computeDistance = () =>
      Math.max(0, track.scrollWidth - window.innerWidth + 96);

    const tween = gsap.to(track, {
      x: () => -computeDistance(),
      ease: "none",
      scrollTrigger: {
        trigger: section,
        start: "top top+=64", // dopo la navbar
        end: () => `+=${computeDistance()}`,
        pin: true,
        scrub: 1.0,
        anticipatePin: 1,
        invalidateOnRefresh: true,
      },
    });

    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
    };
  }, []);

  return (
    <section ref={sectionRef} id="pagelle" className="relative py-32 md:py-44 bg-ivory-100 overflow-hidden">
      <div className="container-editorial">
        <CeremonyMarker className="mb-4" />
        <div className="mb-14 flex items-end justify-between gap-6 flex-col md:flex-row">
          <div>
            <div className="flex items-center gap-4 mb-4">
              <div className="rule-gold-h" />
              <span className="editorial-eyebrow">Le Pagelle</span>
            </div>
            <h2 className="editorial-title text-4xl md:text-5xl lg:text-6xl">
              <SplitChars text="I professionisti" />
              <br />
              <em className="text-gold-500 font-serif italic">
                <SplitChars text="parlano" delay={0.32} />
              </em>{" "}
              <SplitChars text="di noi." delay={0.55} />
            </h2>
          </div>
          <p className="max-w-sm text-ink-600 font-light leading-relaxed">
            Nessun rating, nessuna stellina, nessuna media. Solo le voci di chi
            lavora ogni giorno con le nostre linee, raccolte una per una.
          </p>
        </div>
      </div>

      <div className="relative">
        {/* Mobile/tablet: scroll orizzontale manuale snap.
            Desktop (lg+): la track viene tradotta orizzontalmente in
            funzione dello scroll verticale (pin via GSAP ScrollTrigger). */}
        <div
          ref={scrollerRef}
          className="flex gap-6 overflow-x-auto lg:overflow-visible pb-4 snap-x snap-mandatory lg:snap-none scroll-smooth px-6 md:px-12 lg:px-24 scrollbar-hidden"
          style={{ scrollbarWidth: "none" }}
        >
          <div ref={trackRef} className="flex gap-6 lg:will-change-transform">
            {PAGELLE.map((p) => (
              <PagellaCard key={p.id} pagella={p} />
            ))}
            <div className="flex-none w-6" aria-hidden="true" />
          </div>
        </div>

        {/* Pulsanti scroll (visibili solo sotto desktop dove il pin non è attivo) */}
        <div className="container-editorial mt-8 flex items-center justify-end gap-3 lg:hidden">
          <CarouselButton onClick={() => scrollBy(-360)} dir="left" />
          <CarouselButton onClick={() => scrollBy(360)} dir="right" />
        </div>
      </div>

      {/* .scrollbar-hidden definita in globals.css */}
    </section>
  );
}

function PagellaCard({ pagella }: { pagella: Pagella }) {
  return (
    <article className="flex-none w-[320px] md:w-[380px] snap-start bg-ivory-50 border-2 border-ink-100 rounded-2xl transition-all duration-500 ease-cinematic hover:border-gold-400 hover:shadow-gold-soft overflow-hidden">
      {/* Intestazione pagella — stile timbro istituzionale */}
      <header className="relative px-6 pt-6 pb-4 border-b-2 border-dashed border-gold-200/70">
        <div className="flex items-start justify-between gap-4 mb-4">
          <div>
            <p className="text-[9px] uppercase tracking-[0.32em] text-gold-700 mb-1">
              Pagella del Professionista
            </p>
            <p className="text-[10px] text-ink-500 font-light">
              Anno {new Date().getFullYear()} · A.S. cosmetica funzionale
            </p>
          </div>
          {/* Sigillo/timbro voto — occhio-catturante */}
          <div
            className="shrink-0 h-16 w-16 rounded-full flex flex-col items-center justify-center relative"
            style={{
              border: "2px solid #b48b3e",
              background:
                "radial-gradient(circle at 35% 30%, rgba(255,255,255,0.6) 0%, rgba(226,201,132,0.2) 40%, transparent 100%)",
            }}
          >
            <span className="font-serif text-2xl leading-none text-gold-800">
              {pagella.voto}
            </span>
            <span className="text-[7px] uppercase tracking-[0.28em] text-gold-700 mt-0.5">
              /10
            </span>
          </div>
        </div>

        {/* Materia (il prodotto recensito) */}
        <div>
          <p className="text-[9px] uppercase tracking-[0.28em] text-ink-500 mb-0.5">
            Prodotto valutato
          </p>
          <p className="font-serif text-base text-ink-900 leading-tight">
            {pagella.prodottoRecensito}
          </p>
        </div>
      </header>

      {/* Griglia materie — come un vero registro */}
      <div className="px-6 py-4 bg-ivory-100/60 border-b border-ink-100">
        <p className="text-[9px] uppercase tracking-[0.28em] text-gold-700 mb-3">
          Voti per materia
        </p>
        <ul className="space-y-1.5">
          {pagella.materie.map((m) => (
            <li key={m.label} className="flex items-baseline justify-between gap-3 text-sm">
              <span className="text-ink-700 font-light truncate">{m.label}</span>
              <span className="border-b border-dotted border-ink-300 flex-1 relative -bottom-1" aria-hidden="true" />
              <span className="font-serif text-ink-900 tabular-nums shrink-0">{m.voto}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Motivazione — la citazione */}
      <div className="px-6 py-5">
        <p className="text-[9px] uppercase tracking-[0.28em] text-gold-700 mb-2">
          Giudizio
        </p>
        <p className="font-serif italic text-base leading-relaxed text-ink-800">
          &ldquo;{pagella.quote}&rdquo;
        </p>
      </div>

      {/* Firma docente — footer pagella */}
      <footer className="px-6 pb-5 pt-3 border-t border-dashed border-gold-200/70 flex items-center gap-3">
        <div
          className="shrink-0 h-11 w-11 rounded-full flex items-center justify-center"
          style={{
            background: "linear-gradient(135deg, #e2c984 0%, #7d5d24 100%)",
            color: "#faf7f0",
          }}
        >
          <span className="font-serif text-base">
            {pagella.author
              .split(" ")
              .map((s) => s[0])
              .join("")
              .slice(0, 2)}
          </span>
        </div>
        <div className="min-w-0">
          <p className="text-[9px] uppercase tracking-[0.28em] text-ink-500">
            Firma del docente
          </p>
          <p className="font-serif italic text-sm text-ink-900 leading-tight">
            {pagella.author}
          </p>
          <p className="text-[10px] text-ink-500 font-light leading-tight">
            {pagella.role} · {pagella.salon} · {pagella.city}
          </p>
        </div>
      </footer>
    </article>
  );
}

function CarouselButton({
  onClick,
  dir,
}: {
  onClick: () => void;
  dir: "left" | "right";
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={dir === "left" ? "Scorri indietro" : "Scorri avanti"}
      className="flex h-11 w-11 items-center justify-center border border-ink-200 text-ink-700 hover:border-gold-400 hover:text-gold-700 transition-all duration-400 cursor-pointer"
    >
      <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
        {dir === "left" ? (
          <path d="M9 2L4 7l5 5" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
        ) : (
          <path d="M5 2l5 5-5 5" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
        )}
      </svg>
    </button>
  );
}
