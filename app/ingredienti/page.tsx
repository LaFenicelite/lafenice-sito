import Link from "next/link";
import { NavBar } from "@/components/NavBar";
import { Footer } from "@/components/Footer";
import { INGREDIENTS } from "@/lib/ingredients";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Dossier ingredienti — La Fenice",
  description:
    "Le molecole al centro dei nostri prodotti, con la scienza spiegata in modo divulgativo. Aloe vera, ceramidi, pantenolo, inulina e altri attivi essenziali della cosmetica funzionale.",
};

export default function IngredientiIndex() {
  return (
    <>
      <NavBar />
      <main className="min-h-screen bg-ivory-50 pt-28 pb-24">
        <div className="max-w-6xl mx-auto px-5 md:px-8">
          <Link
            href="/"
            className="group inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.28em] text-ink-500 hover:text-gold-700 transition-colors mb-10"
          >
            <svg width="14" height="10" viewBox="0 0 14 10" fill="none" aria-hidden="true" className="group-hover:-translate-x-1 transition-transform duration-300">
              <path d="M13 5 H 1 M 5 1 L 1 5 L 5 9" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span>Torna al sito</span>
          </Link>

          <div className="max-w-3xl mb-16">
            <p className="text-[10px] uppercase tracking-[0.32em] text-gold-700 mb-3">
              Dossier scientifici
            </p>
            <h1 className="editorial-title text-4xl md:text-6xl mb-6 leading-[1.05]">
              Le molecole che <em className="font-light text-gold-600">funzionano davvero.</em>
            </h1>
            <p className="text-ink-600 font-light text-lg leading-relaxed">
              La cosmetica funzionale non è marketing: è biochimica. Per ogni attivo che scegliamo, ecco cosa dice la ricerca — spiegata in modo che chiunque possa capire.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {INGREDIENTS.map((ing) => (
              <Link
                key={ing.slug}
                href={`/ingredienti/${ing.slug}`}
                className="group relative border border-ink-100 bg-ivory-100 p-6 md:p-7 transition-all duration-300 ease-cinematic hover:border-gold-400 hover:shadow-gold-soft hover:-translate-y-1 rounded-2xl overflow-hidden"
              >
                <div
                  aria-hidden="true"
                  className="absolute -top-16 -right-16 w-40 h-40 rounded-full pointer-events-none opacity-30 group-hover:opacity-60 transition-opacity duration-500"
                  style={{
                    background: `radial-gradient(circle, ${ing.tint} 0%, transparent 70%)`,
                    filter: "blur(20px)",
                  }}
                />
                <div className="relative">
                  <p className="text-[10px] uppercase tracking-[0.28em] text-gold-700 mb-3">
                    {ing.family}
                  </p>
                  <h3 className="font-serif text-2xl md:text-[26px] leading-tight text-ink-900 mb-1">
                    {ing.name}
                  </h3>
                  {ing.nameLatin && (
                    <p className="font-serif italic text-sm text-ink-500 mb-4">
                      {ing.nameLatin}
                    </p>
                  )}
                  <p className="text-ink-700 font-light leading-relaxed text-sm mb-6">
                    {ing.tagline}
                  </p>
                  <div className="flex items-center gap-3 pt-3 border-t border-ink-100/60">
                    <span className="text-[10px] uppercase tracking-[0.32em] text-ink-600 group-hover:text-gold-700 transition-colors">
                      Apri dossier
                    </span>
                    <span className="flex-1 h-px transition-all duration-500 origin-left"
                      style={{
                        background: `linear-gradient(to right, ${ing.tint}, ${ing.tintDeep})`,
                        transform: "scaleX(0.4)",
                      }}
                    />
                    <span className="inline-block text-ink-500 group-hover:text-gold-700 transition-all duration-400 group-hover:translate-x-1">
                      →
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
        <Footer />
      </main>
    </>
  );
}
