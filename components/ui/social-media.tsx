"use client";

import React from "react";
import { cn } from "@/lib/utils";

/**
 * SocialTooltip — adattato al tema La Fenice "Oro su Light".
 *
 * Stato base: icone in oro deep su background avorio (coerenza editoriale).
 * Hover: il colore brand del social risale dal basso riempiendo l'icona, che
 * diventa avorio. Tooltip in colore brand sotto. Effetto "scoperta".
 *
 * API: ogni item ha un `Icon: React.ComponentType` (SVG inline che usa
 * currentColor) — più pulito e affidabile di img esterne.
 */

export interface SocialItem {
  href: string;
  ariaLabel: string;
  tooltip: string;
  Icon: React.ComponentType<{ className?: string }>;
  /** Colore brand del social (hex) — usato nel tooltip. */
  color: string;
  /** Override opzionale: CSS background completo per il fill hover.
   *  Se presente, sovrascrive `color` sul fill (es. gradient Instagram). */
  background?: string;
}

export interface SocialTooltipProps
  extends React.HTMLAttributes<HTMLUListElement> {
  items: SocialItem[];
}

const SocialTooltip = React.forwardRef<HTMLUListElement, SocialTooltipProps>(
  ({ className, items, ...props }, ref) => {
    return (
      <ul
        ref={ref}
        className={cn("flex items-center gap-3 md:gap-4", className)}
        {...props}
      >
        {items.map((item, index) => (
          <li key={index} className="relative group">
            <a
              href={item.href}
              aria-label={item.ariaLabel}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(
                "relative flex items-center justify-center h-11 w-11 rounded-full overflow-hidden",
                "bg-ivory-50 border border-gold-300/50",
                "transition-all duration-500 ease-cinematic",
                "group-hover:border-transparent group-hover:shadow-gold-soft group-hover:-translate-y-0.5"
              )}
              data-cursor-grow
            >
              {/* Fill che risale dal basso al hover */}
              <span
                aria-hidden="true"
                className="absolute inset-0 transition-all duration-500 ease-cinematic translate-y-full group-hover:translate-y-0"
                style={
                  item.background
                    ? { background: item.background }
                    : { backgroundColor: item.color }
                }
              />

              {/* Icona — oro a riposo, ivory al hover (via group-hover) */}
              <span
                className={cn(
                  "relative z-10 flex items-center justify-center w-5 h-5",
                  "text-gold-700 group-hover:text-ivory-50",
                  "transition-colors duration-500 ease-cinematic"
                )}
              >
                <item.Icon className="w-full h-full" />
              </span>
            </a>

            {/* Tooltip in colore brand sotto (gradient se presente) */}
            <div
              aria-hidden="true"
              className={cn(
                "pointer-events-none absolute left-1/2 -translate-x-1/2 bottom-[-38px]",
                "px-2.5 py-1 text-[10px] uppercase tracking-[0.32em] text-ivory-50 font-medium",
                "whitespace-nowrap rounded-sm",
                "opacity-0 invisible -translate-y-1",
                "transition-all duration-400 ease-cinematic",
                "group-hover:opacity-100 group-hover:visible group-hover:translate-y-0"
              )}
              style={
                item.background
                  ? { background: item.background }
                  : { backgroundColor: item.color }
              }
            >
              {item.tooltip}
            </div>
          </li>
        ))}
      </ul>
    );
  }
);

SocialTooltip.displayName = "SocialTooltip";

export { SocialTooltip };

/* =====================================================================
   Icone SVG inline — usano currentColor, niente dipendenze esterne.
   ===================================================================== */

export const InstagramIcon: React.ComponentType<{ className?: string }> = ({
  className,
}) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.6"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <rect x="3" y="3" width="18" height="18" rx="5" />
    <circle cx="12" cy="12" r="4" />
    <circle cx="17.5" cy="6.5" r="1.1" fill="currentColor" stroke="none" />
  </svg>
);

export const TikTokIcon: React.ComponentType<{ className?: string }> = ({
  className,
}) => (
  <svg
    viewBox="0 0 24 24"
    fill="currentColor"
    className={className}
    aria-hidden="true"
  >
    <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5.8 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
  </svg>
);

export const YouTubeIcon: React.ComponentType<{ className?: string }> = ({
  className,
}) => (
  <svg
    viewBox="0 0 24 24"
    fill="currentColor"
    className={className}
    aria-hidden="true"
  >
    <path d="M23.498 6.186a2.96 2.96 0 0 0-2.084-2.094C19.566 3.6 12 3.6 12 3.6s-7.566 0-9.414.492A2.96 2.96 0 0 0 .502 6.186 31.06 31.06 0 0 0 0 12c0 1.95.165 3.866.502 5.814a2.96 2.96 0 0 0 2.084 2.094c1.848.492 9.414.492 9.414.492s7.566 0 9.414-.492a2.96 2.96 0 0 0 2.084-2.094A31.06 31.06 0 0 0 24 12c0-1.95-.165-3.866-.502-5.814zM9.6 15.6V8.4l6.24 3.6L9.6 15.6z" />
  </svg>
);

export const LinkedInIcon: React.ComponentType<{ className?: string }> = ({
  className,
}) => (
  <svg
    viewBox="0 0 24 24"
    fill="currentColor"
    className={className}
    aria-hidden="true"
  >
    <path d="M20.45 20.45h-3.55v-5.57c0-1.33-.03-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.95v5.66H9.36V9h3.41v1.56h.05a3.74 3.74 0 0 1 3.37-1.85c3.6 0 4.26 2.37 4.26 5.45v6.29zM5.34 7.43a2.06 2.06 0 0 1-2.06-2.06A2.06 2.06 0 0 1 5.34 3.3a2.06 2.06 0 0 1 2.06 2.07 2.06 2.06 0 0 1-2.06 2.06zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.72v20.55C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.72C24 .77 23.2 0 22.22 0z" />
  </svg>
);
