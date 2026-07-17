"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

/**
 * ProfileSidebar — colonna sinistra della sezione profilo.
 * Le stesse voci del ProfileDropdown, presentate come navigazione persistente.
 */

interface NavItem {
  label: string;
  href: string;
  hint?: string;
  Icon: (p: { className?: string }) => JSX.Element;
  badge?: string;
}

const SIDEBAR_SECTIONS: { title: string; items: NavItem[] }[] = [
  {
    title: "Profilo",
    items: [
      { label: "Panoramica", href: "/profilo", Icon: DashboardIcon },
      { label: "Il mio account", href: "/profilo/account", Icon: UserIcon },
      { label: "Preferiti", href: "/profilo/preferiti", Icon: HeartIcon, badge: "3" },
    ],
  },
  {
    title: "Ordini",
    items: [
      { label: "I miei ordini", href: "/profilo/ordini", Icon: BoxIcon },
      { label: "Tracciamento", href: "/profilo/tracciamento", Icon: RouteIcon },
    ],
  },
  {
    title: "Cura personale",
    items: [
      { label: "Prenota consulenza", href: "/profilo/consulenza", Icon: CalendarIcon },
      { label: "Miglioriamo insieme", href: "/profilo/percorso", Icon: SparkleIcon, hint: "FAQ · tutorial" },
    ],
  },
];

export function ProfileSidebar() {
  const pathname = usePathname();

  return (
    <aside className="md:sticky md:top-28 md:self-start">
      <div className="md:pr-6 md:border-r md:border-ink-100">
        {SIDEBAR_SECTIONS.map((section, idx) => (
          <div key={idx} className={idx > 0 ? "mt-8" : ""}>
            <p className="text-[9px] uppercase tracking-[0.32em] text-gold-700 mb-3 px-1">
              {section.title}
            </p>
            <nav className="flex flex-col gap-0.5">
              {section.items.map((item) => {
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={[
                      "group flex items-center gap-3 px-3 py-2.5 rounded-xl transition-colors",
                      active
                        ? "bg-ivory-100 text-ink-900"
                        : "text-ink-700 hover:bg-ivory-100 hover:text-ink-900",
                    ].join(" ")}
                  >
                    <item.Icon
                      className={[
                        "w-4 h-4 shrink-0 transition-colors",
                        active ? "text-gold-700" : "text-ink-500 group-hover:text-gold-700",
                      ].join(" ")}
                    />
                    <span className="flex-1 min-w-0">
                      <span className="block text-sm leading-tight">{item.label}</span>
                      {item.hint && (
                        <span className="block text-[10px] uppercase tracking-[0.22em] text-ink-400 mt-0.5">
                          {item.hint}
                        </span>
                      )}
                    </span>
                    {item.badge && (
                      <span className="text-[10px] font-serif text-gold-700 tabular-nums shrink-0">
                        {item.badge}
                      </span>
                    )}
                    {active && (
                      <span
                        aria-hidden="true"
                        className="w-1 h-4 bg-gold-500 rounded-full shrink-0"
                      />
                    )}
                  </Link>
                );
              })}
            </nav>
          </div>
        ))}
      </div>
    </aside>
  );
}

// ═══ Icone ══════════════════════════════════════════════════════════════

function DashboardIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className}>
      <rect x="3" y="3" width="6" height="6" stroke="currentColor" strokeWidth="1.1" />
      <rect x="11" y="3" width="6" height="6" stroke="currentColor" strokeWidth="1.1" />
      <rect x="3" y="11" width="6" height="6" stroke="currentColor" strokeWidth="1.1" />
      <rect x="11" y="11" width="6" height="6" stroke="currentColor" strokeWidth="1.1" />
    </svg>
  );
}

function UserIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className}>
      <circle cx="10" cy="7" r="3" stroke="currentColor" strokeWidth="1.1" />
      <path
        d="M3.5 17 C 4 13, 6.5 12, 10 12 C 13.5 12, 16 13, 16.5 17"
        stroke="currentColor"
        strokeWidth="1.1"
        strokeLinecap="round"
      />
    </svg>
  );
}

function HeartIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className}>
      <path
        d="M10 16 C 10 16, 3 12, 3 7.5 C 3 5, 5 3.5, 7 4 C 8.5 4.3, 10 6, 10 6 C 10 6, 11.5 4.3, 13 4 C 15 3.5, 17 5, 17 7.5 C 17 12, 10 16, 10 16 Z"
        stroke="currentColor"
        strokeWidth="1.1"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function BoxIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className}>
      <path
        d="M3 6.5 L 10 3 L 17 6.5 L 17 14 L 10 17.5 L 3 14 Z"
        stroke="currentColor"
        strokeWidth="1.1"
        strokeLinejoin="round"
      />
      <path d="M3 6.5 L 10 10 L 17 6.5" stroke="currentColor" strokeWidth="1.1" strokeLinejoin="round" />
      <path d="M10 10 L 10 17.5" stroke="currentColor" strokeWidth="1.1" />
    </svg>
  );
}

function RouteIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className}>
      <circle cx="5" cy="5" r="1.6" stroke="currentColor" strokeWidth="1.1" />
      <circle cx="15" cy="15" r="1.6" stroke="currentColor" strokeWidth="1.1" />
      <path
        d="M5 7 C 5 11, 8 10, 10 10 C 12 10, 15 11, 15 13"
        stroke="currentColor"
        strokeWidth="1.1"
        strokeLinecap="round"
        strokeDasharray="1.5 2"
      />
    </svg>
  );
}

function CalendarIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className}>
      <rect x="3" y="4.5" width="14" height="12.5" stroke="currentColor" strokeWidth="1.1" />
      <path d="M3 8 L 17 8" stroke="currentColor" strokeWidth="1.1" />
      <path d="M6.5 3 L 6.5 6" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" />
      <path d="M13.5 3 L 13.5 6" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" />
      <circle cx="10" cy="12" r="1" fill="currentColor" />
    </svg>
  );
}

function SparkleIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className}>
      <path
        d="M10 3 L 11 8.5 L 16.5 10 L 11 11.5 L 10 17 L 9 11.5 L 3.5 10 L 9 8.5 Z"
        stroke="currentColor"
        strokeWidth="1"
        strokeLinejoin="round"
      />
      <path
        d="M15 4 L 15.5 6 L 17.5 6.5 L 15.5 7 L 15 9 L 14.5 7 L 12.5 6.5 L 14.5 6 Z"
        fill="currentColor"
        opacity="0.6"
      />
    </svg>
  );
}
