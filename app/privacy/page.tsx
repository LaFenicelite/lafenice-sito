import Link from "next/link";
import { NavBar } from "@/components/NavBar";

export const metadata = {
  title: "Privacy Policy — La Fenice",
  description: "Informativa sul trattamento dei dati personali.",
};

export default function PrivacyPage() {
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
            Privacy Policy
          </h1>
          <p className="text-sm text-ink-500 font-light mb-12">
            Ultimo aggiornamento: 7 luglio 2026 · Ai sensi del GDPR (Reg. UE 2016/679)
          </p>

          <div className="space-y-8 text-ink-800 font-light leading-relaxed">
            <Section title="1. Titolare del trattamento">
              La Fenice, con sede in Cerignola (FG), è titolare del trattamento dei dati personali degli utenti registrati al sito lafenice.it. Contatto: <span className="font-serif">privacy@lafenice.it</span>
            </Section>

            <Section title="2. Dati raccolti">
              Al momento della registrazione raccogliamo: <em className="font-serif">nome, indirizzo email, password (crittografata), preferenza di genere (M/F/senza specificare), problematica principale scelta</em>. Durante l'uso del servizio: <em className="font-serif">azioni compiute nel rituale, prodotti acquistati, preferiti, storico degli ordini, indirizzi di spedizione</em>. Se accedi con Google: nome ed email condivisi dal tuo account Google.
            </Section>

            <Section title="3. Finalità del trattamento">
              I dati vengono trattati per: (a) fornirti l'accesso all'account e ai servizi personalizzati; (b) gestire il tuo Indice di Cura e i punti accumulati; (c) processare i tuoi ordini e le spedizioni; (d) — solo se hai dato consenso esplicito — inviarti comunicazioni marketing personalizzate; (e) adempiere agli obblighi di legge (fatturazione, contabilità).
            </Section>

            <Section title="4. Base giuridica">
              Le finalità (a), (b), (c) si basano sull'esecuzione del contratto (art. 6.1.b GDPR). La finalità (d) sul tuo consenso esplicito (art. 6.1.a). La finalità (e) su obbligo legale (art. 6.1.c).
            </Section>

            <Section title="5. Conservazione">
              I dati dell'account vengono conservati per tutta la durata del rapporto. Alla cancellazione dell'account tutti i dati personali vengono eliminati entro 30 giorni, salvo obblighi legali di conservazione (es. fatturazione: 10 anni).
            </Section>

            <Section title="6. Condivisione con terzi">
              Non vendiamo i tuoi dati a terzi. I dati possono essere condivisi con: (a) fornitori tecnici che processano i dati per nostro conto (hosting Supabase, spedizione, pagamenti), sempre nel rispetto del GDPR; (b) autorità pubbliche quando richiesto per legge.
            </Section>

            <Section title="7. I tuoi diritti">
              In qualsiasi momento puoi esercitare i diritti previsti dagli artt. 15-22 GDPR: <em className="font-serif">accesso ai tuoi dati, rettifica, cancellazione, limitazione, portabilità, opposizione</em>. Scrivi a <span className="font-serif">privacy@lafenice.it</span> per esercitarli. Puoi anche presentare reclamo al Garante Privacy italiano (garanteprivacy.it).
            </Section>

            <Section title="8. Cookie">
              Il sito utilizza cookie tecnici essenziali (sessione, preferenze) e cookie analitici anonimi. Puoi gestire il tuo consenso dal banner che appare alla prima visita.
            </Section>

            <Section title="9. Sicurezza">
              I dati sono conservati su server ubicati nell'Unione Europea, crittografati in transito (HTTPS) e a riposo. Le password sono salvate solo come hash (Argon2/Bcrypt). L'accesso ai dati è limitato al personale autorizzato di La Fenice.
            </Section>

            <Section title="10. Modifiche">
              La presente Privacy Policy potrà essere aggiornata. Le modifiche significative saranno comunicate via email agli utenti registrati.
            </Section>
          </div>

          <div className="mt-16 pt-8 border-t border-ink-100 text-xs text-ink-500 font-light">
            La versione integrale e legalmente vincolante di questo documento verrà pubblicata prima del lancio commerciale del sito, previo controllo di un consulente legale specializzato in GDPR.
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
