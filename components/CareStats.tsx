"use client";

import { animate } from "framer-motion";
import { useEffect, useState } from "react";

/**
 * CareStats — 3 contatori animati che partono da 0 al mount.
 * Rif. estetico: profile-dropdown "Likes/Posts/Views" tradotto in
 * metriche di cura reali.
 */

interface CareStatsProps {
  days: number;
  products: number;
  actions: number;
}

export function CareStats({ days, products, actions }: CareStatsProps) {
  return (
    <div className="grid grid-cols-3 py-10 md:py-12 border-y border-ink-100">
      <StatCell n={days} label="Giorni con noi" delay={0.05} />
      <StatCell n={products} label="Prodotti nel rituale" delay={0.15} withDivider />
      <StatCell n={actions} label="Azioni compiute" delay={0.25} withDivider />
    </div>
  );
}

function StatCell({
  n,
  label,
  delay,
  withDivider,
}: {
  n: number;
  label: string;
  delay: number;
  withDivider?: boolean;
}) {
  return (
    <div
      className={[
        "flex flex-col items-center text-center px-2",
        withDivider ? "border-l border-ink-100" : "",
      ].join(" ")}
    >
      <p className="font-serif text-3xl md:text-4xl text-ink-900 leading-none mb-2 tabular-nums">
        <AnimatedNumber to={n} delay={delay} />
      </p>
      <p className="text-[10px] uppercase tracking-[0.28em] text-ink-500 max-w-[10rem]">
        {label}
      </p>
    </div>
  );
}

function AnimatedNumber({ to, delay = 0 }: { to: number; delay?: number }) {
  const [v, setV] = useState(0);
  useEffect(() => {
    const controls = animate(0, to, {
      duration: 1.6,
      delay,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (n) => setV(Math.round(n)),
    });
    return () => controls.stop();
  }, [to, delay]);
  return <>{v}</>;
}
