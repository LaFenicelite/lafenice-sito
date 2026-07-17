"use client";

import { useMemo, useRef, useState } from "react";
import {
  motion,
  AnimatePresence,
  useMotionValue,
  useSpring,
  useTransform,
} from "framer-motion";
import Image from "next/image";
import { PRODUCTS, type Product } from "@/lib/products";
import { MiniPhoenix } from "./MiniPhoenix";
import { ProductModal } from "./ProductModal";
import { SplitChars } from "./SplitChars";
import { FavoriteHeart } from "./FavoriteHeart";

/**
 * ProductsGallery — griglia museale, non e-commerce.
 * Filtri minimal (categoria + problematica), nessun prezzo, nessuna urgenza.
 */

const CATEGORIES = ["Tutti", "Capelli", "Cute", "Corpo", "Capelli e Corpo", "Trattamento"] as const;
const PROBLEMS = [
  "Tutte",
  "Caduta",
  "Forfora",
  "Secchezza",
  "Sottili",
  "Trattati",
  "Cute sensibile",
  "Idratazione",
  "Ricostruzione",
  "Circolazione",
  "Muscolare",
  "Recupero sport",
] as const;

export function ProductsGallery() {
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>("Tutti");
  const [problem, setProblem] = useState<(typeof PROBLEMS)[number]>("Tutte");
  const [openSlug, setOpenSlug] = useState<string | null>(null);

  const filtered = useMemo(() => {
    return PRODUCTS.filter((p) => {
      if (category !== "Tutti" && p.category !== category) return false;
      if (problem !== "Tutte" && !p.problem.includes(problem as Product["problem"][number]))
        return false;
      return true;
    });
  }, [category, problem]);

  const openProduct = filtered.find((p) => p.slug === openSlug) ?? null;

  return (
    <section id="prodotti" className="relative py-32 md:py-44 bg-ivory-50">
      <div className="container-editorial">
        <div className="mb-12 flex items-end justify-between flex-col md:flex-row gap-6">
          <div>
            <div className="flex items-center gap-4 mb-4">
              <div className="rule-gold-h" />
              <span className="editorial-eyebrow">I Prodotti</span>
            </div>
            <h2 className="editorial-title text-4xl md:text-5xl lg:text-6xl">
              <SplitChars text="Pochi." />
              <br />
              <em className="text-gold-500 not-italic font-serif italic">
                <SplitChars text="Scelti uno per uno." delay={0.35} />
              </em>
            </h2>
          </div>
          <p className="max-w-sm text-ink-600 font-light text-sm md:text-base leading-relaxed">
            Ogni prodotto distribuito è stato testato in salone, valutato per
            performance e formulazione. Niente cataloghi sterminati: solo ciò
            che vale.
          </p>
        </div>

        {/* === Filtri editoriali — segmented control magnetico === */}
        <div className="mb-12 grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] gap-8 md:gap-10 items-start">
          <FilterGroup
            label="Categoria"
            options={CATEGORIES as unknown as string[]}
            active={category}
            onChange={(v) => setCategory(v as (typeof CATEGORIES)[number])}
          />
          {/* Filetto verticale oro separatore (solo desktop) */}
          <div
            aria-hidden="true"
            className="hidden md:block w-px self-stretch bg-gradient-to-b from-transparent via-gold-400/60 to-transparent"
          />
          <FilterGroup
            label="Problematica"
            options={PROBLEMS as unknown as string[]}
            active={problem}
            onChange={(v) => setProblem(v as (typeof PROBLEMS)[number])}
          />
        </div>

        {/* Griglia */}
        <motion.div
          layout
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          <AnimatePresence mode="popLayout">
            {filtered.map((product) => (
              <ProductCard
                key={product.slug}
                product={product}
                onOpen={() => setOpenSlug(product.slug)}
              />
            ))}
          </AnimatePresence>
        </motion.div>

        {filtered.length === 0 && (
          <p className="text-center py-12 text-ink-500 font-light">
            Nessun prodotto corrisponde alla selezione.
          </p>
        )}
      </div>

      <AnimatePresence>
        {openProduct && (
          <ProductModal
            product={openProduct}
            onClose={() => setOpenSlug(null)}
          />
        )}
      </AnimatePresence>
    </section>
  );
}

