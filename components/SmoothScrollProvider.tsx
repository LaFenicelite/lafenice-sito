"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/**
 * SmoothScrollProvider — Inizializza Lenis (smooth scroll cinematografico)
 * e lo collega a GSAP ScrollTrigger così tutte le animazioni scroll-driven
 * sono ancorate alla scroll-position interpolata da Lenis.
 *
 * Caratteristiche:
 *  - Lerp 0.1 → smussatura cinematografica (più alto = scatto, più basso = più liscio)
 *  - Rispetta prefers-reduced-motion (Lenis si disattiva e torna scroll nativo)
 *  - Sync GSAP ticker → ScrollTrigger usa il tempo di Lenis, niente desync
 *
 * Wrappa l'intera home in app/page.tsx.
 */

export function SmoothScrollProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  useEffect(() => {
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reducedMotion) return;

    // Registra il plugin (idempotente)
    gsap.registerPlugin(ScrollTrigger);

    const lenis = new Lenis({
      // reattivo ma morbido: risposta immediata al gesto, coda breve elegante
      lerp: 0.12,
      duration: 1.05,
      easing: (t: number) => 1 - Math.pow(1 - t, 3.4),
      smoothWheel: true,
      touchMultiplier: 1.6,
      wheelMultiplier: 1.15,
      syncTouch: true,
    });

    // Ogni "scroll" di Lenis aggiorna ScrollTrigger
    lenis.on("scroll", ScrollTrigger.update);

    // Esposto a window così componenti modali possono fermarlo/riavviarlo
    (window as unknown as { __lenis?: Lenis }).__lenis = lenis;

    // Lenis si aggancia al ticker di GSAP (un solo loop per tutto)
    const gsapTick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(gsapTick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(gsapTick);
      delete (window as unknown as { __lenis?: Lenis }).__lenis;
      lenis.destroy();
    };
  }, []);

  return <>{children}</>;
}
