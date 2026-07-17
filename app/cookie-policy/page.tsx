import Link from "next/link";
import { NavBar } from "@/components/NavBar";

export const metadata = {
  title: "Cookie Policy — La Fenice",
  description: "Informativa sull'uso dei cookie sul sito La Fenice.",
};

export default function CookiePolicyPage() {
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
            Cookie Policy
          </h1>
          <p className="text-sm text-ink-500 font-light mb-12">
            Ultimo aggiornamento: 15 luglio 2026
          </p>

          <div className="space-y-8 text-ink-800 font-light leading-relaxed">
            <Section title="1. Cosa sono i cookie">
              I cookie sono piccoli file di testo che i siti visitati inviano al dispositivo dell'utente, dove vengono memorizzati per essere poi ritrasmessi agli stessi siti alla visita successiva. Il sito lafenice.it li utilizza per far funzionare correttamente il servizio e, solo previo consenso, per finalità statistiche.
            </Section>

            <Section title="2. Cookie tecnici (sempre attivi)">
              Necessari al funzionamento essenziale del sito: mantenere la sessione di accesso, ricordare il contenuto del carrello, salvare le preferenze di navigazione. Non richiedono consenso perché indispensabili al servizio richiesto dall'utente.
            </Section>

            <Section title="3. Cookie di preferenza e statistica">
              Utilizzati, previo consenso, per ricordare scelte già fatte (es. filtri applicati) e per capire in forma aggregata come viene usato il sito, così da migliorarlo. Non vengono usati per profilazione pubblicitaria.
            </Section>

            <Section title="4. Come gestire il consenso">
              Al primo accesso compare un banner che permette di accettare, rifiutare o personalizzare le categorie di cookie. La scelta può essere modificata in qualsiasi momento tramite il link "Gestisci preferenze cookie" presente in fondo a ogni pagina.
            </Section>

            <Section title="5. Cookie di terze parti">
              Alcuni servizi che utilizziamo (es. corriere per il tracciamento spedizioni, gateway di pagamento) potrebbero impostare propri cookie tecnici necessari al loro funzionamento, secondo le rispettive informative privacy.
            </Section>

            <Section title="6. Contatti">
              Per domande su questa Cookie Policy: <span className="font-serif">privacy@lafenice.it</span>
            </Section>
          </div>

          <div className="mt-16 pt-8 border-t border-ink-100 text-xs text-ink-500 font-light">
            La versione integrale e legalmente vincolante di questo documento verrà generata tramite iubenda e pubblicata prima del lancio commerciale del sito, previo controllo di un consulente legale.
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
