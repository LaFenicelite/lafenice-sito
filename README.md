# La Fenice — Sito vetrina consulenziale

Sito Next.js 14 + TypeScript + Tailwind + GSAP + Framer Motion per il brand La Fenice — distributore-consulente di cosmetica professionale per il centro-sud Italia.

---

## Setup rapido

```bash
npm install
npm run dev
```

Apri http://localhost:3000

## Build di produzione

```bash
npm run build
npm run start
```

## Deploy con dominio custom

Il modo più pulito è **Vercel** (gratis per progetti come questo):

1. Vai su https://vercel.com e accedi con GitHub/Google
2. Carica questa cartella come repo GitHub (o usa `vercel` CLI)
3. Vercel rileva automaticamente Next.js, build e deploy in ~2 minuti
4. Vai su Project → Settings → Domains → aggiungi il tuo dominio (es. `lafenice.it`)
5. Aggiorni i DNS del dominio puntando ai Name Server Vercel

## Struttura del progetto

```
LAFENICESITO/
├── app/
│   ├── layout.tsx                  # Layout root + font (Bodoni Moda + Inter)
│   ├── page.tsx                    # Home single-page
│   ├── globals.css                 # Design tokens (palette, tipografia, animazioni)
│   ├── prodotti/[slug]/page.tsx    # Pagina dettaglio prodotto (SSG)
│   ├── professionisti/page.tsx     # Area B2B
│   └── journal/
│       ├── page.tsx                # Indice articoli
│       └── [slug]/page.tsx         # Articolo singolo (SSG)
│
├── components/
│   ├── PhoenixSVG.tsx              # Fenice SVG vettoriale (path piuma per piuma)
│   ├── HeroIntro.tsx               # Regia GSAP dell'apertura (~5.6s timeline)
│   ├── GoldParticles.tsx           # Particelle dorate fluttuanti (canvas)
│   ├── NavBar.tsx                  # Header floating dopo l'intro
│   ├── Manifesto.tsx               # Sezione narrativa con scroll-reveal
│   ├── Diagnostico.tsx             # Quiz 5 domande + diagnosi + raccomandazione
│   ├── ProductsGallery.tsx         # Griglia museale con filtri minimal
│   ├── ProductModal.tsx            # Modale full-screen prodotto
│   ├── MiniPhoenix.tsx             # Sigillo fenice colorabile per prodotto
│   ├── Pagelle.tsx                 # Carosello pagelle professionisti
│   ├── Tutorial.tsx                # Griglia tutorial + modale video player
│   ├── ProfiloDiCura.tsx           # Form multi-step + Carta del Cliente
│   ├── ChiSiamo.tsx                # Sezione fondatore
│   ├── Contatti.tsx                # Form + mappa regioni
│   ├── RegioniMap.tsx              # SVG stilizzato centro-sud Italia
│   ├── Footer.tsx                  # Footer dark
│   └── CookieBanner.tsx            # Cookie discreto in basso
│
├── lib/
│   ├── products.ts                 # Catalogo prodotti (PLACEHOLDER da CMS)
│   ├── journal.ts                  # Catalogo articoli (PLACEHOLDER)
│   └── sessionFlags.ts             # Flag sessionStorage per skip intro
│
├── tailwind.config.ts              # Palette oro/avorio/inchiostro
├── next.config.mjs
├── tsconfig.json
└── package.json
```

## Palette — "Oro su Light"

| Token | Hex | Uso |
|-------|-----|-----|
| `bg-base` | `#faf7f0` | avorio caldo, base dominante |
| `bg-elevated` | `#fdfbf6` | card e superfici elevate |
| `bg-tint` | `#f4eee2` | sezioni alternate, vignetting |
| `gold-pale` | `#e2c984` | highlight, oro champagne |
| `gold` | `#b48b3e` | accento principale, oro antico |
| `gold-deep` | `#7d5d24` | gradienti, ombre |
| `ink-strong` | `#0f0d09` | testi headline |
| `ink-body` | `#1c1a14` | testi di lettura |
| `ink-muted` | `#5a5142` | testi secondari |

## Tipografia

- **Headings**: Bodoni Moda (Didone editoriale, alta contrasto, italic naturale)
- **Body**: Inter (sans-serif neutra, ottimo screen)
- Caricati via `next/font/google` con `display: swap` per CLS-zero

## Animazioni

- **Intro fenice**: GSAP timeline 5.6s, stroke-reveal + apertura ali staggered + sway perpetuo
- **Particelle**: Canvas 2D leggero, ~50-80 particelle, RAF loop
- **Quiz, modali, transizioni di sezione**: Framer Motion, easing `[0.22, 1, 0.36, 1]`
- **Scroll reveal**: IntersectionObserver vanilla per perfomance
- **Tutte le animazioni rispettano** `prefers-reduced-motion`

## Performance

- 100% rendering server-side / static export possibile
- Build ~85 kB first paint, ~184 kB total JS
- Tutte le immagini decorative sono SVG vettoriali → nessuna richiesta network
- Font Google ottimizzati via next/font (zero layout shift)

## PLACEHOLDER — cosa sostituire prima del go-live

Tutti i punti placeholder sono commentati nel codice con `PLACEHOLDER:`. Sintesi:

1. **Logo fenice statico** (`/public/logo.svg`) — non ancora caricato. Necessario per header/footer in versione compatta.
2. **Catalogo prodotti** — `lib/products.ts`. Sostituire con dati reali (CMS o JSON definitivo).
3. **Copy manifesto** — `components/Manifesto.tsx`. Allineare con copy reale del brand.
4. **Foto fondatore** — `components/ChiSiamo.tsx`. Sostituire monogramma "C" con foto B/N virata oro.
5. **Foto professionisti** — `components/Pagelle.tsx`. Avatar attualmente generati da iniziali.
6. **Video tutorial** — `components/Tutorial.tsx`. Player attualmente è placeholder; quando arrivano da ElevenLabs → sostituire con `<video>` o iframe Vimeo/Mux.
7. **Articoli journal** — `lib/journal.ts`. Corpo articoli da scrivere.
8. **Dati contatto** — email, telefono, social in `components/Contatti.tsx` e `components/Footer.tsx`.
9. **Form submit reale** — `components/Contatti.tsx` ha `onSubmit` solo client-side. Collegare a Resend / SendGrid / Formspree.
10. **Privacy/Cookie policy** — link nei footer/banner sono placeholder.

## Note tecniche

- Intro animata: viene eseguita solo alla prima visita della sessione (flag `lafenice:intro-seen` in sessionStorage). Visite successive mostrano la fenice direttamente in posa finale.
- Routing: home è single-page con ancore (#manifesto, #diagnostico, ecc.). Le sub-pagine `/prodotti/[slug]`, `/professionisti`, `/journal` sono SSG.
- Build statico: tutte le pagine sono prerenderizzate. Compatibile con qualsiasi hosting statico (Vercel/Netlify/Cloudflare Pages).

## Comandi utili

```bash
npm run dev      # dev server con HMR
npm run build    # build di produzione
npm run start    # serve build di produzione localmente
npm run lint     # linting Next/ESLint
```
