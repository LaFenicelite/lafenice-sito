"use client";

import { useEffect, useRef } from "react";

/**
 * GoldCursor — cursore custom oro con scia dorata.
 *
 * Sostituisce il cursore nativo solo su desktop con puntatore fine.
 *   - Cerchio oro che segue il mouse con leggero smooth (lerp 0.25)
 *   - Cresce e diventa pieno su elementi interattivi (button, a, role=button)
 *   - Scia di micro-particelle dorate che spawnano durante il movimento
 *     e svaniscono in ~1s con fade + shrink
 *
 * Non si attiva su touch (mobile/tablet) per non interferire.
 * z-index 9999, pointer-events: none → non blocca mai i click.
 */
export function GoldCursor() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    // attivo solo su desktop con puntatore preciso
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      return;
    }
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const mouse = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const last = { x: mouse.x, y: mouse.y };
    const smooth = { x: mouse.x, y: mouse.y };
    let hoverInteractive = false;
    let currentSize = 9;
    let visible = false;

    type TrailParticle = {
      x: number;
      y: number;
      vx: number;
      vy: number;
      life: number;
      decay: number;
      size: number;
      hue: number; // 0 = champagne, 1 = oro deep, 2 = warm
    };
    const trail: TrailParticle[] = [];

    const COLORS: Array<[number, number, number]> = [
      [226, 201, 132], // champagne
      [180, 139, 62],  // deep gold
      [212, 170, 80],  // warm
    ];

    function onMove(e: PointerEvent) {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      if (!visible) visible = true;
    }
    function onLeave() {
      visible = false;
    }
    function onEnter() {
      visible = true;
    }

    function onOver(e: MouseEvent) {
      const t = e.target as HTMLElement | null;
      const isInteractive = !!t?.closest(
        'button, a, [role="button"], input, textarea, select, label, [data-cursor-grow]'
      );
      hoverInteractive = isInteractive;
    }

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerleave", onLeave);
    window.addEventListener("pointerenter", onEnter);
    document.addEventListener("mouseover", onOver, true);

    let raf = 0;
    const animate = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      ctx.clearRect(0, 0, w, h);

      // smooth follow del cursore principale
      smooth.x += (mouse.x - smooth.x) * 0.28;
      smooth.y += (mouse.y - smooth.y) * 0.28;

      // dimensione target del cerchio (interactive vs normale)
      const targetSize = hoverInteractive ? 22 : 10;
      currentSize += (targetSize - currentSize) * 0.18;

      // spawn scia
      const dx = mouse.x - last.x;
      const dy = mouse.y - last.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (visible && dist > 1.5) {
        const n = Math.min(3, Math.floor(dist / 5) + 1);
        for (let i = 0; i < n; i++) {
          const isBig = Math.random() < 0.18;
          trail.push({
            x: mouse.x + (Math.random() - 0.5) * 8,
            y: mouse.y + (Math.random() - 0.5) * 8,
            vx: (Math.random() - 0.5) * 0.4,
            vy: (Math.random() - 0.5) * 0.4 - 0.08,
            life: 1,
            decay: isBig ? 0.012 : 0.025,
            size: isBig ? 1.6 + Math.random() * 1.4 : 0.5 + Math.random() * 1,
            hue: Math.floor(Math.random() * 3),
          });
        }
      }
      last.x = mouse.x;
      last.y = mouse.y;

      // update + draw scia
      for (let i = trail.length - 1; i >= 0; i--) {
        const p = trail[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.985;
        p.vy *= 0.985;
        p.vy += 0.002;
        p.life -= p.decay;
        if (p.life <= 0) {
          trail.splice(i, 1);
          continue;
        }
        const eased = p.life * p.life;
        const [r, g, b] = COLORS[p.hue];
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (0.4 + 0.6 * eased), 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${eased * 0.85})`;
        ctx.fill();
      }
      if (trail.length > 300) trail.splice(0, trail.length - 300);

      // cursore principale: anello oro + dot interno
      if (visible) {
        // glow morbido attorno
        const grad = ctx.createRadialGradient(
          smooth.x,
          smooth.y,
          0,
          smooth.x,
          smooth.y,
          currentSize * 2.4
        );
        grad.addColorStop(0, "rgba(226, 201, 132, 0.32)");
        grad.addColorStop(0.5, "rgba(212, 170, 80, 0.10)");
        grad.addColorStop(1, "rgba(180, 139, 62, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(smooth.x, smooth.y, currentSize * 2.4, 0, Math.PI * 2);
        ctx.fill();

        // anello dorato
        ctx.beginPath();
        ctx.arc(smooth.x, smooth.y, currentSize, 0, Math.PI * 2);
        ctx.strokeStyle = hoverInteractive
          ? "rgba(232, 200, 74, 0.95)"
          : "rgba(180, 139, 62, 0.9)";
        ctx.lineWidth = hoverInteractive ? 1.6 : 1.2;
        ctx.stroke();

        // dot interno
        ctx.beginPath();
        ctx.arc(smooth.x, smooth.y, hoverInteractive ? 2.6 : 1.8, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(226, 201, 132, 1)";
        ctx.fill();
      }

      raf = requestAnimationFrame(animate);
    };
    raf = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("pointerenter", onEnter);
      document.removeEventListener("mouseover", onOver, true);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[9999] hidden md:block"
    />
  );
}
