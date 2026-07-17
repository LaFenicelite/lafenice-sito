"use client";

import React, { useEffect, useRef, useCallback } from "react";

/**
 * GoldParticleField — versione adattata al tema "Oro su Light" di La Fenice.
 *
 * Particelle dorate che reagiscono al cursore con repulsione fisica (anti-gravità)
 * e tornano dolcemente alla posizione originale con una molla.
 *
 * Differenze dal componente originale "AntiGravity":
 *  - Palette adattata: oro antico + champagne su avorio (niente nero/blu Google)
 *  - Densità ridotta (~60% del default) per restare fluido anche con N² collisions
 *  - Rimosso il debug FPS counter (setState ad ogni frame killava le performance)
 *  - Rimosso cursor-crosshair, cursore di default per coerenza editoriale
 *  - Background trasparente: si compone con il vignetting del layout sopra
 *  - Rispetta `prefers-reduced-motion`: niente fisica, solo drift lentissimo
 */

interface Particle {
  x: number;
  y: number;
  originX: number;
  originY: number;
  vx: number;
  vy: number;
  size: number;
  color: ParticleColor;
  angle: number;
}

/** Centro di intensità localizzata. Quando attivo, le particelle vicine
 *  diventano più colorate, più sature, e ricevono una spinta direzionale
 *  (effetto "scia delle ali" quando l'utente passa il mouse sulle ali). */
export interface IntensityCenter {
  x: number;        // px nel sistema container
  y: number;
  strength: number; // 0..1
}

/** Attrattore tipo "buco nero": punto che attira le particelle con forza
 *  radiale crescente verso il centro + componente tangenziale (spirale).
 *  Particelle entro absorbRadius vengono "assorbite" e riciclate fuori. */
export interface Attractor {
  x: number;
  y: number;
  /** Raggio di influenza in px. */
  radius: number;
  /** Raggio di assorbimento (interno). Particelle dentro → reset fuori. */
  absorbRadius: number;
  /** Forza radiale massima (0..3 indicativo). */
  strength: number;
  /** Forza tangenziale (spirale). 0 = solo radiale, 1 = solo orbita. */
  swirl: number;
}

interface BackgroundParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  phase: number;
}

interface MouseState {
  x: number;
  y: number;
  isActive: boolean;
}

/** Particella di scia generata dal cursore in movimento.
 *  Vita finita: nasce, fade-out + shrink, muore. Dimensioni alternate
 *  per creare effetto "polvere d'oro" (1 grande + 1-2 piccolissime). */
interface TrailParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  baseSize: number;
  color: ParticleColor;
  life: number;     // 0..1 (1 = appena nata, 0 = morta)
  decay: number;    // quanto life decresce per frame
}

// === Palette La Fenice — Oro su Light ===
// Quattro colori, assegnati a probabilità diverse alla creazione:
//   oro antico   40%  → "pari" cromatica del sito
//   oro champagne 40% → luce
//   giallo caldo  12% → calore, emerge sul hover delle ali
//   rosso granato  8% → fuoco fenice, emerge nelle zone più intense
// I rossi/gialli a riposo sono presenti ma in opacity ridotta. Quando si
// passa il mouse sulle ali, l'intensityCenter li accende.
type ParticleColor = "champagne" | "deep" | "yellow" | "orange" | "ember";

const COLOR_RGB: Record<ParticleColor, [number, number, number]> = {
  champagne: [226, 201, 132], // #e2c984
  deep: [180, 139, 62],       // #b48b3e — oro antico
  yellow: [245, 196, 36],     // #f5c424 — giallo oro saturo
  orange: [232, 118, 36],     // #e87624 — arancione vivo
  ember: [196, 56, 36],       // #c43824 — rosso fuoco
};

/** Palette di default: solo oro (per l'hero del sito). */
const DEFAULT_PALETTE: Array<[ParticleColor, number]> = [
  ["deep", 0.55],
  ["champagne", 0.45],
];

/** Palette "splash": multicolore caldo VIVO (oro + arancione + rosso fuoco). */
const SPLASH_PALETTE: Array<[ParticleColor, number]> = [
  ["yellow", 0.28],
  ["orange", 0.26],
  ["deep", 0.18],
  ["ember", 0.16],
  ["champagne", 0.12],
];