/**
 * FilterGroup — segmented control luxury con:
 *  - label "eyebrow" editoriale con filetto oro inline
 *  - pill magnetico per ogni opzione
 *  - indicatore attivo che scorre fluido tra i pill (Framer Motion layoutId)
 *  - hover: pill che si solleva, glow oro
 *  - click: ripple oro concentrico
 */
function FilterGroup({
  label,
  options,
  active,
  onChange,
}: {
  label: string;
  options: string[];
  active: string;
  onChange: (v: string) => void;
}) {
  // layoutId univoco per gruppo, così l'indicatore non "salta" tra gruppi diversi
  const layoutId = `pill-${label.toLowerCase()}`;
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-3">
        <span className="h-px flex-1 max-w-12 bg-gradient-to-r from-transparent to-gold-400" />
        <span className="font-serif italic text-[11px] tracking-[0.42em] uppercase text-gold-700">
          {label}
        </span>
        <span className="h-px flex-1 bg-gradient-to-l from-transparent to-gold-400" />
      </div>
      <div className="flex flex-wrap gap-2 justify-center md:justify-start">
        {options.map((opt) => (
          <FilterPill
            key={opt}
            active={active === opt}
            onClick={() => onChange(opt)}
            layoutId={layoutId}
          >
            {opt}
          </FilterPill>
        ))}
      </div>
    </div>
  );
}

function FilterPill({
  children,
  active,
  onClick,
  layoutId,
}: {
  children: React.ReactNode;
  active: boolean;
  onClick: () => void;
  layoutId: string;
}) {
  const [ripples, setRipples] = useState<number[]>([]);

  function handleClick(e: React.MouseEvent<HTMLButtonElement>) {
    const id = Date.now();
    setRipples((r) => [...r, id]);
    window.setTimeout(() => {
      setRipples((r) => r.filter((x) => x !== id));
    }, 700);
    onClick();
  }

  return (
    <motion.button
      type="button"
      onClick={handleClick}
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.96 }}
      transition={{ type: "spring", stiffness: 380, damping: 24 }}
      className={[
        "relative px-4 py-2 text-[11px] tracking-editorial uppercase rounded-full cursor-pointer overflow-hidden",
        "transition-colors duration-400 ease-cinematic",
        active
          ? "text-ink-900"
          : "text-ink-500 hover:text-ink-900",
      ].join(" ")}
    >
      {/* Indicatore attivo magnetico: scorre tra i pill via layoutId */}
      {active && (
        <motion.span
          layoutId={layoutId}
          aria-hidden="true"
          className="absolute inset-0 rounded-full"
          style={{
            background:
              "linear-gradient(135deg, rgba(232,210,150,0.65) 0%, rgba(212,170,80,0.42) 100%)",
            boxShadow:
              "0 0 0 1px rgba(180,139,62,0.55), 0 6px 22px -4px rgba(180,139,62,0.4), inset 0 1px 0 rgba(255,247,220,0.6)",
          }}
          transition={{ type: "spring", stiffness: 340, damping: 32 }}
        />
      )}
      {/* Glow soft al hover (sempre, anche su non-active) */}
      <span
        aria-hidden="true"
        className={[
          "absolute inset-0 rounded-full opacity-0 transition-opacity duration-400",
          active ? "" : "hover:opacity-100",
        ].join(" ")}
        style={{
          boxShadow:
            "0 0 0 1px rgba(180,139,62,0.25), 0 4px 14px -4px rgba(180,139,62,0.25)",
        }}
      />
      {/* Ripple oro al click */}
      {ripples.map((id) => (
        <motion.span
          key={id}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-full"
          initial={{ opacity: 0.6, scale: 0.4 }}
          animate={{ opacity: 0, scale: 1.6 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          style={{
            background:
              "radial-gradient(circle, rgba(226,201,132,0.55) 0%, rgba(212,126,64,0.25) 35%, transparent 70%)",
          }}
        />
      ))}
      <span className="relative z-10 font-medium">{children}</span>
    </motion.button>
  );
}

