"use client";

import { useState } from "react";
import AutoScroll from "embla-carousel-auto-scroll";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
} from "@/components/ui/carousel";
import { SocialTooltip } from "@/components/ui/social-media";
import { SOCIAL_ITEMS } from "@/lib/social";

/**
 * BrandsMarquee — caroselo orizzontale infinito dei brand distribuiti.
 *
 * Adattato dal template shadcn "Logos3" al tema La Fenice (Oro su Light):
 *  - Niente "Trusted by these companies" — copy editoriale italiano
 *  - Heading in serif Bodoni Moda con eyebrow oro
 *  - Sfondo coerente con le altre sezioni (ivory-100)
 *  - Mask laterale in ivory-100 invece di "background" (era pensato per dark)
 *  - Loghi in grayscale dim → al hover tornano colore originale
 *    (filtro elegante per uniformare colori troppo eterogenei tra brand)
 *  - Velocità lenta, cinematografica (speed=0.5)
 *
 * I file dei loghi devono essere caricati in `public/brands/` con i nomi:
 *  - tahe.png
 *  - cadiveu.png
 *  - samudra.png
 */

interface Brand {
  id: string;
  name: string;
  image: string;
  /** Classe per controllare l'altezza specifica del singolo logo (alcuni sono più alti) */
  className?: string;
}

const BRANDS: Brand[] = [
  {
    id: "tahe",
    name: "Tahe",
    image: "/brands/tahe.svg",
    className: "h-10 md:h-12 w-auto",
  },
  {
    id: "cadiveu",
    name: "Cadiveu Professional",
    image: "/brands/cadiveu.svg",
    className: "h-12 md:h-14 w-auto",
  },
  {
    id: "samudra",
    name: "Samudra Wellness",
    image: "/brands/samudra.svg",
    className: "h-14 md:h-16 w-auto",
  },
];

// Per il marquee infinito serve ridondanza: ripeto la lista più volte così
// l'autoscroll non lascia "vuoti" tra un ciclo e l'altro a viewport larghe.
const TRACK = [...BRANDS, ...BRANDS, ...BRANDS, ...BRANDS];

/**
 * BrandSlot — slot del singolo logo con fallback elegante.
 * Se l'immagine non carica (file non ancora salvato in public/brands/),
 * mostra il nome del brand in Bodoni Moda → niente 404 nella console e
 * il marquee resta visualmente coerente.
 */
function BrandSlot({ brand }: { brand: Brand }) {
  const [failed, setFailed] = useState(false);
  return (
    <div className="mx-8 md:mx-12 flex shrink-0 items-center justify-center h-24">
      {failed ? (
        <span className="font-serif text-2xl md:text-3xl tracking-wide text-ink-700 opacity-60 transition-opacity duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] hover:opacity-100 hover:text-gold-700">
          {brand.name}
        </span>
      ) : (
        <img
          src={brand.image}
          alt={brand.name}
          loading="lazy"
          onError={() => setFailed(true)}
          className={[
            brand.className,
            "object-contain grayscale opacity-70",
            "transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]",
            "hover:grayscale-0 hover:opacity-100",
          ].join(" ")}
        />
      )}
    </div>
  );
}

export function BrandsMarquee() {
  return (
    <section
      id="brands"
      className="relative py-24 md:py-32 bg-ivory-100 border-t border-ink-100"
      aria-label="I marchi che distribuiamo"
    >
      <div className="container-editorial text-center">
        <div className="flex items-center justify-center gap-4 mb-6">
          <div className="rule-gold-h" />
          <span className="editorial-eyebrow">I marchi che selezioniamo</span>
          <div className="rule-gold-h" />
        </div>
        <h2 className="editorial-title text-3xl md:text-4xl lg:text-5xl leading-tight mb-3">
          Tre linee.
          <br />
          <em className="text-gold-500">Una visione.</em>
        </h2>
        <p className="max-w-xl mx-auto text-ink-600 font-light leading-relaxed">
          Distribuiamo poche linee professionali, scelte una a una dopo mesi di
          test in salone. Ogni marchio risponde a un'esigenza diversa, mai
          ridondante.
        </p>
      </div>

      <div className="mt-14 md:mt-20">
        <div className="relative mx-auto flex items-center justify-center max-w-6xl">
          <Carousel
            opts={{ loop: true, align: "start", dragFree: true }}
            plugins={[
              AutoScroll({
                playOnInit: true,
                speed: 0.5, // lento, cinematografico
                stopOnInteraction: false,
                stopOnMouseEnter: true, // pausa eleganti su hover
              }),
            ]}
            className="overflow-hidden"
          >
            <CarouselContent className="ml-0">
              {TRACK.map((brand, i) => (
                <CarouselItem
                  key={`${brand.id}-${i}`}
                  className="flex basis-1/2 justify-center pl-0 sm:basis-1/3 md:basis-1/4 lg:basis-1/5"
                >
                  <BrandSlot brand={brand} />
                </CarouselItem>
              ))}
            </CarouselContent>
          </Carousel>

          {/* Mask laterali — fade verso il colore della sezione (ivory-100) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 w-16 md:w-32 bg-gradient-to-r from-ivory-100 to-transparent"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 w-16 md:w-32 bg-gradient-to-l from-ivory-100 to-transparent"
          />
        </div>
      </div>

      {/* Invito ai social — sotto il marquee, con filetti oro laterali */}
      <div className="mt-20 md:mt-24 container-editorial">
        <div className="flex flex-col items-center gap-5">
          <div className="flex items-center gap-4">
            <span className="h-px w-12 bg-gradient-to-r from-transparent to-gold-400" />
            <span className="font-serif italic text-[11px] tracking-[0.42em] uppercase text-gold-700">
              Seguici nel viaggio
            </span>
            <span className="h-px w-12 bg-gradient-to-l from-transparent to-gold-400" />
          </div>
          <SocialTooltip items={SOCIAL_ITEMS} />
        </div>
      </div>
    </section>
  );
}
