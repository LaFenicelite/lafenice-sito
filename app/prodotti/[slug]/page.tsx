import { notFound } from "next/navigation";
import Link from "next/link";
import { NavBar } from "@/components/NavBar";
import { Footer } from "@/components/Footer";
import { MiniPhoenix } from "@/components/MiniPhoenix";
import { GoldButton } from "@/components/ui/gold-button";
import { PRODUCTS, getProductBySlug } from "@/lib/products";
import type { Metadata } from "next";

export async function generateStaticParams() {
  return PRODUCTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const p = getProductBySlug(params.slug);
  if (!p) return { title: "Prodotto non trovato — La Fenice" };
  return {
    title: `${p.name} — ${p.brand} — La Fenice`,
    description: p.indications,
  };
}

export default function ProductPage({ params }: { params: { slug: string } }) {
  const product = getProductBySlug(params.slug);
  if (!product) notFound();

  const related = PRODUCTS.filter(
    (p) =>
      p.slug !== product.slug &&
      (p.category === product.category ||
        p.problem.some((x) => product.problem.includes(x)))
  ).slice(0, 3);

  return (
    <main className="relative bg-ivory-50">
      <NavBar />

      {/* Breadcrumb */}
      <div className="container-editorial pt-28 pb-4">
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-2 text-[11px] uppercase tracking-editorial text-ink-500"
        >
          <Link href="/" className="hover:text-gold-600 transition-colors">
            Home
          </Link>
          <span>/</span>
          <Link
            href="/#prodotti"
            className="hover:text-gold-600 transition-colors"
          >
            Prodotti
          </Link>
          <span>/</span>
          <span className="text-ink-700">{product.name}</span>
        </nav>
      </div>

      {/* Hero prodotto */}
      <section className="container-editorial py-12 md:py-20">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 md:gap-16">
          {/* Left: phoenix tinta prodotto */}
          <div className="md:col-span-5">
            <div
              className="relative aspect-square flex items-center justify-center p-10"
              style={{
                background: `linear-gradient(160deg, ${product.tint}22 0%, ${product.tintDeep}10 70%, transparent 100%)`,
              }}
            >
              <div
                aria-hidden="true"
                className="absolute inset-0"
                style={{
                  background: `radial-gradient(circle at 50% 50%, ${product.tint}22 0%, transparent 60%)`,
                }}
              />
              <div className="relative">
                <MiniPhoenix
                  tint={product.tint}
                  tintDeep={product.tintDeep}
                  size={300}
                />
              </div>
            </div>
          </div>

          {/* Right: contenuto */}
          <div className="md:col-span-7 lg:col-span-6">
            <p className="editorial-eyebrow mb-3">
              {product.brand} — {product.line}
            </p>
            <h1 className="editorial-title text-4xl md:text-5xl mb-4 leading-tight">
              {product.name}
            </h1>
            <p className="text-sm uppercase tracking-editorial text-ink-500 mb-8">
              {product.category} · {product.format}
            </p>

            <section className="mb-8">
              <p className="text-[11px] uppercase tracking-editorial text-gold-600 mb-2">
                Indicato per
              </p>
              <p className="text-ink-800 font-light leading-relaxed text-lg">
                {product.indications}
              </p>
            </section>

            <section className="mb-8">
              <p className="text-[11px] uppercase tracking-editorial text-gold-600 mb-2">
                Modalità d'uso
              </p>
              <p className="text-ink-800 font-light leading-relaxed">
                {product.usage}
              </p>
            </section>

            {/* Problematiche tag */}
            <div className="mb-8 flex flex-wrap gap-2">
              {product.problem.map((p) => (
                <span
                  key={p}
                  className="text-[11px] uppercase tracking-editorial border border-gold-300 text-gold-700 px-3 py-1"
                >
                  {p}
                </span>
              ))}
            </div>

            <div>
              <GoldButton asChild variant="solid" size="lg">
                <a href="/#contatti">Richiedi una consulenza</a>
              </GoldButton>
            </div>
          </div>
        </div>
      </section>

      {/* Nota del Fondatore */}
      <section className="bg-ivory-100 py-20">
        <div className="container-editorial max-w-3xl">
          <div className="border-l-2 pl-6 md:pl-10" style={{ borderColor: product.tint }}>
            <p className="editorial-eyebrow text-gold-600 mb-3">
              Nota del Fondatore
            </p>
            <p className="font-serif italic text-2xl md:text-3xl leading-relaxed text-ink-900 mb-4">
              "{product.founderNote}"
            </p>
            <p className="text-[11px] uppercase tracking-editorial text-ink-500">
              — Carmine
            </p>
          </div>
        </div>
      </section>

      {/* Pagella del Professionista */}
      <section className="py-20 bg-ivory-50">
        <div className="container-editorial max-w-3xl text-center">
          <p className="editorial-eyebrow text-gold-600 mb-6">
            Pagella del Professionista
          </p>
          <p className="font-serif italic text-2xl md:text-3xl leading-relaxed text-ink-900 mb-6">
            "{product.reviewQuote}"
          </p>
          <div className="rule-gold-h mx-auto mb-4" />
          <p className="text-sm font-serif text-ink-800">
            {product.reviewAuthor}
          </p>
          <p className="text-[11px] uppercase tracking-editorial text-ink-500 mt-1">
            {product.reviewSalon} · {product.reviewCity}
          </p>
        </div>
      </section>

      {/* INCI completo */}
      <section className="py-20 bg-ivory-100">
        <div className="container-editorial max-w-3xl">
          <p className="editorial-eyebrow text-gold-600 mb-4">INCI completo</p>
          <p className="text-sm text-ink-700 font-light leading-relaxed">
            {product.inci}
          </p>
        </div>
      </section>

      {/* Prodotti correlati */}
      {related.length > 0 && (
        <section className="py-20 bg-ivory-50">
          <div className="container-editorial">
            <div className="flex items-center gap-4 mb-10">
              <div className="rule-gold-h" />
              <span className="editorial-eyebrow">Prodotti correlati</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {related.map((r) => (
                <Link
                  key={r.slug}
                  href={`/prodotti/${r.slug}`}
                  className="group block bg-ivory-100 border border-ink-100 p-8 transition-all duration-700 ease-cinematic hover:border-gold-300 hover:-translate-y-1 hover:shadow-gold-soft cursor-pointer"
                >
                  <div className="mb-6 h-24 flex items-center justify-center">
                    <MiniPhoenix tint={r.tint} tintDeep={r.tintDeep} size={80} />
                  </div>
                  <p className="text-[10px] uppercase tracking-editorial text-gold-600 mb-1">
                    {r.brand}
                  </p>
                  <p className="font-serif text-lg text-ink-900 group-hover:text-gold-700 transition-colors">
                    {r.name}
                  </p>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      <Footer />
    </main>
  );
}
