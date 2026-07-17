"use client";

import * as React from "react";
import { Slot, Slottable } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

/**
 * GoldButton — sistema CTA La Fenice.
 *
 * Sintesi di:
 *   - struttura CVA (varianti pulite gestite a codice)
 *   - "filetto che si accende" (idea presa dal NeonButton, reinterpretata in oro)
 *   - forma editoriale-sigillo (rettangolare, no rounded-full, letter-spacing largo)
 *
 * Varianti
 *   - solid:    CTA primario, oro pieno → testo avorio. Massima gerarchia visiva.
 *   - outline:  CTA secondario (default), bordo oro sottile + due filetti
 *               oro top/bottom che si accendono sull'hover.
 *   - ghost:    CTA terziario, trasparente, solo testo oro sottolineato all'hover.
 *
 * Size
 *   - sm | default | lg
 *
 * Pattern d'uso:
 *   <GoldButton variant="solid">Inizia la consulenza</GoldButton>
 *   <GoldButton asChild><a href="...">Scopri</a></GoldButton>
 */

const goldButtonVariants = cva(
  // Base — tipografia editoriale, uppercase, transizioni morbide
  [
    "group relative inline-flex items-center justify-center gap-3",
    "font-sans uppercase tracking-[0.22em] font-medium",
    "transition-all duration-600 ease-[cubic-bezier(0.22,1,0.36,1)]",
    "cursor-pointer select-none",
    "focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-gold-400 focus-visible:ring-offset-2 focus-visible:ring-offset-ivory-50",
    "disabled:opacity-40 disabled:cursor-not-allowed disabled:pointer-events-none",
    "whitespace-nowrap",
  ].join(" "),
  {
    variants: {
      variant: {
        solid: [
          // Oro pieno con leggero gradiente verticale per profondità
          "bg-gradient-to-b from-gold-300 via-gold-400 to-gold-500",
          "text-ivory-50",
          "border border-gold-500",
          "shadow-[0_1px_0_0_rgba(180,139,62,0.4),0_10px_30px_-12px_rgba(125,93,36,0.5)]",
          "hover:from-gold-400 hover:to-gold-600",
          "hover:shadow-[0_1px_0_0_rgba(180,139,62,0.6),0_18px_40px_-14px_rgba(125,93,36,0.6)]",
          "active:translate-y-[1px]",
        ].join(" "),
        outline: [
          // Bordo oro sottile + filetti che si accendono
          "bg-transparent",
          "text-ink-900",
          "border border-gold-400",
          "hover:bg-gold-50",
          "hover:shadow-[0_0_0_1px_rgba(180,139,62,0.35),0_10px_30px_-12px_rgba(180,139,62,0.45)]",
          "active:translate-y-[1px]",
        ].join(" "),
        ghost: [
          "bg-transparent text-gold-700",
          "border border-transparent",
          "hover:text-gold-900",
          "hover:bg-gold-50/60",
        ].join(" "),
      },
      size: {
        sm: "h-9 px-5 text-[10px]",
        default: "h-12 px-7 text-[11px]",
        lg: "h-14 px-9 text-xs",
      },
    },
    defaultVariants: {
      variant: "outline",
      size: "default",
    },
  }
);

export interface GoldButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof goldButtonVariants> {
  /** Quando true, renderizza il componente figlio (es. <a>) preservando lo stile. */
  asChild?: boolean;
  /** Mostra/nasconde la freccia → trailing. Default: true. */
  withArrow?: boolean;
}

const GoldButton = React.forwardRef<HTMLButtonElement, GoldButtonProps>(
  (
    {
      className,
      variant,
      size,
      asChild = false,
      withArrow = true,
      children,
      ...props
    },
    ref
  ) => {
    const v = variant ?? "outline";
    // Solo la variante "outline" mostra i due filetti oro top/bottom che si accendono
    const showRules = v === "outline";

    const decorationTop = showRules ? (
      <span
        key="rule-top"
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-x-0 -top-px mx-auto h-px w-3/4",
          "bg-gradient-to-r from-transparent via-gold-500 to-transparent",
          "opacity-0 group-hover:opacity-100 transition-opacity duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
        )}
      />
    ) : null;

    const decorationBottom = showRules ? (
      <span
        key="rule-bottom"
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-x-0 -bottom-px mx-auto h-px w-3/4",
          "bg-gradient-to-r from-transparent via-gold-500 to-transparent",
          "opacity-0 group-hover:opacity-100 transition-opacity duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] delay-100"
        )}
      />
    ) : null;

    const arrow = withArrow ? (
      <span
        key="arrow"
        aria-hidden="true"
        className="inline-block transition-transform duration-600 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-1"
      >
        →
      </span>
    ) : null;

    // === asChild path ===
    // Slot accetta un solo "vero" child React: Slottable marca quale.
    // Le decorazioni convivono come sibling e non rompono il render.
    if (asChild) {
      return (
        <Slot
          ref={ref}
          className={cn(goldButtonVariants({ variant, size }), className)}
          {...props}
        >
          <>
            {decorationTop}
            <Slottable>{children}</Slottable>
            {arrow}
            {decorationBottom}
          </>
        </Slot>
      );
    }

    // === button path ===
    return (
      <button
        ref={ref}
        className={cn(goldButtonVariants({ variant, size }), className)}
        {...props}
      >
        {decorationTop}
        <span className="relative inline-flex items-center leading-none">
          {children}
        </span>
        {arrow}
        {decorationBottom}
      </button>
    );
  }
);

GoldButton.displayName = "GoldButton";

export { GoldButton, goldButtonVariants };
