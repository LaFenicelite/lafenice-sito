"use client";

import Link from "next/link";
import Image from "next/image";
import { SocialTooltip } from "./ui/social-media";
import { SOCIAL_ITEMS } from "@/lib/social";

const YEAR = new Date().getFullYear();

export function Footer() {
  return (
    <footer className="relative bg-ink-900 text-ivory-100">
      <div className="container-editorial py-20">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          {/* Sigillo */}
          <div className="md:col-span-4">
            <div className="flex items-center gap-4 mb-4">
              <div className="h-16 w-16 bg-ivory-50 flex items-center justify-center p-1">
                <Image
                  src="/logo.jpeg"
                  alt="La Fenice"
                  width={56}
                  height={56}
                  className="h-full w-full object-contain"
                />
              </div>
              <div>
                <p className="wordmark text-base text-ivory-100">
                  LA&nbsp;FENICE
                </p>
                <p className="text-[10px] tracking-editorial text-gold-300 mt-1">
                  Cosmetica professionale
                </p>
              </div>
            </div>
            <p className="text-sm text-ivory-100/70 font-light leading-relaxed max-w-sm mt-6">
              La cura come scienza. La bellezza come conseguenza.
            </p>
          </div>

          {/* Esplora */}
          <div className="md:col-span-3">
            <p className="editorial-eyebrow text-gold-300 mb-4">Esplora</p>
            <ul className="space-y-2 text-sm font-light">
              <FooterLink href="#manifesto">Manifesto</FooterLink>
              <FooterLink href="#diagnostico">Diagnostico</FooterLink>
              <FooterLink href="#prodotti">Prodotti</FooterLink>
              <FooterLink href="#pagelle">Pagelle</FooterLink>
              <FooterLink href="#tutorial">Tutorial</FooterLink>
              <FooterLink href="#profilo">Profilo di cura</FooterLink>
            </ul>
          </div>

          {/* Aree */}
          <div className="md:col-span-3">
            <p className="editorial-eyebrow text-gold-300 mb-4">Aree</p>
            <ul className="space-y-2 text-sm font-light">
              <li>
                <Link
                  href="/professionisti"
                  className="text-ivory-100/80 hover:text-gold-300 transition-colors duration-300"
                >
                  Per Professionisti
                </Link>
              </li>
              <li>
                <Link
                  href="/journal"
                  className="text-ivory-100/80 hover:text-gold-300 transition-colors duration-300"
                >
                  Journal
                </Link>
              </li>
              <li>
                <a
                  href="#chi-siamo"
                  className="text-ivory-100/80 hover:text-gold-300 transition-colors duration-300"
                >
                  Chi siamo
                </a>
              </li>
              <li>
                <a
                  href="#contatti"
                  className="text-ivory-100/80 hover:text-gold-300 transition-colors duration-300"
                >
                  Contatti
                </a>
              </li>
            </ul>
          </div>

          {/* Sociali */}
          <div className="md:col-span-2">
            <p className="editorial-eyebrow text-gold-300 mb-4">Sociali</p>
            <SocialTooltip items={SOCIAL_ITEMS} />
            <p className="mt-6 text-[10px] tracking-[0.32em] uppercase text-ivory-100/40">
              Seguici
            </p>
          </div>
        </div>

        <div className="mt-16 pt-8 border-t border-ivory-100/10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <p className="text-xs text-ivory-100/50 font-light">
            © {YEAR} La Fenice — Tutti i diritti riservati. P.IVA PLACEHOLDER
          </p>
          <div className="flex gap-6 text-xs text-ivory-100/50 font-light">
            <Link
              href="/privacy"
              className="hover:text-gold-300 transition-colors duration-300"
            >
              Privacy
            </Link>
            <Link
              href="/cookie-policy"
              className="hover:text-gold-300 transition-colors duration-300"
            >
              Cookie
            </Link>
            <Link
              href="/termini"
              className="hover:text-gold-300 transition-colors duration-300"
            >
              Termini
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

function FooterLink({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  return (
    <li>
      <a
        href={href}
        className="text-ivory-100/80 hover:text-gold-300 transition-colors duration-300"
      >
        {children}
      </a>
    </li>
  );
}
