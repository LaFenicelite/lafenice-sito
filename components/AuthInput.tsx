"use client";

import { InputHTMLAttributes, forwardRef, useState } from "react";

/**
 * AuthInput — input editoriale con:
 *   - Label caps sopra il campo
 *   - Bottom border oro che si intensifica al focus
 *   - Nessun bg fill: trasparente su ivory
 */

interface AuthInputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  hint?: string;
}

export const AuthInput = forwardRef<HTMLInputElement, AuthInputProps>(
  ({ label, hint, id, className, ...rest }, ref) => {
    const [focused, setFocused] = useState(false);
    return (
      <div className="w-full">
        <label
          htmlFor={id}
          className="block text-[10px] uppercase tracking-[0.28em] text-gold-700 mb-2"
        >
          {label}
        </label>
        <div className="relative">
          <input
            ref={ref}
            id={id}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            className={[
              "w-full bg-transparent px-0 py-3 text-ink-900 font-serif text-lg outline-none placeholder:text-ink-400 placeholder:font-sans placeholder:font-light placeholder:text-base transition-colors",
              className ?? "",
            ].join(" ")}
            {...rest}
          />
          {/* Line inferiore */}
          <span
            aria-hidden="true"
            className="absolute left-0 right-0 bottom-0 h-px bg-ink-200"
          />
          <span
            aria-hidden="true"
            className="absolute left-0 bottom-0 h-px bg-gold-500 transition-all duration-500 ease-cinematic"
            style={{
              width: focused ? "100%" : "0%",
              boxShadow: focused ? "0 0 8px rgba(180,139,62,0.35)" : "none",
            }}
          />
        </div>
        {hint && (
          <p className="mt-2 text-xs text-ink-500 font-light">{hint}</p>
        )}
      </div>
    );
  },
);

AuthInput.displayName = "AuthInput";
