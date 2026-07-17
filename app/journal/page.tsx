import Link from "next/link";
import { NavBar } from "@/components/NavBar";
import { Footer } from "@/components/Footer";
import { JOURNAL } from "@/lib/journal";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Journal — La Fenice",
  description:
    "Articoli scientifico-divulgativi su tricologia, cura del capello, ingredienti e protocolli di salone.",
};

function formatDate(d: string) {
  const date = new Date(d);
  return date.toLocaleDateString("it-IT", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export default function JournalPage() {
  const [featured, ...rest] = JOURNAL;

  return (
    <main className="relative bg-ivory-50">
      <NavBar />

      {/* Intestazione */}
      <section className="pt-32 pb-12 md:pt-44 md:pb-20">
        <div className="container-editorial max-w-4xl text-center">
          <div className="flex items-center justify-center gap-4 mb-6">
            <div className="rule-gold-h" />
            <span className="editorial-eyebrow">Journal</span>
            <div className="rule-gold-h" />
          </div>
          <h1 className="editorial-title text-5xl md:text-6xl mb-6 leading-tight">
            Letture lente.
            <br />
            <em className="text-gold-500">Per chi vuole capire.</em>
          </h1>
          <p className="text-ink-700 font-light text-lg max-w-2xl mx-auto leading-relaxed">
            Scriviamo per professionisti e per clienti curiosi. Niente articoli
            sponsorizzati, niente click-bait — solo divulgazione di qualità.
          </p>
        </div>
      </section>

      {/* Featured */}
      {featured && (
        <section className="container-editorial pb-16">
          <Link
            href={`/journal/${featured.slug}`}
            className="group grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-12 items-center border border-ink-100 bg-ivory-100 p-6 md:p-10 hover:border-gold-300 hover:shadow-gold-soft transition-all duration-700 ease-cinematic cursor-pointer"
          >
            <div className="md:col-span-5">
              <div
                className="aspect-[4/3] relative flex items-center justify-center"
                style={{
                  background: `linear-gradient(135deg, ${featured.coverTint} 0%, #0f0d09 100%)`,
                }}
              >
                <div
                  aria-hidden="true"
                  className="absolute inset-0"
                  style={{
                    backgroundImage:
                      "radial-gradient(circle at 30% 30%, rgba(180,139,62,0.35) 0%, transparent 60%)",
                  }}
                />
                <p
                  className="relative font-serif text-7xl md:text-8xl"
                  style={{ color: "#e2c984" }}
                >
                  J
                </p>
              </div>
            </div>
            <div className="md:col-span-7">
              <div className="flex items-center gap-3 mb-3">
                <span className="editorial-eyebrow text-gold-600">
                  In evidenza
                </span>
                <span className="text-[11px] uppercase tracking-editorial text-ink-500">
                  · {featured.category} · {featured.readMinutes} min
                </span>
              </div>
              <h2 className="editorial-title text-3xl md:text-4xl leading-tight mb-4 group-hover:text-gold-700 transition-colors duration-500">
                {featured.title}
              </h2>
              <p className="text-ink-700 font-light leading-relaxed mb-6">
                {featured.excerpt}
              </p>
              <p className="text-[11px] uppercase tracking-editorial text-ink-500">
                {featured.author} · {formatDate(featured.date)}
              </p>
            </div>
          </Link>
        </section>
      )}

      {/* Altri articoli */}
      <section className="container-editorial pb-32">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
          {rest.map((a) => (
            <Link
              key={a.slug}
              href={`/journal/${a.slug}`}
              className="group block cursor-pointer"
            >
              <div
                className="aspect-[16/10] mb-5 relative flex items-center justify-center transition-all duration-700 ease-cinematic group-hover:shadow-gold-soft"
                style={{
                  background: `linear-gradient(135deg, ${a.coverTint} 0%, #0f0d09 100%)`,
                }}
              >
                <div
                  aria-hidden="true"
                  className="absolute inset-0"
                  style={{
                    backgroundImage:
                      "radial-gradient(circle at 30% 30%, rgba(180,139,62,0.3) 0%, transparent 55%)",
                  }}
                />
                <p
                  className="relative font-serif text-6xl"
                  style={{ color: "#e2c984" }}
                >
                  J
                </p>
              </div>
              <p className="text-[11px] uppercase tracking-editorial text-gold-600 mb-2">
                {a.category} · {a.readMinutes} min
              </p>
              <h3 className="editorial-title text-2xl mb-3 leading-tight group-hover:text-gold-700 transition-colors duration-500">
                {a.title}
              </h3>
              <p className="text-ink-700 font-light leading-relaxed mb-4">
                {a.excerpt}
              </p>
              <p className="text-[11px] uppercase tracking-editorial text-ink-500">
                {a.author} · {formatDate(a.date)}
              </p>
            </Link>
          ))}
        </div>
      </section>

      <Footer />
    </main>
  );
}