export const PALETTES = {
  default: DEFAULT_PALETTE,
  splash: SPLASH_PALETTE,
} as const;

function pickColor(
  palette: Array<[ParticleColor, number]> = DEFAULT_PALETTE
): ParticleColor {
  const r = Math.random();
  let acc = 0;
  for (const [c, w] of palette) {
    acc += w;
    if (r < acc) return c;
  }
  return palette[palette.length - 1][0];
}

// === Tuning ===
const PARTICLE_DENSITY = 0.00009;    // ridotto da 0.00015 — fluidità prima di tutto
const BG_PARTICLE_DENSITY = 0.00004;
const MOUSE_RADIUS = 180;
const RETURN_SPEED = 0.06;            // ~spring
const DAMPING = 0.9;
const REPULSION_STRENGTH = 1.2;

const randomRange = (min: number, max: number) =>
  Math.random() * (max - min) + min;

export const GoldParticleField: React.FC<{
  className?: string;
  fillParent?: boolean;
  intensityCenter?: IntensityCenter | null;
  /** Palette colori — default = solo oro; "splash" = multicolore caldo. */
  palette?: keyof typeof PALETTES | Array<[ParticleColor, number]>;
  /** Moltiplicatore dimensione particelle (default 1.0). */
  sizeBoost?: number;
  /** Moltiplicatore densità (default 1.0). */
  densityBoost?: number;
  /** Se true, le particelle si diradano (densità + opacità ↓) in prossimità
   *  del centro del canvas — usato negli splash dove c'è il logo al centro
   *  e vogliamo "respiro" attorno. Raggio di rispetto = 30% del minor lato. */
  protectCenter?: boolean;
  /** Se true, il cursore in movimento genera scia di pallini di dimensione
   *  alternata (polvere d'oro). Si spengono in ~1s con fade + shrink. */
  cursorTrail?: boolean;
  /** Attrattore "buco nero" che risucchia le particelle in spirale. */
  attractor?: Attractor | null;
  /** Collisioni elastiche tra particelle (O(n²)). Disattivare per i campi
   *  ambient dove le particelle sono solo polvere decorativa. */
  collisions?: boolean;
}> = ({
  className = "",
  fillParent = true,
  intensityCenter = null,
  palette = "default",
  sizeBoost = 1.0,
  densityBoost = 1.0,
  protectCenter = false,
  cursorTrail = false,
  attractor = null,
  collisions = true,
}) => {
  const palettePicked =
    typeof palette === "string" ? PALETTES[palette] : palette;
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const particlesRef = useRef<Particle[]>([]);
  const backgroundParticlesRef = useRef<BackgroundParticle[]>([]);
  const trailRef = useRef<TrailParticle[]>([]);
  const mouseRef = useRef<MouseState>({ x: -10000, y: -10000, isActive: false });
  const lastMouseRef = useRef<{ x: number; y: number; t: number }>({
    x: -10000,
    y: -10000,
    t: 0,
  });
  const trailSpawnRef = useRef<number>(0); // accumulo distanza per spawn
  const frameIdRef = useRef<number>(0);
  const reducedMotionRef = useRef<boolean>(false);
  // sync intensityCenter (prop) → ref leggibile nel raf loop senza rerender
  const intensityRef = useRef<IntensityCenter | null>(intensityCenter);
  useEffect(() => {
    intensityRef.current = intensityCenter;
  }, [intensityCenter]);
  // sync attractor (prop) → ref leggibile nel raf loop
  const attractorRef = useRef<Attractor | null>(attractor);
  useEffect(() => {
    attractorRef.current = attractor;
  }, [attractor]);
  // sync collisions (prop) → ref
  const collisionsRef = useRef<boolean>(collisions);
  useEffect(() => {
    collisionsRef.current = collisions;
  }, [collisions]);

  // === Init particelle ===
  const initParticles = useCallback(
    (width: number, height: number) => {
      const particleCount = Math.floor(
        width * height * PARTICLE_DENSITY * densityBoost
      );
      // Zona di rispetto al centro (logo): rifiutiamo le particelle che
      // cadono dentro il raggio, con probabilità decrescente verso l'esterno.
      const cx = width / 2;
      const cy = height / 2;
      const safeR = Math.min(width, height) * 0.32;
      const newParticles: Particle[] = [];

      let safety = 0;
      while (newParticles.length < particleCount && safety < particleCount * 5) {
        safety++;
        const x = Math.random() * width;
        const y = Math.random() * height;

        if (protectCenter) {
          const d = Math.sqrt((x - cx) ** 2 + (y - cy) ** 2);
          // probabilità di sopravvivenza: 0 al centro → 1 oltre safeR
          const survive = Math.min(1, d / safeR);
          if (Math.random() > survive) continue;
        }

        newParticles.push({
          x,
          y,
          originX: x,
          originY: y,
          vx: 0,
          vy: 0,
          size: randomRange(0.8, 2.2) * sizeBoost,
          color: pickColor(palettePicked),
          angle: Math.random() * Math.PI * 2,
        });
      }
      particlesRef.current = newParticles;

      const bgCount = Math.floor(width * height * BG_PARTICLE_DENSITY);
      const newBgParticles: BackgroundParticle[] = [];

      let bgSafety = 0;
      while (newBgParticles.length < bgCount && bgSafety < bgCount * 5) {
        bgSafety++;
        const x = Math.random() * width;
        const y = Math.random() * height;

        if (protectCenter) {
          const d = Math.sqrt((x - cx) ** 2 + (y - cy) ** 2);
          const survive = Math.min(1, d / safeR);
          if (Math.random() > survive) continue;
        }

        newBgParticles.push({
          x,
          y,
          vx: (Math.random() - 0.5) * 0.15,
          vy: (Math.random() - 0.5) * 0.15,
          size: randomRange(0.4, 1.2),
          alpha: randomRange(0.08, 0.3),
          phase: Math.random() * Math.PI * 2,
        });
      }
      backgroundParticlesRef.current = newBgParticles;
    },
    [densityBoost, sizeBoost, palettePicked, protectCenter]
  );

  // === Loop di animazione ===
  const animate = useCallback((time: number) => {
    // Tab in background → salta tutto il lavoro, mantieni solo il loop vivo
    if (document.hidden) {
      frameIdRef.current = requestAnimationFrame(animate);
      return;
    }
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const wCss = canvas.clientWidth;
    const hCss = canvas.clientHeight;

    ctx.clearRect(0, 0, wCss, hCss);

    // 1) Pulsazione radiale oro caldo
    const centerX = wCss / 2;
    const centerY = hCss * 0.42; // baricentro leggermente in alto, sotto la fenice
    const pulseSpeed = 0.0006;
    const pulseOpacity = Math.sin(time * pulseSpeed) * 0.04 + 0.10;

    const gradient = ctx.createRadialGradient(
      centerX,
      centerY,
      0,
      centerX,
      centerY,
      Math.max(wCss, hCss) * 0.7
    );
    gradient.addColorStop(0, `rgba(226, 201, 132, ${pulseOpacity})`);
    gradient.addColorStop(0.55, `rgba(180, 139, 62, ${pulseOpacity * 0.4})`);
    gradient.addColorStop(1, "rgba(180, 139, 62, 0)");

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, wCss, hCss);

    // 2) Particelle di sfondo (drift continuo, twinkling)
    const bgParticles = backgroundParticlesRef.current;
    for (let i = 0; i < bgParticles.length; i++) {
      const p = bgParticles[i];
      p.x += p.vx;
      p.y += p.vy;

      if (p.x < 0) p.x = wCss;
      if (p.x > wCss) p.x = 0;
      if (p.y < 0) p.y = hCss;
      if (p.y > hCss) p.y = 0;

      const twinkle = Math.sin(time * 0.0015 + p.phase) * 0.5 + 0.5;
      const currentAlpha = p.alpha * (0.4 + 0.6 * twinkle);

      ctx.globalAlpha = currentAlpha;
      ctx.fillStyle = "#b48b3e"; // oro antico — colore fisso per particelle di sfondo
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1.0;

    // === Fisica foreground ===
    const particles = particlesRef.current;
    const mouse = mouseRef.current;
    const skipPhysics = reducedMotionRef.current;
    const intensity = intensityRef.current;
    const att = attractorRef.current;
    // Raggio del "soffio" generato dall'apertura dell'ala
    const INTENSITY_RADIUS = 220;

    // Fase 1 — Forze (mouse + spring)
    if (!skipPhysics) {
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        if (mouse.isActive) {
          const dx = mouse.x - p.x;
          const dy = mouse.y - p.y;
          const distance = Math.sqrt(dx * dx + dy * dy);

          if (distance < MOUSE_RADIUS && distance > 0) {
            const forceDirectionX = dx / distance;
            const forceDirectionY = dy / distance;
            const force = (MOUSE_RADIUS - distance) / MOUSE_RADIUS;
            const repulsion = force * REPULSION_STRENGTH;
            p.vx -= forceDirectionX * repulsion * 5;
            p.vy -= forceDirectionY * repulsion * 5;
          }
        }

        // Soffio del centro di intensità (scia dell'ala aperta)
        if (intensity) {
          const idx = p.x - intensity.x;
          const idy = p.y - intensity.y;
          const idist = Math.sqrt(idx * idx + idy * idy);
          if (idist < INTENSITY_RADIUS && idist > 0) {
            const falloff = 1 - idist / INTENSITY_RADIUS;
            // Spinta radiale verso l'esterno + componente "leggera spirale"
            const push = falloff * intensity.strength * 0.9;
            p.vx += (idx / idist) * push;
            p.vy += (idy / idist) * push;
          }
        }

        // === BUCO NERO === attrazione radiale + spirale tangenziale
        if (att) {
          const ax = att.x - p.x;
          const ay = att.y - p.y;
          const adist = Math.sqrt(ax * ax + ay * ay);
          if (adist < att.radius && adist > 0.5) {
            // forza radiale ∝ 1/sqrt(d) clampato — più vicino = più forte
            const norm = 1 - adist / att.radius; // 0 al bordo, 1 al centro
            const gravity = att.strength * (0.4 + norm * norm * 3.5);
            const rx = ax / adist;
            const ry = ay / adist;
            // componente radiale (verso il centro)
            const radialW = 1 - att.swirl;
            // componente tangenziale (perpendicolare → orbita anti-oraria)
            const tx = -ry;
            const ty = rx;
            p.vx += (rx * radialW + tx * att.swirl) * gravity;
            p.vy += (ry * radialW + ty * att.swirl) * gravity;
          }
          // assorbimento: ricicla la particella ai bordi
          if (adist < att.absorbRadius) {
            const side = Math.floor(Math.random() * 4);
            if (side === 0) {
              p.x = Math.random() * wCss;
              p.y = -10;
            } else if (side === 1) {
              p.x = wCss + 10;
              p.y = Math.random() * hCss;
            } else if (side === 2) {
              p.x = Math.random() * wCss;
              p.y = hCss + 10;
            } else {
              p.x = -10;
              p.y = Math.random() * hCss;
            }
            p.originX = p.x;
            p.originY = p.y;
            p.vx = 0;
            p.vy = 0;
          }
        }

        const springDx = p.originX - p.x;
        const springDy = p.originY - p.y;
        // la molla è disabilitata se il buco nero la sta tirando
        const springW = att ? 0.15 : 1;
        p.vx += springDx * RETURN_SPEED * springW;
        p.vy += springDy * RETURN_SPEED * springW;
      }

      // Fase 2 — Collisioni elastiche (skippata per i campi ambient: O(n²))
      if (collisionsRef.current)
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const p1 = particles[i];
          const p2 = particles[j];

          const dx = p2.x - p1.x;
          const dy = p2.y - p1.y;
          const distSq = dx * dx + dy * dy;
          const minDist = p1.size + p2.size;

          if (distSq < minDist * minDist) {
            const dist = Math.sqrt(distSq);
            if (dist > 0.01) {
              const nx = dx / dist;
              const ny = dy / dist;

              const overlap = minDist - dist;
              const pushX = nx * overlap * 0.5;
              const pushY = ny * overlap * 0.5;

              p1.x -= pushX;
              p1.y -= pushY;
              p2.x += pushX;
              p2.y += pushY;

              const dvx = p1.vx - p2.vx;
              const dvy = p1.vy - p2.vy;
              const velocityAlongNormal = dvx * nx + dvy * ny;

              if (velocityAlongNormal > 0) {
                const m1 = p1.size;
                const m2 = p2.size;
                const restitution = 0.85;
                const impulseMagnitude =
                  (-(1 + restitution) * velocityAlongNormal) / (1 / m1 + 1 / m2);
                const impulseX = impulseMagnitude * nx;
                const impulseY = impulseMagnitude * ny;

                p1.vx += impulseX / m1;
                p1.vy += impulseY / m1;
                p2.vx -= impulseX / m2;
                p2.vy -= impulseY / m2;
              }
            }
          }
        }
      }
    }

    // Fase 3 — Integrazione + disegno
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];

      if (!skipPhysics) {
        p.vx *= DAMPING;
        p.vy *= DAMPING;
        p.x += p.vx;
        p.y += p.vy;
      }

      // Boost cromatico se vicino al centro di intensità
      let intensityBoost = 0;
      if (intensity) {
        const idx = p.x - intensity.x;
        const idy = p.y - intensity.y;
        const idist = Math.sqrt(idx * idx + idy * idy);
        if (idist < INTENSITY_RADIUS) {
          intensityBoost = (1 - idist / INTENSITY_RADIUS) * intensity.strength;
        }
      }

      const velocity = Math.sqrt(p.vx * p.vx + p.vy * p.vy);
      const baseOpacity = Math.min(0.78 + velocity * 0.15, 1);
      const [r, g, b] = COLOR_RGB[p.color];

      // Boost opacità minimo se vicino al centro intensità (in futuro)
      const opacity =
        p.color === "champagne"
          ? baseOpacity
          : baseOpacity * (0.85 + 0.15 * intensityBoost);

      const renderSize = p.size * (1 + intensityBoost * 0.4);

      ctx.beginPath();
      ctx.arc(p.x, p.y, renderSize, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${Math.min(opacity, 1)})`;
      ctx.fill();
    }

    // === Fase 4 — Scia cursore (polvere d'oro) ===
    const trail = trailRef.current;
    for (let i = trail.length - 1; i >= 0; i--) {
      const t = trail[i];
      // anche le polveri della scia subiscono il buco nero
      if (att) {
        const ax = att.x - t.x;
        const ay = att.y - t.y;
        const adist = Math.sqrt(ax * ax + ay * ay);
        if (adist < att.radius && adist > 0.5) {
          const norm = 1 - adist / att.radius;
          const gravity = att.strength * (0.4 + norm * norm * 3.5);
          const rx = ax / adist;
          const ry = ay / adist;
          const tx = -ry;
          const ty = rx;
          const radialW = 1 - att.swirl;
          t.vx += (rx * radialW + tx * att.swirl) * gravity * 0.6;
          t.vy += (ry * radialW + ty * att.swirl) * gravity * 0.6;
        }
        if (adist < att.absorbRadius) {
          // la polvere viene "mangiata" → accelera la morte
          t.life -= 0.15;
        }
      }
      t.x += t.vx;
      t.y += t.vy;
      t.vy += 0.005; // gravità delicata
      t.vx *= 0.985;
      t.vy *= 0.985;
      t.life -= t.decay;
      if (t.life <= 0) {
        trail.splice(i, 1);
        continue;
      }
      const [tr, tg, tb] = COLOR_RGB[t.color];
      // size shrink leggero + fade ease
      const ease = t.life * t.life;
      const size = t.baseSize * (0.4 + 0.6 * ease);
      const alpha = ease;
      ctx.beginPath();
      ctx.arc(t.x, t.y, size, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${tr}, ${tg}, ${tb}, ${alpha})`;
      ctx.fill();
    }

    frameIdRef.current = requestAnimationFrame(animate);
  }, []);

  // === Resize ===
  useEffect(() => {
    reducedMotionRef.current = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const handleResize = () => {
      const container = containerRef.current;
      const canvas = canvasRef.current;
      if (!container || !canvas) return;

      const { width, height } = container.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      const ctx = canvas.getContext("2d");
      if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      initParticles(width, height);
    };

    window.addEventListener("resize", handleResize);
    handleResize();

    return () => window.removeEventListener("resize", handleResize);
  }, [initParticles]);

  // === Start loop ===
  useEffect(() => {
    frameIdRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frameIdRef.current);
  }, [animate]);

  // === Mouse tracking globale ===
  // Catturiamo gli eventi a livello window perché la hero ha elementi figli
  // (fenice SVG, wordmark) con z-index superiore che intercetterebbero
  // onPointerMove sul div. Calcoliamo coordinate relative al container.
  useEffect(() => {
    // scia molto corposa: ogni STEP px → BURST particelle (2-3 alla volta)
    const SPAWN_STEP = 7;
    const SPAWN_BURST = 3;
    let spawnCounter = 0;

    const onMove = (e: PointerEvent) => {
      const container = containerRef.current;
      if (!container) return;
      const rect = container.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const inside =
        x >= 0 && x <= rect.width && y >= 0 && y <= rect.height;
      mouseRef.current = { x, y, isActive: inside };

      // === Spawn scia (polvere d'oro) ===
      if (!cursorTrail || !inside || reducedMotionRef.current) {
        lastMouseRef.current = { x, y, t: performance.now() };
        return;
      }
      const last = lastMouseRef.current;
      const dx = x - last.x;
      const dy = y - last.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 500) trailSpawnRef.current += dist;
      lastMouseRef.current = { x, y, t: performance.now() };

      while (trailSpawnRef.current >= SPAWN_STEP) {
        trailSpawnRef.current -= SPAWN_STEP;
        // BURST: spawn multipli a ogni step → scia più corposa
        for (let s = 0; s < SPAWN_BURST; s++) {
          spawnCounter++;
          // pattern: 1 grande ogni 2 → mix marcato grande/piccolo
          const isBig = spawnCounter % 2 === 0;
          const baseSize = isBig
            ? randomRange(3.4, 5.2)   // GRANDI: oro corposo
            : randomRange(1.0, 2.2);  // piccolissime: polvere
          // jitter posizionale più ampio per "alone" più largo
          const jx = (Math.random() - 0.5) * 14;
          const jy = (Math.random() - 0.5) * 14;
          const ang = Math.random() * Math.PI * 2;
          const sp = randomRange(0.2, 0.9);
          trailRef.current.push({
            x: x + jx,
            y: y + jy,
            vx: Math.cos(ang) * sp,
            vy: Math.sin(ang) * sp - 0.15,
            size: baseSize,
            baseSize,
            color: pickColor(palettePicked),
            life: 1,
            decay: isBig ? 0.009 : 0.018, // grandi vivono ancora più a lungo
          });
        }
      }
      // cap difensivo aumentato
      if (trailRef.current.length > 900) {
        trailRef.current.splice(0, trailRef.current.length - 900);
      }
    };
    const onLeave = () => {
      mouseRef.current.isActive = false;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerleave", onLeave);
    document.addEventListener("mouseleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("mouseleave", onLeave);
    };
  }, [cursorTrail, palettePicked]);

  return (
    <div
      ref={containerRef}
      className={[
        fillParent ? "absolute inset-0" : "relative",
        "overflow-hidden pointer-events-none",
        className,
      ].join(" ")}
      aria-hidden="true"
    >
      <canvas ref={canvasRef} className="block h-full w-full" />
    </div>
  );
};

