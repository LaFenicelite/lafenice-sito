import { notFound } from "next/navigation";
import Link from "next/link";
import { NavBar } from "@/components/NavBar";
import { Footer } from "@/components/Footer";
import { JOURNAL, getArticleBySlug } from "@/lib/journal";
import { getProblem } from "@/lib/care-system";
import type { Metadata } from "next";

export async function generateStaticParams() {
  return JOURNAL.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const a = getArticleBySlug(params.slug);
  if (!a) return { title: "Articolo non trovato — La Fenice" };
  return {
    title: `${a.title} — Journal — La Fenice`,
    description: a.excerpt,
  };
}

function formatDate(d: string) {
  const date = new Date(d);
  return date.toLocaleDateString("it-IT", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export default function JournalArticlePage({
  params,
}: {
  params: { slug: string };
}) {
  const a = getArticleBySlug(params.slug);
  if (!a) notFound();

  // PLACEHOLDER: corpo dell'articolo reale — al momento testo demo
  const body = a.body || `
La sezione editoriale è in costruzione. Quando i contenuti definitivi saranno pronti, questo testo sarà sostituito con l'articolo completo.

L'articolo finale tratterà i temi del titolo in modo divulgativo ma scientificamente rigoroso, con riferimenti agli studi, ai principi attivi e ai protocolli operativi suggeriti.

Il tono sarà quello della consulenza vicina: nessuna promessa, nessuna sensazionalismo, solo informazione utile per chi vuole capire.
  `.trim();

  const paragraphs = body.split(/\n\n+/);

  return (
    <main className="relative bg-ivory-50">
      <NavBar />

      <article className="pt-32 pb-20 md:pt-44">
        {/* Breadcrumb */}
        <div className="container-editorial mb-8">
          <nav className="flex items-center gap-2 text-[11px] uppercase tracking-editorial text-ink-500">
            <Link href="/" className="hover:text-gold-600 transition-colors">
              Home
            </Link>
            <span>/</span>
            <Link href="/journal" className="hover:text-gold-600 transition-colors">
              Journal
            </Link>
            <span>/</span>
            <span className="text-ink-700">{a.category}</span>
          </nav>
        </div>

        {/* Header */}
        <header className="container-editorial max-w-3xl text-center mb-16">
          <p className="editorial-eyebrow text-gold-600 mb-4">
            {a.category} · {a.readMinutes} min di lettura
          </p>
          <h1 className="editorial-title text-4xl md:text-5xl lg:text-6xl leading-tight mb-6">
            {a.title}
          </h1>
          <div className="rule-gold-h mx-auto mb-6" />
          <p className="text-sm text-ink-600 font-light">
            {a.author} · {formatDate(a.date)}
          </p>
        </header>

        {/* Cover */}
        <div className="container-editorial mb-16">
          <div
            className="aspect-[21/9] max-w-5xl mx-auto relative flex items-center justify-center"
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
              className="relative font-serif text-8xl md:text-9xl"
              style={{ color: "#e2c984" }}
            >
              J
            </p>
          </div>
        </div>

        {/* Body */}
        <div className="container-editorial max-w-2xl">
          <div className="space-y-6 text-lg md:text-xl leading-relaxed text-ink-800 font-light">
            {paragraphs.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>

          {/* CTA al Diagnostico se l'articolo è legato a una problematica */}
          {a.problem && (() => {
            const p = getProblem(a.problem);
            return (
              <div
                className="mt-16 p-8 md:p-10 rounded-2xl"
                style={{
                  background: `linear-gradient(135deg, ${p.tint}18 0%, ${p.tintDeep}0d 100%)`,
                  border: `1px solid ${p.tint}55`,
                }}
              >
                <p
                  className="text-[10px] uppercase tracking-[0.32em] mb-3"
                  style={{ color: p.tintDeep }}
                >
                  Ti riconosci in questo articolo?
                </p>
                <h3 className="editorial-title text-2xl md:text-3xl mb-4">
                  Costruisci il tuo rituale per la {p.narrativeName}.
                </h3>
                <p className="text-ink-700 font-light mb-6 max-w-xl">
                  Un breve diagnostico ti aiuta a costruire il protocollo di cura giusto — prodotti, gesti quotidiani, tempi di attesa. In due minuti hai una direzione chiara.
                </p>
                <Link
                  href="/#diagnostico"
                  className="inline-flex items-center gap-2.5 px-6 py-3 bg-ink-800 hover:bg-ink-900 text-ivory-50 rounded-lg transition-colors text-sm font-serif group"
                >
                  Inizia il diagnostico
                  <svg width="12" height="10" viewBox="0 0 14 10" fill="none" className="group-hover:translate-x-1 transition-transform">
                    <path d="M1 5h12M8 1l5 4-5 4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </Link>
              </div>
            );
          })()}

          <div className="mt-16 rule-gold-h mx-auto" />

          <div className="mt-12 text-center">
            <p className="editorial-eyebrow text-gold-600 mb-4">
              Continua a leggere
            </p>
            <Link
              href="/journal"
              className="inline-flex items-center gap-2 text-sm text-ink-700 hover:text-gold-700 transition-colors cursor-pointer"
            >
              <span aria-hidden="true">←</span>
              <span className="editorial-eyebrow">Torna al journal</span>
            </Link>
          </div>
        </div>
      </article>

      <Footer />
    </main>
  );
}
