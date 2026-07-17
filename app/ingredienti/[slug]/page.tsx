import Link from "next/link";
import { notFound } from "next/navigation";
import { NavBar } from "@/components/NavBar";
import { Footer } from "@/components/Footer";
import { IngredientIcon } from "@/components/IngredientIcon";
import { INGREDIENTS, getIngredient, getProductsWithIngredient } from "@/lib/ingredients";
import type { Metadata } from "next";

interface Props {
  params: { slug: string };
}

export async function generateStaticParams() {
  return INGREDIENTS.map((i) => ({ slug: i.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const ing = getIngredient(params.slug);
  if (!ing) return { title: "Ingrediente — La Fenice" };
  return {
    title: `${ing.name} — Dossier scientifico | La Fenice`,
    description: ing.tagline + " " + ing.intro.split(". ")[0],
  };
}

export default function IngredienteDossier({ params }: Props) {
  const ing = getIngredient(params.slug);
  if (!ing) notFound();

  const relatedProducts = getProductsWithIngredient(ing.slug);

  return (
    <>
      <NavBar />
      <main className="min-h-screen bg-ivory-50 pt-28 pb-24">
        <div className="max-w-4xl mx-auto px-5 md:px-8">
          <Link
            href="/ingredienti"
            className="group inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.28em] text-ink-500 hover:text-gold-700 transition-colors mb-10"
          >
            <svg width="14" height="10" viewBox="0 0 14 10" fill="none" aria-hidden="true" className="group-hover:-translate-x-1 transition-transform duration-300">
              <path d="M13 5 H 1 M 5 1 L 1 5 L 5 9" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span>Torna ai dossier</span>
          </Link>

          {/* HERO */}
          <section className="mb-16 relative">
            <div
              aria-hidden="true"
              className="absolute -top-20 -right-10 w-80 h-80 rounded-full pointer-events-none opacity-40"
              style={{
                background: `radial-gradient(circle, ${ing.tint} 0%, transparent 65%)`,
                filter: "blur(50px)",
              }}
            />
            <div className="relative grid grid-cols-1 md:grid-cols-[auto,1fr] gap-8 md:gap-10 items-center">
              <div style={{ color: ing.tintDeep }}>
                <IngredientIcon name={ing.name} size={110} />
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-[0.32em] text-gold-700 mb-2">
                  Dossier · {ing.family}
                </p>
                <h1 className="editorial-title text-4xl md:text-6xl leading-[0.95] mb-3">
                  {ing.name}
                </h1>
                {ing.nameLatin && (
                  <p className="font-serif italic text-lg mb-6" style={{ color: ing.tintDeep }}>
                    {ing.nameLatin}
                  </p>
                )}
                <p className="font-serif italic text-xl md:text-2xl text-ink-700 leading-relaxed max-w-2xl">
                  {ing.tagline}.
                </p>
              </div>
            </div>
          </section>

          {/* INTRO */}
          <section className="mb-14 max-w-3xl">
            <p className="text-ink-800 font-light text-lg leading-relaxed">
              {ing.intro}
            </p>
          </section>

          {/* SCIENCE */}
          <section className="mb-14 p-8 md:p-10 rounded-2xl border border-ink-100 bg-ivory-100">
            <p className="text-[10px] uppercase tracking-[0.32em] text-gold-700 mb-4">
              Cosa dice la scienza
            </p>
            <h2 className="editorial-title text-2xl md:text-3xl mb-8">
              Evidenze <em className="font-light" style={{ color: ing.tintDeep }}>documentate.</em>
            </h2>
            <div className="space-y-6">
              {ing.science.map((s, i) => (
                <div key={i} className="flex gap-5">
                  <span
                    className="font-serif text-4xl leading-none shrink-0 select-none"
                    style={{ color: ing.tint, opacity: 0.6 }}
                  >
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <p className="text-ink-800 leading-relaxed pt-1">{s}</p>
                </div>
              ))}
            </div>
          </section>

          {/* HOW IT WORKS */}
          <section className="mb-14">
            <p className="text-[10px] uppercase tracking-[0.32em] text-gold-700 mb-3">
              Il meccanismo
            </p>
            <h2 className="editorial-title text-2xl md:text-3xl mb-6">
              Come <em className="font-light" style={{ color: ing.tintDeep }}>agisce.</em>
            </h2>
            <p className="font-serif italic text-lg md:text-xl leading-relaxed text-ink-800 max-w-3xl">
              {ing.howItWorks}
            </p>
          </section>

          {/* SOLVES */}
          <section className="mb-14">
            <p className="text-[10px] uppercase tracking-[0.32em] text-gold-700 mb-3">
              Cosa risolve
            </p>
            <h2 className="editorial-title text-2xl md:text-3xl mb-8">
              I problemi <em className="font-light" style={{ color: ing.tintDeep }}>concreti.</em>
            </h2>
            <ul className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {ing.solves.map((s, i) => (
                <li
                  key={i}
                  className="flex items-start gap-3 p-5 rounded-xl border border-ink-100 bg-ivory-100"
                >
                  <span
                    className="w-1.5 h-1.5 rounded-full mt-2 shrink-0"
                    style={{ background: ing.tintDeep }}
                  />
                  <span className="text-ink-800 leading-relaxed">{s}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* CAUTIONS */}
          {ing.cautions.length > 0 && (
            <section className="mb-14 p-6 md:p-8 rounded-2xl border" style={{ borderColor: `${ing.tintDeep}44`, background: `${ing.tint}0f` }}>
              <p className="text-[10px] uppercase tracking-[0.32em] mb-3" style={{ color: ing.tintDeep }}>
                Cautele
              </p>
              <ul className="space-y-2">
                {ing.cautions.map((c, i) => (
                  <li key={i} className="text-sm text-ink-700 leading-relaxed">
                    · {c}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* RELATED PRODUCTS */}
          {relatedProducts.length > 0 && (
            <section className="mb-14 pt-12 border-t border-ink-100">
              <p className="text-[10px] uppercase tracking-[0.32em] text-gold-700 mb-3">
                Lo trovi in
              </p>
              <h2 className="editorial-title text-2xl md:text-3xl mb-8">
                I nostri prodotti che <em className="font-light" style={{ color: ing.tintDeep }}>lo contengono.</em>
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {relatedProducts.slice(0, 6).map((p) => (
                  <Link
                    key={p.slug}
                    href={`/#prodotti`}
                    className="flex items-center justify-between p-5 rounded-xl border border-ink-100 bg-ivory-100 hover:border-gold-400 hover:shadow-gold-soft transition-all duration-300 group"
                  >
                    <div>
                      <p className="text-[10px] uppercase tracking-[0.28em] text-gold-700 mb-1">
                        {p.brand}
                      </p>
                      <p className="font-serif text-lg text-ink-900">{p.name}</p>
                    </div>
                    <span className="text-ink-500 group-hover:text-gold-700 group-hover:translate-x-1 transition-all">→</span>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {/* CTA to diagnostic */}
          <section className="pt-8 border-t border-ink-100">
            <div className="p-8 md:p-10 rounded-2xl" style={{ background: `linear-gradient(135deg, ${ing.tint}18 0%, ${ing.tintDeep}0d 100%)`, border: `1px solid ${ing.tint}55` }}>
              <p className="text-[10px] uppercase tracking-[0.32em] mb-3" style={{ color: ing.tintDeep }}>
                Non sai da dove iniziare?
              </p>
              <h3 className="editorial-title text-2xl md:text-3xl mb-4">
                Scopri il tuo rituale in 2 minuti.
              </h3>
              <p className="text-ink-700 font-light mb-6 max-w-xl">
                Un breve diagnostico ti aiuta a capire quali molecole servono davvero alla tua condizione — e in quali prodotti trovarle.
              </p>
              <Link
                href="/#diagnostico"
                className="inline-flex items-center gap-2.5 px-6 py-3 bg-ink-800 text-ivory-50 rounded-lg hover:bg-ink-900 transition-colors text-sm font-serif"
              >
                Inizia il diagnostico
                <svg width="12" height="10" viewBox="0 0 14 10" fill="none">
                  <path d="M1 5h12M8 1l5 4-5 4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </Link>
            </div>
          </section>
        </div>
        <Footer />
      </main>
    </>
  );
}