/**
 * Componente default — versione standalone "demo" della hero La Fenice
 * con il canvas oro al posto del background. Utile come riferimento o per
 * page test. La produzione monta solo `GoldParticleField` dentro `HeroIntro`.
 */
const StandaloneHero: React.FC = () => {
  return (
    <div className="relative w-full h-screen bg-ivory-50 overflow-hidden selection:bg-gold-400 selection:text-ivory-50">
      <GoldParticleField />

      {/* Vignetting */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse at center, transparent 55%, rgba(180,139,62,0.06) 88%, rgba(125,93,36,0.12) 100%)",
        }}
        aria-hidden="true"
      />

      <div className="absolute inset-0 z-10 flex flex-col items-center justify-center px-4 pointer-events-none">
        <div className="max-w-4xl w-full text-center space-y-8">
          <div className="inline-block">
            <span className="py-1 px-3 border border-gold-300 text-[10px] uppercase tracking-[0.32em] text-gold-700 bg-ivory-50/60 backdrop-blur-sm">
              Distribuzione consulenziale
            </span>
          </div>

          <h1 className="wordmark text-5xl md:text-7xl lg:text-8xl text-ink-900">
            LA&nbsp;FENICE
          </h1>

          <div className="rule-gold-h mx-auto" />

          <p className="max-w-xl mx-auto text-base md:text-lg text-ink-600 font-light leading-relaxed">
            La cura come scienza. La bellezza come conseguenza.
          </p>
        </div>
      </div>
    </div>
  );
};

export default StandaloneHero;
