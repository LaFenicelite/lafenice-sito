"use client";

/**
 * MiniPhoenix — versione compatta della fenice usata come "sigillo" sulle card prodotto.
 * Si tinge dei colori del prodotto via prop, mantenendo l'anima dorata negli highlight.
 */

import { useId } from "react";

export function MiniPhoenix({
  tint = "#b48b3e",
  tintDeep = "#7d5d24",
  size = 80,
  className = "",
}: {
  tint?: string;
  tintDeep?: string;
  size?: number;
  className?: string;
}) {
  const id = useId().replace(/:/g, "");
  return (
    <svg
      viewBox="0 0 100 100"
      width={size}
      height={size}
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`mp-${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={tint} />
          <stop offset="100%" stopColor={tintDeep} />
        </linearGradient>
      </defs>
      <circle
        cx="50"
        cy="50"
        r="42"
        fill="none"
        stroke={`url(#mp-${id})`}
        strokeWidth="0.6"
      />
      <path
        d="M 52 28 C 56 35, 56 48, 53 60 C 51 68, 50 73, 50 76"
        stroke={`url(#mp-${id})`}
        strokeWidth="1.2"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M 54 42 C 64 38, 74 36, 82 36"
        stroke={`url(#mp-${id})`}
        strokeWidth="1"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M 54 46 C 66 48, 76 52, 82 56"
        stroke={`url(#mp-${id})`}
        strokeWidth="1"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M 48 42 C 38 38, 28 36, 22 38"
        stroke={`url(#mp-${id})`}
        strokeWidth="1"
        fill="none"
        strokeLinecap="round"
        opacity="0.7"
      />
      <path
        d="M 48 46 C 36 48, 26 52, 20 56"
        stroke={`url(#mp-${id})`}
        strokeWidth="1"
        fill="none"
        strokeLinecap="round"
        opacity="0.6"
      />
      <path
        d="M 50 76 C 46 84, 42 90, 38 94"
        stroke={`url(#mp-${id})`}
        strokeWidth="1"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M 50 76 C 54 84, 58 90, 62 94"
        stroke={`url(#mp-${id})`}
        strokeWidth="1"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M 50 76 C 50 86, 50 92, 50 96"
        stroke={`url(#mp-${id})`}
        strokeWidth="1"
        fill="none"
        strokeLinecap="round"
        opacity="0.7"
      />
      <circle
        cx="55"
        cy="26"
        r="3.5"
        stroke={`url(#mp-${id})`}
        strokeWidth="1"
        fill="none"
      />
      <path
        d="M 58.5 26 L 62 25 L 60 28 Z"
        fill={`url(#mp-${id})`}
        opacity="0.85"
      />
    </svg>
  );
}
