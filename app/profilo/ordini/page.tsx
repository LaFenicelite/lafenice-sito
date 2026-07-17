"use client";

import { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { ProfileGuard } from "@/components/ProfileGuard";
import { useAuth } from "@/contexts/AuthContext";
import {
  fetchUserOrders,
  orderStatusLabel,
  orderProgressPercent,
  type Order,
  type OrderStatus,
} from "@/lib/orders";
import { MOCK_ORDERS, shouldUseMockOrders } from "@/lib/orders-mock";

/**
 * /profilo/ordini — lista degli ordini dell'utente.
 *
 * Ogni ordine è una card editorial con:
 *  - Numero + data
 *  - Status badge con tinta per stato
 *  - Barra di progresso visuale (creato → pagato → spedito → consegnato)
 *  - Miniature articoli
 *  - Importo totale
 *  - Link al dettaglio
 *
 * Filtro per status in cima. Empty state se nessun ordine.
 */

const STATUS_FILTERS: { key: OrderStatus | "all"; label: string }[] = [
  { key: "all", label: "Tutti" },
  { key: "in_transit", label: "In viaggio" },
  { key: "delivered", label: "Consegnati" },
  { key: "pending", label: "In attesa" },
];

export default function OrdiniPage() {
  return (
    <ProfileGuard eyebrow="Il tuo scaffale" title="I miei ordini">
      <OrdiniContent />
    </ProfileGuard>
  );
}

function OrdiniContent() {
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<OrderStatus | "all">("all");

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    (async () => {
      setLoading(true);
      const real = await fetchUserOrders();
      if (cancelled) return;
      const shouldMock = shouldUseMockOrders(real.length);
      setOrders(shouldMock ? MOCK_ORDERS : real);
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [user]);

  const filtered = useMemo(() => {
    if (filter === "all") return orders;
    return orders.filter((o) => o.status === filter);
  }, [orders, filter]);

  if (loading) {
    return (
      <p className="text-[10px] uppercase tracking-[0.32em] text-ink-500 py-12 text-center">
        Recupero i tuoi ordini…
      </p>
    );
  }

  if (orders.length === 0) {
    return <EmptyState />;
  }

  return (
    <div className="pb-24">
      {/* Filtro status */}
      <div className="mb-8 flex flex-wrap items-center gap-2">
        {STATUS_FILTERS.map((f) => {
          const count =
            f.key === "all"
              ? orders.length
              : orders.filter((o) => o.status === f.key).length;
          const active = filter === f.key;
          return (
            <button
              key={f.key}
              type="button"
              onClick={() => setFilter(f.key)}
              className={[
                "px-4 py-2 rounded-full text-[11px] uppercase tracking-[0.24em] transition-all",
                active
                  ? "bg-ink-800 text-ivory-50"
                  : "bg-ivory-100 text-ink-700 hover:bg-ivory-200",
              ].join(" ")}
            >
              {f.label}
              <span
                className={[
                  "ml-2 font-serif tabular-nums",
                  active ? "text-gold-300" : "text-ink-400",
                ].join(" ")}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <p className="text-ink-500 text-sm py-8 text-center italic">
          Nessun ordine in questa categoria.
        </p>
      ) : (
        <div className="space-y-5">
          {filtered.map((order, i) => (
            <motion.div
              key={order.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.5,
                delay: i * 0.06,
                ease: [0.22, 1, 0.36, 1],
              }}
            >
              <OrderCard order={order} />
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════
// CARD SINGOLA ORDINE
// ═══════════════════════════════════════════════════════════════════════

function OrderCard({ order }: { order: Order }) {
  const progress = orderProgressPercent(order.status);
  const statusColor = getStatusColor(order.status);
  const itemCount = order.items.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <Link
      href={`/profilo/ordini/${order.id}`}
      className="group block bg-ivory-100 border border-ink-100 rounded-2xl overflow-hidden transition-all duration-300 hover:border-gold-400 hover:shadow-gold-soft"
    >
      {/* Header: numero + status + data */}
      <div className="p-6 md:p-7 flex flex-wrap items-start gap-4 justify-between border-b border-ink-100">
        <div className="min-w-0 flex-1">
          <p className="text-[10px] uppercase tracking-[0.32em] text-gold-700 mb-1">
            Ordine
          </p>
          <p className="font-serif text-xl md:text-2xl text-ink-900 tabular-nums">
            {order.orderNumber}
          </p>
          <p className="text-xs text-ink-500 font-light mt-1">
            {new Date(order.createdAt).toLocaleDateString("it-IT", {
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </p>
        </div>

        <div className="text-right">
          <span
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[10px] uppercase tracking-[0.24em]"
            style={{
              background: `${statusColor.bg}`,
              color: statusColor.fg,
            }}
          >
            <span
              className="block w-1.5 h-1.5 rounded-full"
              style={{ background: statusColor.fg }}
            />
            {orderStatusLabel(order.status)}
          </span>
          <p className="mt-3 font-serif text-2xl text-ink-900 tabular-nums">
            € {order.totalAmount.toFixed(2).replace(".", ",")}
          </p>
          <p className="text-[10px] text-ink-500 uppercase tracking-[0.22em]">
            {itemCount} {itemCount === 1 ? "articolo" : "articoli"}
          </p>
        </div>
      </div>

      {/* Progress bar */}
      <div className="px-6 md:px-7 pt-5 pb-3">
        <div className="relative h-1 rounded-full bg-ink-100 overflow-hidden">
          <div
            className="absolute inset-y-0 left-0 rounded-full transition-all duration-700"
            style={{
              width: `${progress}%`,
              background:
                "linear-gradient(90deg, rgba(180,139,62,0.8) 0%, rgba(226,201,132,1) 50%, rgba(180,139,62,0.9) 100%)",
            }}
          />
        </div>
        <div className="mt-3 flex items-center justify-between text-[9px] uppercase tracking-[0.26em] text-ink-500">
          <span className={progress >= 20 ? "text-ink-800" : ""}>Ordinato</span>
          <span className={progress >= 40 ? "text-ink-800" : ""}>
            In preparazione
          </span>
          <span className={progress >= 60 ? "text-ink-800" : ""}>Spedito</span>
          <span className={progress >= 100 ? "text-ink-800" : ""}>
            Consegnato
          </span>
        </div>
      </div>

      {/* Miniature articoli */}
      <div className="px-6 md:px-7 py-4 flex items-center gap-3 flex-wrap">
        {order.items.slice(0, 4).map((item) => (
          <div
            key={item.productSlug}
            className="flex items-center gap-3 bg-ivory-50 rounded-lg px-3 py-2 border border-ink-100"
          >
            {item.productImage && (
              <div className="relative w-8 h-8 rounded overflow-hidden shrink-0 bg-ivory-100">
                <Image
                  src={item.productImage}
                  alt={item.productName ?? item.productSlug}
                  fill
                  sizes="32px"
                  className="object-cover"
                />
              </div>
            )}
            <div className="min-w-0">
              <p className="text-xs font-serif text-ink-800 leading-tight truncate max-w-[160px]">
                {item.productName ?? item.productSlug}
              </p>
              <p className="text-[10px] text-ink-500">×{item.quantity}</p>
            </div>
          </div>
        ))}
        {order.items.length > 4 && (
          <span className="text-[10px] uppercase tracking-[0.24em] text-ink-500 pl-1">
            +{order.items.length - 4} altri
          </span>
        )}
      </div>

      {/* Footer: CTA + tracking hint */}
      <div className="px-6 md:px-7 py-4 border-t border-ink-100 bg-ivory-50/50 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 text-[10px] uppercase tracking-[0.28em] text-ink-500">
          {order.shipments[0]?.trackingNumber ? (
            <>
              <TruckIcon />
              <span>{order.shipments[0].carrier}</span>
              <span className="text-ink-400">·</span>
              <span className="font-mono normal-case tracking-normal">
                {order.shipments[0].trackingNumber}
              </span>
            </>
          ) : (
            <span>Nessuna spedizione ancora</span>
          )}
        </div>
        <span className="text-[10px] uppercase tracking-[0.32em] text-ink-600 group-hover:text-gold-700 transition-colors inline-flex items-center gap-2">
          <span>Vedi dettaglio</span>
          <span className="group-hover:translate-x-1 transition-transform inline-block">
            →
          </span>
        </span>
      </div>
    </Link>
  );
}

// ═══════════════════════════════════════════════════════════════════════
// EMPTY STATE
// ═══════════════════════════════════════════════════════════════════════

function EmptyState() {
  return (
    <div className="pb-16">
      <div className="relative overflow-hidden rounded-2xl border border-ink-100 bg-ivory-100 p-10 md:p-16 text-center">
        <div
          aria-hidden="true"
          className="absolute -top-32 -right-32 w-80 h-80 rounded-full pointer-events-none"
          style={{
            background:
              "radial-gradient(circle, rgba(226,201,132,0.25) 0%, transparent 65%)",
            filter: "blur(40px)",
          }}
        />

        <div className="relative max-w-xl mx-auto">
          <div className="mb-8 flex justify-center text-gold-500">
            <BagIcon size={72} />
          </div>
          <p className="text-[10px] uppercase tracking-[0.32em] text-gold-700 mb-3">
            Nessun ordine per ora
          </p>
          <h2 className="editorial-title text-3xl md:text-4xl mb-4">
            Il tuo primo rituale
            <br />
            <em className="font-light text-gold-600">ti aspetta.</em>
          </h2>
          <p className="text-ink-600 font-light max-w-md mx-auto mb-10 leading-relaxed">
            Quando farai il tuo primo ordine, qui troverai lo stato della
            spedizione, la fattura, e i punti che hai guadagnato.
          </p>
          <Link
            href="/#prodotti"
            className="inline-flex items-center gap-2.5 px-6 py-3 bg-ink-800 hover:bg-ink-900 text-ivory-50 rounded-lg transition-colors text-sm font-serif group"
          >
            <span>Vai al catalogo</span>
            <svg
              width="12"
              height="10"
              viewBox="0 0 14 10"
              fill="none"
              className="group-hover:translate-x-1 transition-transform"
            >
              <path
                d="M1 5h12M8 1l5 4-5 4"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </Link>
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════
// HELPERS
// ═══════════════════════════════════════════════════════════════════════

function getStatusColor(status: OrderStatus): { bg: string; fg: string } {
  const map: Record<OrderStatus, { bg: string; fg: string }> = {
    pending: { bg: "#faedcc", fg: "#8a6528" },
    paid: { bg: "#e2ebd6", fg: "#4d6b3d" },
    preparing: { bg: "#dfe6f0", fg: "#3d5b7a" },
    shipped: { bg: "#e8dff0", fg: "#5a3d7a" },
    in_transit: { bg: "#d6ecec", fg: "#2f6b6b" },
    out_for_delivery: { bg: "#f0e2d6", fg: "#8a5a2f" },
    delivered: { bg: "#d6ecd6", fg: "#3d7a3d" },
    cancelled: { bg: "#f0dcdc", fg: "#8a3d3d" },
    returned: { bg: "#e6e6e6", fg: "#5a5a5a" },
    refunded: { bg: "#e6e6e6", fg: "#5a5a5a" },
  };
  return map[status] ?? map.pending;
}

function TruckIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
    >
      <rect
        x="1"
        y="6"
        width="10"
        height="8"
        stroke="currentColor"
        strokeWidth="1"
      />
      <path
        d="M11 8 L 15 8 L 18 11 L 18 14 L 11 14 Z"
        stroke="currentColor"
        strokeWidth="1"
        fill="none"
      />
      <circle cx="6" cy="15" r="1.5" stroke="currentColor" strokeWidth="1" />
      <circle cx="14" cy="15" r="1.5" stroke="currentColor" strokeWidth="1" />
    </svg>
  );
}

function BagIcon({ size = 40 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M8 14 L 8 34 L 32 34 L 32 14 Z"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path
        d="M14 14 C 14 10, 16 6, 20 6 C 24 6, 26 10, 26 14"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );
}
