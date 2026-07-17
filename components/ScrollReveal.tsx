"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/**
 * ScrollReveal — wrapper che applica un'animazione di reveal scroll-driven
 * usando GSAP ScrollTrigger. Funziona in sinergia con Lenis (vedi
 * SmoothScrollProvider): le animazioni sono ancorate alla scroll-position
 * interpolata, quindi il reveal è cinematografico e mai "scattoso".
 *
 * Varianti:
 *  - "fade-up"  : opacity 0→1 + translateY 30→0
 *  - "fade-in"  : solo opacity
 *  - "rise"     : translateY più ampio (60px), più ritardo, più drama
 *  - "split"    : ogni figlio diretto entra in stagger
 *  - "scrub"    : l'animazione segue lo scroll esatto (effetto cinema)
 *
 * Default: "fade-up". Sostituibile per ottenere variazioni cinematografiche
 * tra sezioni — niente più uniformità da landing page generica.
 */

type Variant = "fade-up" | "fade-in" | "rise" | "split" | "scrub";

interface Props {
  children: React.ReactNode;
  variant?: Variant;
  delay?: number;
  /** Soglia di trigger come % dello schermo dal top. Default 80% (entrata morbida). */
  start?: string;
  className?: string;
  as?: keyof JSX.IntrinsicElements;
}

export function ScrollReveal({
  children,
  variant = "fade-up",
  delay = 0,
  start = "top 82%",
  className,
  as: Tag = "div",
}: Props) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reducedMotion) {
      gsap.set(el, { opacity: 1, y: 0, clearProps: "transform" });
      return;
    }

    gsap.registerPlugin(ScrollTrigger);

    let tween: gsap.core.Tween | gsap.core.Timeline | null = null;

    switch (variant) {
      case "fade-in": {
        gsap.set(el, { opacity: 0 });
        tween = gsap.to(el, {
          opacity: 1,
          duration: 1.1,
          ease: "power2.out",
          delay,
          scrollTrigger: { trigger: el, start, once: true },
        });
        break;
      }

      case "rise": {
        gsap.set(el, { opacity: 0, y: 60 });
        tween = gsap.to(el, {
          opacity: 1,
          y: 0,
          duration: 1.2,
          ease: "power3.out",
          delay,
          scrollTrigger: { trigger: el, start, once: true },
        });
        break;
      }

      case "split": {
        const children = Array.from(el.children) as HTMLElement[];
        gsap.set(children, { opacity: 0, y: 24 });
        tween = gsap.to(children, {
          opacity: 1,
          y: 0,
          duration: 0.9,
          ease: "power2.out",
          stagger: 0.09,
          delay,
          scrollTrigger: { trigger: el, start, once: true },
        });
        break;
      }

      case "scrub": {
        gsap.set(el, { opacity: 0, y: 80 });
        tween = gsap.to(el, {
          opacity: 1,
          y: 0,
          ease: "power2.out",
          scrollTrigger: {
            trigger: el,
            start: "top 95%",
            end: "top 40%",
            scrub: 1.2,
          },
        });
        break;
      }

      case "fade-up":
      default: {
        gsap.set(el, { opacity: 0, y: 30 });
        tween = gsap.to(el, {
          opacity: 1,
          y: 0,
          duration: 1.0,
          ease: "power2.out",
          delay,
          scrollTrigger: { trigger: el, start, once: true },
        });
      }
    }

    return () => {
      tween?.scrollTrigger?.kill();
      tween?.kill();
    };
  }, [variant, delay, start]);

  // forwardRef cast — Tag dinamico richiede any per il ref typing
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return (
    <Tag ref={ref as any} className={className}>
      {children}
    </Tag>
  );
}
