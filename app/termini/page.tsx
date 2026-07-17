import Link from "next/link";
import { NavBar } from "@/components/NavBar";

export const metadata = {
  title: "Termini e Condizioni — La Fenice",
  description: "Termini e condizioni d'uso del servizio La Fenice.",
};

export default function TerminiPage() {
  return (
    <>
      <NavBar />
      <main className="min-h-screen bg-ivory-50 pt-28 pb-24 px-4 md:px-8">
        <div className="max-w-3xl mx-auto">
          <Link
            href="/"
            className="group inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.28em] text-ink-500 hover:text-gold-700 transition-colors mb-10"
          >
            <svg width="14" height="10" viewBox="0 0 14 10" fill="none" className="group-hover:-translate-x-1 transition-transform">
              <path d="M13 5 H 1 M 5 1 L 1 5 L 5 9" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span>Torna al sito</span>
          </Link>

          <p className="text-[10px] uppercase tracking-[0.32em] text-gold-700 mb-3">
            Documento legale
          </p>
          <h1 className="editorial-title text-4xl md:text-5xl mb-3">
            Termini e Condizioni
          </h1>
          <p className="text-sm text-ink-500 font-light mb-12">
            Ultimo aggiornamento: 7 luglio 2026
          </p>

          <div className="space-y-8 text-ink-800 font-light leading-relaxed">
            <Section title="1. Oggetto">
              I presenti Termini e Condizioni regolano l'utilizzo del sito lafenice.it e dei servizi offerti da La Fenice, distributore-consulente in cosmetica professionale con sede in Cerignola (FG), Italia. L'utilizzo del sito e la registrazione a un account personale implicano l'accettazione integrale dei presenti Termini.
            </Section>

            <Section title="2. Registrazione e account">
              Per accedere all'area riservata (profilo utente, Indice di Cura, sconti accumulati, storico ordini) l'utente deve registrarsi fornendo un indirizzo email valido e una password. L'utente si impegna a fornire dati veritieri e aggiornati. La Fenice si riserva il diritto di sospendere o eliminare account inattivi o utilizzati in modo improprio.
            </Section>

            <Section title="3. Indice di Cura e programma punti">
              L'Indice di Cura è un sistema di gamification del percorso di cura personale. Ogni acquisto e ogni azione compiuta secondo il proprio percorso genera punti. 100 punti = 1 € di sconto sul prossimo ordine. I punti non scadono, ma dopo 30 giorni di inattività l'Indice cala di 1 punto a settimana. Il programma è a discrezione di La Fenice, che si riserva il diritto di modificarne le regole con preavviso.
            </Section>

            <Section title="4. Vendita e spedizione">
              I prezzi indicati sul sito sono comprensivi di IVA salvo diversa indicazione. La spedizione è gratuita per ordini superiori a €60. Il diritto di recesso può essere esercitato entro 14 giorni dal ricevimento della merce, secondo il Codice del Consumo (D.lgs. 206/2005).
            </Section>

            <Section title="5. Consulenza professionale">
              I contenuti del sito, compresi la Nota del Fondatore, le pagelle e i consigli tricologici, hanno valore informativo e non sostituiscono il parere di un medico o professionista abilitato. In caso di dubbi sulla salute, consultare uno specialista.
            </Section>

            <Section title="6. Proprietà intellettuale">
              Tutti i contenuti del sito (testi, immagini, marchi, video) sono di proprietà di La Fenice o dei rispettivi titolari e sono protetti dalle normative sul diritto d'autore. È vietata la riproduzione, distribuzione o modifica senza autorizzazione scritta.
            </Section>

            <Section title="7. Limitazione di responsabilità">
              La Fenice non è responsabile di eventuali danni derivanti dall'uso improprio dei prodotti o dal mancato rispetto delle istruzioni d'uso indicate su ogni singolo prodotto e nella relativa scheda tecnica.
            </Section>

            <Section title="8. Legge applicabile">
              I presenti Termini sono regolati dalla legge italiana. Per qualsiasi controversia è competente il Foro di Foggia.
            </Section>

            <Section title="9. Contatti">
              Per qualsiasi richiesta relativa ai presenti Termini, scrivere a: <span className="font-serif">info@lafenice.it</span>
            </Section>
          </div>

          <div className="mt-16 pt-8 border-t border-ink-100 text-xs text-ink-500 font-light">
            La versione integrale e legalmente vincolante di questo documento verrà pubblicata prima del lancio commerciale del sito. La presente è una versione di sviluppo.
          </div>
        </div>
      </main>
    </>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="font-serif text-lg md:text-xl text-ink-900 mb-3">{title}</h2>
      <p>{children}</p>
    </section>
  );
}
