"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { ProfileDropdown } from "./ProfileDropdown";
import { useAuth } from "@/contexts/AuthContext";

/**
 * NavBar — sigillo discreto in alto, appare dopo l'apertura.
 * Diventa solida quando si scrolla.
 */

const NAV_LINKS = [
  { href: "#manifesto", label: "Chi Siamo" },
  { href: "#diagnostico", label: "Consulenza Personale" },
  { href: "#prodotti", label: "Prodotti" },
  { href: "/ingredienti", label: "Ingredienti" },
  { href: "#pagelle", label: "Su di Noi" },
  { href: "#contatti", label: "Contatti" },
];

export function NavBar() {
  const [scrolled, setScrolled] = useState(false);
  const [visible, setVisible] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    // Sulla home aspetta l'intro (5.4s alla prima visita).
    // Su tutte le altre route appare subito.
    const isHome = pathname === "/";
    const seen = sessionStorage.getItem("lafenice:intro-seen") === "1";
    const delay = isHome && !seen ? 5400 : 100;
    const t = window.setTimeout(() => setVisible(true), delay);
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("scroll", onScroll);
    };
  }, [pathname]);

  return (
    <header
      className={[
        "fixed left-0 right-0 top-0 z-40 transition-all duration-700 ease-silk",
        visible ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-4",
        // Glass morphism: SEMPRE trasparente con blur. Niente più stacco netto.
        // Quando scrolled aumentiamo il blur per più "presenza" senza tinta.
        scrolled
          ? "backdrop-blur-xl bg-ivory-50/30"
          : "backdrop-blur-sm bg-ivory-50/5",
      ].join(" ")}
    >
      <div className="container-editorial flex h-20 items-center justify-between">
        <Link
          href="/"
          className="group flex items-center gap-3 text-ink-900 hover:text-gold-600 transition-colors duration-300"
          aria-label="La Fenice — Home"
        >
          <span className="relative block h-14 w-16">
            {/* glow dorato che cresce al hover */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 -m-2 rounded-full opacity-0 blur-md transition-opacity duration-500 group-hover:opacity-80"
              style={{
                background:
                  "radial-gradient(circle at 50% 50%, rgba(226, 201, 132, 0.55) 0%, rgba(212, 126, 64, 0.18) 45%, transparent 75%)",
              }}
            />
            <Image
              src="/logo-lafenice.png"
              alt="La Fenice"
              width={240}
              height={200}
              priority
              className="relative h-14 w-auto object-contain transition-transform duration-500 ease-out group-hover:scale-110 group-hover:-translate-y-0.5"
            />
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-8">
          {NAV_LINKS.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="text-[11px] uppercase tracking-editorial text-ink-700 hover:text-gold-600 transition-colors duration-300"
            >
              {l.label}
            </a>
          ))}
        </nav>

        <div className="hidden md:flex items-center gap-6">
          {/* Profilo — sigillo Fenice con dropdown al hover. Prima di Professionisti. */}
          <ProfileDropdownAuthAware />

          <Link
            href="/professionisti"
            className="inline-flex items-center gap-2 text-[11px] uppercase tracking-editorial text-gold-600 hover:text-gold-700 transition-colors duration-300"
          >
            <span>Per Professionisti</span>
            <svg
              width="10"
              height="10"
              viewBox="0 0 10 10"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M2 5h6m0 0L5 2m3 3L5 8"
                stroke="currentColor"
                strokeWidth="1"
                strokeLinecap="round"
              />
            </svg>
          </Link>
        </div>

        {/* Mobile: icona profilo + burger */}
        <div className="md:hidden flex items-center gap-2">
          <ProfileMobileTrigger />

          {/* Mobile burger (placeholder semplice) */}
          <button
            aria-label="Apri menu"
            className="text-ink-900 p-2 cursor-pointer"
            type="button"
          >
            <svg width="20" height="14" viewBox="0 0 20 14" fill="none">
              <line x1="0" y1="1" x2="20" y2="1" stroke="currentColor" />
              <line x1="0" y1="7" x2="20" y2="7" stroke="currentColor" />
              <line x1="0" y1="13" x2="20" y2="13" stroke="currentColor" />
            </svg>
          </button>
        </div>
      </div>
    </header>
  );
}

/**
 * ProfileDropdownAuthAware — wrap che legge lo stato auth e passa isAuthenticated
 * + userInitial al ProfileDropdown desktop.
 */
function ProfileDropdownAuthAware() {
  const { user, isAuthenticated } = useAuth();
  const initial = user?.name?.charAt(0).toUpperCase();
  return <ProfileDropdown isAuthenticated={isAuthenticated} userInitial={initial} />;
}

/**
 * ProfileMobileTrigger — icona profilo mobile che porta a /profilo se loggato,
 * altrimenti a /accedi.
 */
function ProfileMobileTrigger() {
  const { user, isAuthenticated } = useAuth();
  const initial = user?.name?.charAt(0).toUpperCase();
  return (
    <Link
      href={isAuthenticated ? "/profilo" : "/accedi"}
      aria-label={isAuthenticated ? "Il tuo profilo" : "Accedi"}
      className="flex items-center justify-center h-9 w-9 rounded-full border border-gold-300 text-gold-700"
    >
      {initial ? (
        <span className="font-serif italic leading-none translate-y-[1px]">{initial}</span>
      ) : (
        <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <circle cx="8" cy="5.5" r="2.4" stroke="currentColor" strokeWidth="1.3" />
          <path d="M3 13.5 C 3.5 10.8, 5.5 10, 8 10 C 10.5 10, 12.5 10.8, 13 13.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" fill="none" />
        </svg>
      )}
    </Link>
  );
}