function ProductCard({
  product,
  onOpen,
}: {
  product: Product;
  onOpen: () => void;
}) {
  const [hovered, setHovered] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  // === Tilt 3D mouse-driven ===
  // Il flacone "segue" il cursore con rotazione su X/Y (max ±7°).
  // Spring per smussare i micro-movimenti.
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 140, damping: 18, mass: 0.5 });
  const sy = useSpring(my, { stiffness: 140, damping: 18, mass: 0.5 });
  const rotateY = useTransform(sx, [-0.5, 0.5], [7, -7]);
  const rotateX = useTransform(sy, [-0.5, 0.5], [-7, 7]);
  const bottleX = useTransform(sx, [-0.5, 0.5], [12, -12]);
  const bottleY = useTransform(sy, [-0.5, 0.5], [-8, 8]);

  function onMove(e: React.MouseEvent<HTMLDivElement>) {
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect) return;
    mx.set((e.clientX - rect.left) / rect.width - 0.5);
    my.set((e.clientY - rect.top) / rect.height - 0.5);
  }
  function onLeave() {
    setHovered(false);
    mx.set(0);
    my.set(0);
  }

  const heroPhoto = product.photos?.[0];

  return (
    <motion.div
      ref={cardRef}
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      role="button"
      tabIndex={0}
      aria-label={`Apri ${product.name}`}
      onClick={onOpen}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onOpen();
        }
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      onFocus={() => setHovered(true)}
      onBlur={() => setHovered(false)}
      style={{ perspective: 1000, rotateX, rotateY, transformStyle: "preserve-3d" }}
      className="group relative text-left bg-ivory-100 border border-ink-100 p-5 md:p-6 transition-all duration-300 ease-cinematic hover:border-gold-400 hover:shadow-gold-soft hover:-translate-y-1 focus:outline-none focus-visible:border-gold-400 cursor-pointer overflow-hidden"
    >
      {/* Glow oro dietro che si accende sul hover */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -m-6 rounded-3xl"
        animate={{ opacity: hovered ? 1 : 0 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        style={{
          background: `radial-gradient(circle at 50% 50%, ${product.tint}26 0%, ${product.tintDeep}14 40%, transparent 75%)`,
          filter: "blur(20px)",
        }}
      />

      {/* Sfondo fenice grande in semi-trasparenza che si tinge sul hover */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div
          className="opacity-[0.06] transition-all duration-800 ease-cinematic"
          style={{
            transform: hovered ? "scale(1.08)" : "scale(1)",
            filter: "blur(0.4px)",
          }}
        >
          <MiniPhoenix
            tint={hovered ? product.tint : "#b48b3e"}
            tintDeep={hovered ? product.tintDeep : "#7d5d24"}
            size={220}
          />
        </div>
      </div>

      <div className="relative" style={{ transform: "translateZ(40px)" }}>
        {heroPhoto ? (
          // Flacone in mini-studio: sfondo bianco/grigio con orizzonte +
          // ombra ellittica + parallax + crossfade tra 2 angolazioni al hover.
          <motion.div
            className={[
              "relative mb-5 flex items-end justify-center overflow-hidden",
              product.studioIncluded ? "aspect-[5/6] w-full bg-ivory-50" : "h-56 bg-ivory-50",
            ].join(" ")}
            style={{ x: bottleX, y: bottleY }}
          >
            {/* Category chip in alto a destra sulla foto */}
            <span
              className="absolute top-3 right-3 z-20 px-2.5 py-1 text-[9px] uppercase tracking-[0.28em] bg-ivory-50/85 backdrop-blur-sm text-ink-700 border border-ink-100/60 rounded-sm"
              style={{ letterSpacing: "0.24em" }}
            >
              {product.category}
            </span>
            {/* Cuoricino preferiti in alto a sinistra */}
            <div className="absolute top-3 left-3 z-20" onClick={(e) => e.stopPropagation()}>
              <FavoriteHeart
                variant="card"
                slug={product.slug}
                tint={product.tint}
                tintDeep={product.tintDeep}
              />
            </div>
            {/* Angoli editoriali sottili */}
            <span aria-hidden="true" className="absolute top-2 left-2 w-3 h-3 border-t border-l border-gold-400/50 z-10" />
            <span aria-hidden="true" className="absolute bottom-2 right-2 w-3 h-3 border-b border-r border-gold-400/50 z-10" />
            {product.studioIncluded ? (
              // Foto include già lo studio → la usa edge-to-edge con rilievo al hover
              <motion.div
                className="absolute inset-0"
                animate={{
                  scale: hovered ? 1.04 : 1,
                }}
                transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              >
                <Image
                  src={heroPhoto}
                  alt={product.name}
                  fill
                  sizes="320px"
                  className="object-cover"
                  priority={false}
                  unoptimized
                />
              </motion.div>
            ) : (
              <>
                {/* Soft top-light */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0"
                  style={{
                    height: "45%",
                    background:
                      "radial-gradient(ellipse at 50% 0%, rgba(255,255,255,0.75) 0%, transparent 75%)",
                  }}
                />
                {/* Ombra di contatto */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute left-1/2 -translate-x-1/2"
                  style={{
                    bottom: "14%",
                    width: "52%",
                    height: "14px",
                    background:
                      "radial-gradient(ellipse at center, rgba(58,52,42,0.30) 0%, rgba(58,52,42,0.08) 38%, transparent 72%)",
                    filter: "blur(5px)",
                  }}
                />
                {/* Ombra ambiente */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute left-1/2 -translate-x-1/2"
                  style={{
                    bottom: "9%",
                    width: "80%",
                    height: "26px",
                    background:
                      "radial-gradient(ellipse at center, rgba(58,52,42,0.10) 0%, transparent 72%)",
                    filter: "blur(10px)",
                  }}
                />
                <motion.div
                  className="relative h-full flex items-end justify-center"
                  style={{
                    height: `${Math.min(1, (product.realHeight ?? 200) / 220) * 100}%`,
                  }}
                  animate={{
                    y: hovered ? -8 : 0,
                    scale: hovered ? 1.04 : 1,
                  }}
                  transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                >
                  <Image
                    src={heroPhoto}
                    alt={product.name}
                    width={300}
                    height={300}
                    className="h-full w-auto object-contain object-bottom transition-[filter] duration-500"
                    style={{
                      filter: hovered
                        ? "drop-shadow(0 18px 22px rgba(0,0,0,0.22)) drop-shadow(0 4px 6px rgba(180,139,62,0.18))"
                        : "drop-shadow(0 8px 14px rgba(0,0,0,0.18))",
                    }}
                    priority={false}
                    unoptimized
                  />
                </motion.div>
              </>
            )}
          </motion.div>
        ) : (
          <div className="mb-6 h-24 flex items-center justify-center">
            <MiniPhoenix
              tint={hovered ? product.tint : "#b48b3e"}
              tintDeep={hovered ? product.tintDeep : "#7d5d24"}
              size={88}
              className="transition-all duration-800 ease-cinematic"
            />
          </div>
        )}

        {/* Filo oro decorativo con nome brand */}
        <div className="flex items-center gap-3 mb-3">
          <span
            aria-hidden="true"
            className="inline-block h-[1px] w-6 transition-all duration-500"
            style={{ background: hovered ? product.tint : "#cdac5e" }}
          />
          <p className="text-[10px] uppercase tracking-[0.32em] text-gold-700">
            {product.brand}
          </p>
        </div>

        {/* Nome prodotto — drammatico, split serif con italic in tinta */}
        <h3 className="font-serif text-2xl md:text-[28px] leading-[1.02] text-ink-900 mb-3">
          {(() => {
            const words = product.name.trim().split(/\s+/);
            if (words.length <= 1) return product.name;
            const mid = Math.ceil(words.length / 2);
            const first = words.slice(0, mid).join(" ");
            const rest = words.slice(mid).join(" ");
            return (
              <>
                <span className="block">{first}</span>
                <span
                  className="block italic font-light transition-colors duration-500"
                  style={{ color: hovered ? product.tintDeep : "#5a5142" }}
                >
                  {rest}
                </span>
              </>
            );
          })()}
        </h3>

        {/* Formato */}
        <p className="text-[11px] uppercase tracking-[0.22em] text-ink-500 font-light mb-5">
          {product.line} · {product.format}
        </p>

        {/* CTA — linea che si estende in oro al hover */}
        <div className="flex items-center gap-3 pt-2 border-t border-ink-100/60">
          <span
            className="text-[10px] uppercase tracking-[0.32em] text-ink-600 group-hover:text-gold-700 transition-colors duration-400"
          >
            Scopri il rituale
          </span>
          <span
            aria-hidden="true"
            className="flex-1 h-px transition-all duration-500 origin-left"
            style={{
              background: hovered ? `linear-gradient(to right, ${product.tint}, ${product.tintDeep})` : "#ece8db",
              transform: hovered ? "scaleX(1)" : "scaleX(0.4)",
            }}
          />
          <span
            aria-hidden="true"
            className="inline-block text-ink-500 group-hover:text-gold-700 transition-all duration-400 group-hover:translate-x-1"
          >
            →
          </span>
        </div>
      </div>
    </motion.div>
  );
}
