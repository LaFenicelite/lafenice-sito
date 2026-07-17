"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence, useMotionValue, useSpring, useTransform } from "framer-motion";
import { MiniPhoenix } from "./MiniPhoenix";
import { ProductCart } from "./ProductCart";
import { IngredientIcon } from "./IngredientIcon";
import type { Product } from "@/lib/products";

/**
 * ProductModal — Editorial Journey.
 * Cinque "atti" a scorrimento verticale:
 *   I.   L'Incontro     — hero asimmetrico con nome monumentale
 *   II.  La Formula     — griglia numerica degli ingredienti chiave
 *   III. Il Rituale     — sezione full-bleed cinematografica
 *   IV.  La Voce        — nota del fondatore + pagella del professionista
 *   V.   La Scheda      — tabella dati + INCI + carrello
 *
 * Zoom immagine hero: automatico al passaggio del mouse, lente circolare
 * con offset intelligente rispetto al cursore.
 */

export function ProductModal({
  product,
  onClose,
}: {
  product: Product;
  onClose: () => void;
}) {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    const lenis = (window as unknown as { __lenis?: { stop: () => void; start: () => void } }).__lenis;
    lenis?.stop();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      lenis?.start();
    };
  }, [onClose]);

  const photos = product.photos ?? [];
  const hero = photos[0];
  // Split del nome in tokens per typography drammatica (prima parola + resto)
  const nameTokens = splitNameForDisplay(product.name);

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label={`Dettaglio ${product.name}`}
      className="fixed inset-0 z-50 flex items-stretch justify-center"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-ink-900/60 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Modale content */}
      <motion.div
        ref={scrollRef}
        data-lenis-prevent
        className="relative my-6 mx-3 md:my-8 md:mx-8 max-h-[94vh] w-full max-w-6xl overflow-y-auto bg-ivory-50 shadow-2xl product-modal-scroll"
        initial={{ scale: 0.96, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.97, opacity: 0, y: 10 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        style={
          {
            "--product-tint": product.tint,
            "--product-tint-deep": product.tintDeep,
          } as React.CSSProperties
        }
      >
        {/* Cornice sottile tinta del prodotto */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 border z-40"
          style={{ borderColor: product.tint, opacity: 0.35 }}
        />

        {/* Close button — fisso in alto a destra su tutto lo scroll */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Chiudi"
          className="fixed right-6 top-6 md:right-10 md:top-10 z-50 flex h-11 w-11 items-center justify-center rounded-full bg-ivory-50/90 backdrop-blur-md text-ink-800 hover:text-gold-700 hover:bg-ivory-50 transition-all cursor-pointer shadow-lg border border-ink-100"
        >
          <svg width="16" height="16" viewBox="0 0 20 20" fill="none">
            <path
              d="M4 4 L 16 16 M16 4 L 4 16"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinecap="round"
            />
          </svg>
        </button>

        {/* ═══════════════ ATTO I — L'INCONTRO ═══════════════ */}
        {/* Layout: FOTO a sinistra, TESTO a destra */}
        <section className="grid grid-cols-1 md:grid-cols-12 min-h-[600px] md:min-h-[720px] relative">
          {/* Colonna FOTO — sinistra */}
          <div className="md:col-span-5 md:self-start md:pt-10 lg:pt-14 relative">
            <div className="relative bg-ivory-100 aspect-[4/5] w-full max-w-[420px] mx-auto overflow-hidden">
              {hero ? (
                <HeroPhotoWithZoom
                  photos={photos}
                  alt={product.name}
                  studioIncluded={product.studioIncluded === true}
                  tint={product.tint}
                />
              ) : (
                <div className="absolute inset-0 flex items-center justify-center">
                  <MiniPhoenix tint={product.tint} tintDeep={product.tintDeep} size={280} />
                </div>
              )}
            </div>
          </div>

          {/* Colonna TESTO — destra */}
          <div className="md:col-span-7 flex flex-col justify-center px-7 py-14 md:px-14 md:py-20 relative z-10">
            {/* Eyebrow — linea + brand cliccabile + separatore + line */}
            <div className="flex items-center gap-3 mb-8 flex-wrap">
              <span
                className="inline-block h-[1px] w-8"
                style={{ background: product.tint }}
                aria-hidden="true"
              />
              <button
                type="button"
                className="text-[10px] uppercase tracking-[0.32em] text-ink-800 hover:text-gold-700 transition-colors font-medium border-b border-transparent hover:border-gold-500 pb-0.5"
                aria-label={`Vedi tutti i prodotti ${product.brand}`}
                onClick={(e) => {
                  e.stopPropagation();
                  // TODO: navigazione a /prodotti?brand=slug (pagina brand da creare)
                }}
              >
                {product.brand}
              </button>
              <span className="text-ink-300 text-[10px]">·</span>
              <p className="text-[10px] uppercase tracking-[0.32em] text-ink-500">
                {product.line}
              </p>
            </div>

            <h2 className="editorial-title leading-[0.9] text-4xl sm:text-5xl md:text-6xl lg:text-7xl mb-6">
              <span className="block text-ink-900">{nameTokens.first}</span>
              {nameTokens.rest && (
                <span
                  className="block italic font-light"
                  style={{ color: product.tintDeep }}
                >
                  {nameTokens.rest}
                </span>
              )}
            </h2>

            <p className="text-[11px] uppercase tracking-[0.28em] text-gold-600 mb-6">
              {product.format}
            </p>

            {product.description && (
              <p className="text-ink-700 font-serif italic text-base md:text-lg leading-relaxed mb-8 max-w-xl">
                {product.description}
              </p>
            )}

            <div className="mt-2">
              <ProductCart
                productName={product.name}
                tint={product.tint}
                tintDeep={product.tintDeep}
                price={product.price}
              />
            </div>
          </div>
        </section>

        {/* ═══════════════ ATTO II — LA FORMULA ═══════════════ */}
        {product.keyIngredients && product.keyIngredients.length > 0 && (
          <section className="px-7 md:px-14 py-20 md:py-24 bg-ivory-100 border-t border-ink-100">
            <div className="flex items-center gap-3 mb-4">
              <span
                className="inline-block h-[1px] w-8"
                style={{ background: product.tint }}
                aria-hidden="true"
              />
              <p className="text-[10px] uppercase tracking-[0.32em] text-gold-700">
                Atto II — La Formula
              </p>
            </div>
            <h3 className="editorial-title text-3xl md:text-5xl mb-3 max-w-3xl">
              Cinque anime <em className="font-light" style={{ color: product.tintDeep }}>in una goccia.</em>
            </h3>
            <p className="text-ink-600 font-light max-w-2xl mb-14 md:mb-20">
              Ogni ingrediente è scelto per una funzione precisa. Nessun compromesso, nessun riempitivo.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-x-10 gap-y-14">
              {product.keyIngredients.map((ing, i) => (
                <div key={i} className="relative">
                  {/* Numero + illustrazione ingrediente sovrapposti */}
                  <div className="relative mb-4 h-24 md:h-28">
                    <p
                      className="font-serif text-7xl md:text-8xl leading-none select-none absolute -top-2 left-0"
                      style={{ color: product.tint, opacity: 0.35 }}
                    >
                      {String(i + 1).padStart(2, "0")}
                    </p>
                    <div
                      className="absolute right-0 top-1/2 -translate-y-1/2"
                      style={{ color: product.tintDeep }}
                    >
                      <IngredientIcon name={ing.name} size={64} />
                    </div>
                  </div>
                  <p
                    className="font-serif text-xl md:text-2xl leading-tight mb-2"
                    style={{ color: product.tintDeep }}
                  >
                    {ing.name}
                  </p>
                  <p className="text-ink-700 font-light leading-relaxed text-sm">
                    {ing.benefit}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ═══════════════ ATTO III — IL RITUALE ═══════════════ */}
        <section className="relative overflow-hidden">
          {/* Background: foto hero sfumata in scuro */}
          <div className="absolute inset-0" aria-hidden="true">
            {hero && (
              <Image
                src={hero}
                alt=""
                fill
                sizes="100vw"
                className="object-cover scale-110 blur-[3px]"
                quality={75}
              />
            )}
            <div
              className="absolute inset-0"
              style={{
                background: `linear-gradient(135deg, rgba(20,18,14,0.92) 0%, rgba(30,26,20,0.85) 55%, ${hexToRgba(product.tintDeep, 0.65)} 100%)`,
              }}
            />
          </div>

          <div className="relative px-7 md:px-14 py-20 md:py-28 text-ivory-50">
            <div className="flex items-center gap-3 mb-4">
              <span
                className="inline-block h-[1px] w-8 bg-gold-400"
                aria-hidden="true"
              />
              <p className="text-[10px] uppercase tracking-[0.32em] text-gold-300">
                Atto III — Il Rituale
              </p>
            </div>
            <h3 className="editorial-title text-3xl md:text-5xl mb-14 md:mb-20 max-w-3xl text-ivory-50">
              Il gesto <em className="font-light text-gold-300">quotidiano.</em>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-10 md:gap-16 max-w-5xl">
              <div>
                <p className="text-[10px] uppercase tracking-[0.28em] text-gold-300 mb-4">
                  Modalità d'uso
                </p>
                <p className="font-serif italic text-lg md:text-xl leading-relaxed text-ivory-100">
                  {product.usage}
                </p>
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-[0.28em] text-gold-300 mb-4">
                  Indicato per
                </p>
                <p className="font-serif italic text-lg md:text-xl leading-relaxed text-ivory-100">
                  {product.indications}
                </p>
              </div>
            </div>

            {product.features && product.features.length > 0 && (
              <div className="mt-16 md:mt-20 max-w-5xl">
                <p className="text-[10px] uppercase tracking-[0.28em] text-gold-300 mb-6">
                  Cosa risolve, nel dettaglio
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-6">
                  {product.features.map((f, i) => (
                    <div key={i} className="border-l border-gold-400/40 pl-5 py-1">
                      <p className="font-serif text-lg text-ivory-50 mb-1">{f.title}</p>
                      <p className="text-ivory-200/85 font-light text-sm leading-relaxed">
                        {f.body}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>

        {/* ═══════════════ ATTO IV — LA VOCE ═══════════════ */}
        <section className="px-7 md:px-14 py-20 md:py-24 bg-ivory-50 border-t border-ink-100">
          <div className="flex items-center gap-3 mb-14">
            <span
              className="inline-block h-[1px] w-8"
              style={{ background: product.tint }}
              aria-hidden="true"
            />
            <p className="text-[10px] uppercase tracking-[0.32em] text-gold-700">
              Atto IV — La Voce
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-12 md:gap-16">
            {/* Nota del fondatore — più grande, con virgoletta drammatica */}
            <div className="md:col-span-7 relative">
              <span
                className="absolute -top-6 -left-2 md:-top-10 md:-left-6 font-serif leading-none select-none pointer-events-none"
                style={{
                  color: product.tint,
                  opacity: 0.35,
                  fontSize: "clamp(120px, 18vw, 220px)",
                }}
                aria-hidden="true"
              >
                &ldquo;
              </span>
              <div className="relative pt-6 md:pt-10">
                <p className="text-[10px] uppercase tracking-[0.28em] text-gold-700 mb-4">
                  Nota del Fondatore
                </p>
                <p className="font-serif italic text-xl md:text-2xl leading-relaxed text-ink-800 max-w-2xl">
                  {product.founderNote}
                </p>
                <p className="mt-6 text-[11px] uppercase tracking-[0.28em] text-ink-500 flex items-center gap-3">
                  <SignatureIcon />
                  <span>Carmine · La Fenice</span>
                </p>
              </div>
            </div>

            {/* Pagella del professionista — card sobria */}
            <div className="md:col-span-5">
              <div
                className="p-7 md:p-8 border relative h-full rounded-2xl"
                style={{ borderColor: product.tint, background: hexToRgba(product.tint, 0.05) }}
              >
                <p className="text-[10px] uppercase tracking-[0.28em] text-gold-700 mb-4">
                  Pagella del Professionista
                </p>
                <p className="font-serif italic text-base md:text-lg leading-relaxed text-ink-800">
                  {product.reviewQuote}
                </p>
                <div className="mt-6 pt-4 border-t" style={{ borderColor: hexToRgba(product.tint, 0.35) }}>
                  <p className="font-serif text-base" style={{ color: product.tintDeep }}>
                    {product.reviewAuthor}
                  </p>
                  <p className="text-[11px] uppercase tracking-editorial text-ink-500 mt-1">
                    {product.reviewSalon} · {product.reviewCity}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ═══════════════ ATTO V — LA SCHEDA ═══════════════ */}
        <section className="px-7 md:px-14 py-16 md:py-20 bg-ivory-100 border-t border-ink-100">
          <div className="flex items-center gap-3 mb-10">
            <span
              className="inline-block h-[1px] w-8"
              style={{ background: product.tint }}
              aria-hidden="true"
            />
            <p className="text-[10px] uppercase tracking-[0.32em] text-gold-700">
              Atto V — La Scheda
            </p>
          </div>

          {/* KV grid — dati tecnici */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-x-8 gap-y-8 mb-12">
            <SpecKV k="Brand" v={product.brand} />
            <SpecKV k="Linea" v={product.line} />
            <SpecKV k="Formato" v={product.format} />
            <SpecKV k="Categoria" v={product.category} />
          </div>

          {/* INCI collapse */}
          <details className="border-t border-ink-200 pt-5 group">
            <summary className="cursor-pointer text-[11px] uppercase tracking-editorial text-ink-600 hover:text-gold-700 transition-colors flex items-center justify-between list-none rounded-lg -mx-3 px-3 py-2 hover:bg-ivory-50">
              <span className="flex items-center gap-2">
                <span className="inline-block w-1.5 h-1.5 rounded-full" style={{ background: product.tint }} />
                INCI completo
              </span>
              <span className="transition-transform group-open:rotate-180" aria-hidden="true">
                ▾
              </span>
            </summary>
            <p className="mt-4 text-xs text-ink-600 font-light leading-relaxed">
              {product.inci}
            </p>
          </details>
        </section>
      </motion.div>

      {/* Scrollbar custom tinta prodotto — appare solo durante lo scroll */}
      <TintedScrollIndicator scrollRef={scrollRef} tint={product.tint} />
    </motion.div>
  );
}

// ═══════════════════════════════════════════════════════════════════════
// ── SCROLL INDICATOR — floating bar tinta prodotto ─────────────────────
// Sostituisce lo scrollbar nativo: nessun canale riservato, colore che
// riflette il prodotto corrente, fade fluido on-scroll.
// ═══════════════════════════════════════════════════════════════════════

function TintedScrollIndicator({
  scrollRef,
  tint,
}: {
  scrollRef: React.RefObject<HTMLDivElement>;
  tint: string;
}) {
  const [visible, setVisible] = useState(false);
  const [state, setState] = useState({
    top: 0,
    height: 40,
    left: 0,
  });
  const hideTimer = useRef<number | null>(null);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const TRACK_PAD = 28;
    const compute = () => {
      const rect = el.getBoundingClientRect();
      const trackH = rect.height - TRACK_PAD * 2;
      const contentH = el.scrollHeight;
      if (contentH <= rect.height) {
        return null; // nessuno scroll -> niente indicatore
      }
      const ratio = rect.height / contentH;
      const h = Math.max(42, trackH * ratio);
      const maxOffset = trackH - h;
      const scrollRatio = el.scrollTop / (contentH - rect.height);
      return {
        top: rect.top + TRACK_PAD + maxOffset * scrollRatio,
        height: h,
        left: rect.right - 14,
      };
    };
    const update = () => {
      const s = compute();
      if (s) setState(s);
    };
    const onScroll = () => {
      const s = compute();
      if (!s) return;
      setState(s);
      setVisible(true);
      if (hideTimer.current) window.clearTimeout(hideTimer.current);
      hideTimer.current = window.setTimeout(() => setVisible(false), 900);
    };
    update();
    el.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      el.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", update);
      if (hideTimer.current) window.clearTimeout(hideTimer.current);
    };
  }, [scrollRef]);

  return (
    <motion.div
      aria-hidden="true"
      className="fixed pointer-events-none rounded-full z-[60]"
      style={{
        left: state.left,
        top: state.top,
        width: 4,
        height: state.height,
        background: `linear-gradient(180deg, ${tint} 0%, ${tint} 100%)`,
        boxShadow: `0 0 10px ${tint}66, 0 0 3px ${tint}AA`,
      }}
      animate={{ opacity: visible ? 0.85 : 0 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
    />
  );
}

// ═══════════════════════════════════════════════════════════════════════
// ── HERO PHOTO CON ZOOM FLUIDO ─────────────────────────────────────────
// Lente circolare che insegue il cursore con Framer Motion springs
// (nessuno scatto, nessun flip, movimento continuo tipo Aesop/Byredo).
// ═══════════════════════════════════════════════════════════════════════

const LENS_SIZE = 280;
const LENS_ZOOM = 2.8;
const LENS_SPRING = { stiffness: 260, damping: 28, mass: 0.5 };
const SHOW_DELAY_MS = 100;

function HeroPhotoWithZoom({
  photos,
  alt,
  studioIncluded,
  tint,
}: {
  photos: string[];
  alt: string;
  studioIncluded: boolean;
  tint: string;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [hover, setHover] = useState(false);
  const [activeIdx, setActiveIdx] = useState(0);
  const hoverTimer = useRef<number | null>(null);

  const src = photos[activeIdx] ?? photos[0];
  const hasMultiple = photos.length > 1;

  const goPrev = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    setActiveIdx((i) => (i === 0 ? photos.length - 1 : i - 1));
  };
  const goNext = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    setActiveIdx((i) => (i === photos.length - 1 ? 0 : i + 1));
  };

  // Navigation da tastiera (frecce ← →) mentre la modale è aperta
  useEffect(() => {
    if (!hasMultiple) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        setActiveIdx((i) => (i === 0 ? photos.length - 1 : i - 1));
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        setActiveIdx((i) => (i === photos.length - 1 ? 0 : i + 1));
      }
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [hasMultiple, photos.length]);

  // Posizione cursore in coordinate normalizzate [0..1] — motion values
  // → nessun re-render React su ogni movimento del mouse.
  const mx = useMotionValue(0.5);
  const my = useMotionValue(0.5);
  // Springs: la lente insegue il cursore con elastico. Nessuna interpolazione
  // manuale, curve fisiche naturali.
  const smoothMX = useSpring(mx, LENS_SPRING);
  const smoothMY = useSpring(my, LENS_SPRING);
  // Posizione lente in px (transform, GPU-accelerato)
  const lensX = useTransform(smoothMX, (v) => v * size.w - LENS_SIZE / 2);
  const lensY = useTransform(smoothMY, (v) => v * size.h - LENS_SIZE / 2);
  // Bg-position sincronizzata con smooth values → zoom e lente sempre allineati
  const bgPos = useTransform([smoothMX, smoothMY], ([x, y]: number[]) =>
    `${(x as number) * 100}% ${(y as number) * 100}%`,
  );

  const onEnter = () => {
    if (hoverTimer.current) window.clearTimeout(hoverTimer.current);
    hoverTimer.current = window.setTimeout(() => setHover(true), SHOW_DELAY_MS);
  };
  const onLeave = () => {
    if (hoverTimer.current) window.clearTimeout(hoverTimer.current);
    setHover(false);
    setNearControl(false);
  };

  // Se il cursore è vicino alle frecce/dot indicators, nascondiamo la lente
  // e non aggiorniamo più le sue coordinate. Zone in px dal bordo:
  //   - Freccia SX: cerchio raggio 44 attorno a (24, height/2)
  //   - Freccia DX: cerchio raggio 44 attorno a (width - 24, height/2)
  //   - Dot bar: rettangolo centrato a (width/2, height - 32), width 200, height 44
  const DEADZONE_ARROW_R = 44;
  const [nearControl, setNearControl] = useState(false);

  const onMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = wrapRef.current?.getBoundingClientRect();
    if (!rect) return;
    if (rect.width !== size.w || rect.height !== size.h) {
      setSize({ w: rect.width, h: rect.height });
    }

    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;

    // Dead-zone check — se cursore vicino a un controllo, nascondiamo lente
    if (hasMultiple) {
      const leftArrowCx = 24;
      const rightArrowCx = rect.width - 24;
      const arrowCy = rect.height / 2;
      const dLeft = Math.hypot(px - leftArrowCx, py - arrowCy);
      const dRight = Math.hypot(px - rightArrowCx, py - arrowCy);
      const inDotBar =
        py > rect.height - 54 &&
        px > rect.width / 2 - 100 &&
        px < rect.width / 2 + 100;
      const near =
        dLeft < DEADZONE_ARROW_R ||
        dRight < DEADZONE_ARROW_R ||
        inDotBar;
      if (near !== nearControl) setNearControl(near);
      if (near) return; // niente update lente sopra i controlli
    }

    // Clamp cursore in modo che la lente stia sempre interamente dentro
    // il container — quando ti avvicini al bordo, la lente si "ferma"
    // dolcemente invece di sforare o saltare all'altro lato.
    const halfPctX = LENS_SIZE / 2 / rect.width;
    const halfPctY = LENS_SIZE / 2 / rect.height;
    const rawX = px / rect.width;
    const rawY = py / rect.height;
    mx.set(Math.max(halfPctX, Math.min(1 - halfPctX, rawX)));
    my.set(Math.max(halfPctY, Math.min(1 - halfPctY, rawY)));
  };

  return (
    <div
      ref={wrapRef}
      onMouseEnter={onEnter}
      onMouseLeave={onLeave}
      onMouseMove={onMove}
      className="absolute inset-0 select-none"
      style={{ cursor: hover && !nearControl ? "crosshair" : "default" }}
    >
      {/* Luce ambientale morbida (solo per prodotti senza studio incluso) */}
      {!studioIncluded && (
        <>
          <div
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                "radial-gradient(ellipse at 30% 15%, rgba(255,255,255,0.85) 0%, rgba(255,253,247,0.35) 40%, transparent 75%)",
            }}
          />
          <div
            aria-hidden="true"
            className="absolute left-1/2 -translate-x-1/2 pointer-events-none"
            style={{
              bottom: "12%",
              width: "60%",
              height: "36px",
              background:
                "radial-gradient(ellipse at center, rgba(58,52,42,0.28) 0%, rgba(58,52,42,0.08) 45%, transparent 75%)",
              filter: "blur(9px)",
            }}
          />
        </>
      )}

      {/* Foto attiva con transizione crossfade tra le foto */}
      <AnimatePresence mode="wait">
        <motion.div
          key={src}
          className="absolute inset-0"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        >
          <Image
            src={src}
            alt={alt}
            fill
            sizes="(min-width: 768px) 55vw, 100vw"
            className={studioIncluded ? "object-cover object-center" : "object-contain object-bottom p-6 md:p-10"}
            priority={activeIdx === 0}
            quality={95}
            draggable={false}
            // Bypass Next Image optimizer: in dev mode l'ottimizzazione on-demand
            // di PNG grandi (2-5 MB) impiega 5-10s la prima volta. La lente zoom
            // usa background-image e mostra la foto subito → l'utente percepisce
            // che "il file c'è ma la modale è lenta". Con unoptimized il browser
            // carica direttamente il PNG originale, istantaneo.
            unoptimized
          />
        </motion.div>
      </AnimatePresence>

      {/* ═══ Frecce navigation (solo se >= 2 foto) — piccole, opacity full solo al hover ═══ */}
      {hasMultiple && (
        <>
          <button
            type="button"
            onClick={goPrev}
            aria-label="Foto precedente"
            className="absolute left-2 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-ivory-50/90 backdrop-blur-md border border-ink-100 flex items-center justify-center text-ink-800 hover:text-gold-700 hover:bg-ivory-50 transition-all cursor-pointer shadow-md group"
            style={{ opacity: hover ? 1 : 0.35 }}
            data-cursor-grow
          >
            <svg width="11" height="11" viewBox="0 0 14 14" fill="none" aria-hidden="true">
              <path
                d="M9 2 L 4 7 L 9 12"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="transition-transform duration-300 group-hover:-translate-x-0.5"
              />
            </svg>
          </button>
          <button
            type="button"
            onClick={goNext}
            aria-label="Foto successiva"
            className="absolute right-2 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-ivory-50/90 backdrop-blur-md border border-ink-100 flex items-center justify-center text-ink-800 hover:text-gold-700 hover:bg-ivory-50 transition-all cursor-pointer shadow-md group"
            style={{ opacity: hover ? 1 : 0.35 }}
            data-cursor-grow
          >
            <svg width="11" height="11" viewBox="0 0 14 14" fill="none" aria-hidden="true">
              <path
                d="M5 2 L 10 7 L 5 12"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="transition-transform duration-300 group-hover:translate-x-0.5"
              />
            </svg>
          </button>

          {/* Dot indicators */}
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2 bg-ivory-50/70 backdrop-blur-sm px-3 py-1.5 rounded-full">
            {photos.map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveIdx(i);
                }}
                aria-label={`Vai alla foto ${i + 1}`}
                aria-current={i === activeIdx}
                className="block h-1.5 rounded-full transition-all duration-300 cursor-pointer"
                style={{
                  width: i === activeIdx ? 20 : 6,
                  backgroundColor: i === activeIdx ? tint : "rgba(90,81,66,0.35)",
                }}
              />
            ))}
          </div>
        </>
      )}

      {/* Hint discreta zoom (nasconde le frecce col contatore quando >=2 foto) */}
      {!hasMultiple && (
        <div
          aria-hidden="true"
          className="absolute bottom-4 right-4 z-20 flex items-center gap-2 text-[9px] uppercase tracking-[0.32em] text-ink-600/70 bg-ivory-50/70 backdrop-blur-sm px-3 py-1.5 rounded-full transition-opacity duration-300 pointer-events-none"
          style={{ opacity: hover ? 0 : 0.9 }}
        >
          <MagnifierGlyph />
          <span>Passa il mouse per zoomare</span>
        </div>
      )}

      {/* Lente zoom — segue il cursore con spring */}
      <AnimatePresence>
        {hover && size.w > 0 && !nearControl && (
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute top-0 left-0 rounded-full z-30"
            initial={{ opacity: 0, scale: 0.75 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            style={{
              width: LENS_SIZE,
              height: LENS_SIZE,
              x: lensX,
              y: lensY,
              backgroundImage: `url(${src})`,
              backgroundRepeat: "no-repeat",
              backgroundSize: `${LENS_ZOOM * 100}%`,
              backgroundPosition: bgPos,
              backgroundColor: "#faf7f0",
              // Bordi soffici — dissolvenza dal 72% al 100% del raggio
              maskImage:
                "radial-gradient(circle at center, black 70%, rgba(0,0,0,0.6) 88%, transparent 100%)",
              WebkitMaskImage:
                "radial-gradient(circle at center, black 70%, rgba(0,0,0,0.6) 88%, transparent 100%)",
              boxShadow: `
                0 0 0 1.5px ${hexToRgba(tint, 0.85)},
                0 0 0 8px rgba(180,139,62,0.08),
                0 24px 70px -14px rgba(30,26,20,0.5),
                inset 0 0 40px rgba(255,255,255,0.3)
              `,
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════
// ── SUB-COMPONENTI ─────────────────────────────────────────────────────
// ═══════════════════════════════════════════════════════════════════════

function SpecKV({ k, v }: { k: string; v: string }) {
  return (
    <div>
      <p className="text-[10px] uppercase tracking-[0.28em] text-gold-700 mb-2">{k}</p>
      <p className="font-serif text-base md:text-lg text-ink-800">{v}</p>
    </div>
  );
}

function SignatureIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
      <path
        d="M2 11 C 4 11, 6 9, 7 7 C 8 5, 8 3, 7 2 C 6 1, 5 3, 6 5 C 7 7, 9 8, 12 8"
        stroke="currentColor"
        strokeWidth="1"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );
}

function MagnifierGlyph() {
  return (
    <svg width="10" height="10" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <circle cx="7" cy="7" r="5" stroke="currentColor" strokeWidth="1.2" />
      <path d="M11 11l3.5 3.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  );
}

// ═══════════════════════════════════════════════════════════════════════
// ── HELPERS ────────────────────────────────────────────────────────────
// ═══════════════════════════════════════════════════════════════════════

function hexToRgba(hex: string, alpha: number) {
  const clean = hex.replace("#", "");
  const bigint = parseInt(clean.length === 3
    ? clean.split("").map((c) => c + c).join("")
    : clean, 16);
  const r = (bigint >> 16) & 255;
  const g = (bigint >> 8) & 255;
  const b = bigint & 255;
  return `rgba(${r},${g},${b},${alpha})`;
}

/**
 * splitNameForDisplay
 * Divide il nome in due tokens per un trattamento tipografico drammatico:
 * la prima parola è il "nome madre", il resto è la specifica (in corsivo).
 * "Shampoo Doccia Rinfrescante Lenitivo" → { first: "Shampoo Doccia", rest: "Rinfrescante Lenitivo" }
 * "Protection Cream" → { first: "Protection", rest: "Cream" }
 * "Serum" → { first: "Serum", rest: null }
 */
function splitNameForDisplay(name: string): { first: string; rest: string | null } {
  const words = name.trim().split(/\s+/);
  if (words.length === 1) return { first: words[0], rest: null };
  if (words.length === 2) return { first: words[0], rest: words[1] };
  // 3+ parole: metà e metà arrotondata
  const mid = Math.ceil(words.length / 2);
  return { first: words.slice(0, mid).join(" "), rest: words.slice(mid).join(" ") };
}
