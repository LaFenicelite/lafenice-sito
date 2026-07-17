import Link from "next/link";
import { NavBar } from "@/components/NavBar";
import { Footer } from "@/components/Footer";
import { MiniPhoenix } from "@/components/MiniPhoenix";
import { GoldButton } from "@/components/ui/gold-button";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Per Professionisti — La Fenice",
  description:
    "Saloni, barbershop, hotel, spa, centri estetici: scopri la rete consulenziale La Fenice e diventa partner.",
};

// PLACEHOLDER: contenuto reale da definire con il fondatore
const PILLARS = [
  {
    n: "01",
    title: "Consulenza tricologica continua",
    body:
      "Sopralluoghi in salone, valutazione del parco-clienti, definizione del set ottimale di linee. Non un listino, un metodo.",
  },
  {
    n: "02",
    title: "Formazione hands-on",
    body:
      "Sessioni in salone con i product specialist Tahe / Cadiveu / Samudra. Sul tuo capello, sui tuoi clienti reali.",
  },
  {
    n: "03",
    title: "Pricing trasparente",
    body:
      "Margini chiari, condizioni commerciali coerenti per chi serve clienti di valore. Niente listini doppi, niente sorprese.",
  },
  {
    n: "04",
    title: "Supporto post-vendita reale",
    body:
      "Carmine risponde personalmente al telefono. Se un protocollo non funziona sul tuo cliente, ne troviamo un altro insieme.",
  },
];

const FAQ = [
  {
    q: "In quali regioni operate?",
    a: "Lazio, Campania, Puglia, Calabria, Basilicata. Per altre regioni stiamo valutando partnership selettive.",
  },
  {
    q: "Qual è il minimo d'ordine?",
    a: "Non lavoriamo a minimi rigidi. Le condizioni si concordano sulla base del progetto-salone, non del volume.",
  },
  {
    q: "Posso provare un prodotto prima di acquistare?",
    a: "Sì. La nostra valigia campioni esiste apposta. La consulenza inizia da lì.",
  },
  {
    q: "Lavorate solo con saloni o anche con spa/hotel?",
    a: "Entrambi. Abbiamo protocolli dedicati per hospitality di alta gamma e spa di destinazione.",
  },
];

export default function ProfessionistiPage() {
  return (
    <main className="relative bg-ivory-50">
      <NavBar />

      {/* Hero */}
      <section className="relative pt-32 pb-20 md:pt-44 md:pb-32 overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "radial-gradient(ellipse at 50% 30%, rgba(180,139,62,0.10) 0%, transparent 60%)",
          }}
        />
        <div className="container-editorial relative max-w-4xl text-center">
          <div className="flex items-center justify-center gap-4 mb-6">
            <div className="rule-gold-h" />
            <span className="editorial-eyebrow">Per i Professionisti</span>
            <div className="rule-gold-h" />
          </div>
          <h1 className="editorial-title text-5xl md:text-6xl lg:text-7xl leading-tight mb-8">
            Non distribuiamo prodotti.
            <br />
            <em className="text-gold-500">Costruiamo saloni di valore.</em>
          </h1>
          <p className="text-ink-700 font-light text-lg md:text-xl max-w-2xl mx-auto leading-relaxed">
            La Fenice è il partner consulenziale per saloni, barbershop, hotel,
            spa e centri estetici che mettono la cura prima del catalogo.
          </p>

          <div className="mt-12 flex flex-col sm:flex-row gap-4 justify-center">
            <GoldButton asChild variant="solid" size="lg">
              <a href="#partnership">Diventa partner</a>
            </GoldButton>
            <Link
              href="/#prodotti"
              className="inline-flex items-center gap-2 text-sm text-ink-700 hover:text-gold-700 transition-colors cursor-pointer"
            >
              <span className="editorial-eyebrow">Vedi le linee distribuite</span>
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </section>

      {/* 4 Pilastri */}
      <section className="py-20 md:py-32 bg-ivory-100">
        <div className="container-editorial">
          <div className="mb-16 max-w-2xl">
            <div className="flex items-center gap-4 mb-4">
              <div className="rule-gold-h" />
              <span className="editorial-eyebrow">Il nostro metodo</span>
            </div>
            <h2 className="editorial-title text-4xl md:text-5xl">
              Quattro pilastri.
              <br />
              <em className="text-gold-500">Zero compromessi.</em>
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 md:gap-16">
            {PILLARS.map((p) => (
              <div key={p.n} className="border-t border-gold-300 pt-8">
                <p className="font-serif text-5xl text-gold-500 mb-4">{p.n}</p>
                <h3 className="font-serif text-2xl text-ink-900 mb-4">
                  {p.title}
                </h3>
                <p className="text-ink-700 font-light leading-relaxed">
                  {p.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA partnership */}
      <section id="partnership" className="py-20 md:py-32 bg-ivory-50">
        <div className="container-editorial max-w-3xl text-center">
          <p className="editorial-eyebrow text-gold-600 mb-4">
            Partnership commerciale
          </p>
          <h2 className="editorial-title text-4xl md:text-5xl mb-6">
            Apri un dialogo.
          </h2>
          <p className="text-ink-700 font-light text-lg leading-relaxed max-w-2xl mx-auto mb-10">
            Scrivici per organizzare un primo incontro — in salone o in
            videocall. Niente template di presentazione, solo una conversazione
            sui tuoi obiettivi reali.
          </p>
          <GoldButton asChild variant="solid" size="lg">
            <Link href="/#contatti">Richiedi un primo incontro</Link>
          </GoldButton>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-20 md:py-32 bg-ivory-100">
        <div className="container-editorial max-w-3xl">
          <div className="mb-12">
            <div className="flex items-center gap-4 mb-4">
              <div className="rule-gold-h" />
              <span className="editorial-eyebrow">Domande frequenti</span>
            </div>
            <h2 className="editorial-title text-3xl md:text-4xl">
              Le risposte oneste.
            </h2>
          </div>

          <div className="space-y-1 divide-y divide-ink-100 border-y border-ink-100">
            {FAQ.map((f, i) => (
              <details key={i} className="group py-6 px-1">
                <summary className="cursor-pointer flex items-center justify-between gap-4 list-none">
                  <h3 className="font-serif text-xl text-ink-900">{f.q}</h3>
                  <span
                    aria-hidden="true"
                    className="text-gold-600 transition-transform duration-400 group-open:rotate-45"
                  >
                    +
                  </span>
                </summary>
                <p className="mt-4 text-ink-700 font-light leading-relaxed">
                  {f.a}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
