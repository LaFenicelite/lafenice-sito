"use client";

import Script from "next/script";

/**
 * Banner cookie + gestione consenso via iubenda.
 *
 * Il banner "fai da te" precedente (solo un tasto "Va bene" salvato in
 * localStorage) non è un vero meccanismo di consenso GDPR: non offriva un
 * rifiuto esplicito né bloccava alcuno script prima dell'accettazione.
 * iubenda fa entrambe le cose ed è la soluzione usata dalla maggior parte
 * dei negozi online italiani, indipendentemente dalla piattaforma.
 *
 * Come attivarlo:
 * 1. Crea un account su iubenda.com e genera privacy policy, cookie policy
 *    e termini&condizioni per lafenicelite.com
 * 2. Nella dashboard iubenda trovi il tuo `siteId` e `cookiePolicyId`
 * 3. Aggiungi in .env.local:
 *      NEXT_PUBLIC_IUBENDA_SITE_ID=xxxxxx
 *      NEXT_PUBLIC_IUBENDA_COOKIE_POLICY_ID=xxxxxx
 *
 * Finché queste due variabili non sono impostate, il componente non
 * renderizza nulla — niente banner rotto prima di avere l'account.
 */
export function CookieBanner() {
  const siteId = process.env.NEXT_PUBLIC_IUBENDA_SITE_ID;
  const cookiePolicyId = process.env.NEXT_PUBLIC_IUBENDA_COOKIE_POLICY_ID;

  if (!siteId || !cookiePolicyId) return null;

  return (
    <>
      <Script id="iubenda-config" strategy="afterInteractive">
        {`
          var _iub = _iub || [];
          _iub.csConfiguration = {
            siteId: ${siteId},
            cookiePolicyId: ${cookiePolicyId},
            lang: "it",
            countryDetection: true,
            perPurposeConsent: true
          };
        `}
      </Script>
      <Script
        src={`https://cs.iubenda.com/autoblocking/${siteId}.js`}
        strategy="afterInteractive"
      />
      <Script
        src="//cdn.iubenda.com/cs/iubenda_cs.js"
        strategy="afterInteractive"
        charSet="UTF-8"
      />
    </>
  );
}
