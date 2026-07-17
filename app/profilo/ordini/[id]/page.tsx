"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useParams } from "next/navigation";
import { motion } from "framer-motion";
import { ProfileGuard } from "@/components/ProfileGuard";
import { useAuth } from "@/contexts/AuthContext";
import {
  fetchOrder,
  orderStatusLabel,
  orderProgressPercent,
  shipmentStatusLabel,
  type Order,
} from "@/lib/orders";
import { findMockOrder, shouldUseMockOrders } from "@/lib/orders-mock";

/**
 * /profilo/ordini/[id] — dettaglio ordine con timeline tracking.
 *
 * Sezioni:
 *  - Header con numero + status + total
 *  - Timeline eventi tracking (colonna verticale con puntini/linee oro)
 *  - Griglia articoli
 *  - Indirizzo di spedizione
 *  - Riepilogo economico + punti
 */

export default function OrderDetailPage() {
  return (
    <ProfileGuard>
      <OrderDetailContent />
    </ProfileGuard>
  );
}

function OrderDetailContent() {
  const params = useParams<{ id: string }>();
  const { user } = useAuth();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user || !params?.id) return;
    let cancelled = false;
    (async () => {
      setLoading(true);
      const orderId = params.id;

      // Prima proviamo mock (id inizia con "mock-")
      if (orderId.startsWith("mock-")) {
        const mock = findMockOrder(orderId);
        if (!cancelled) {
          setOrder(mock);
          setLoading(false);
        }
        return;
      }

      // Altrimenti Supabase
      const real = await fetchOrder(orderId);
      if (!cancelled) {
        // Se non c'è, prova a vedere se stiamo mostrando ordini mock
        if (!real && shouldUseMockOrders(0)) {
          setOrder(findMockOrder(orderId));
        } else {
          setOrder(real);
        }
        setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [user, params?.id]);

  if (loading) {
    return (
      <p className="text-[10px] uppercase tracking-[0.32em] text-ink-500 py-12 text-center">
        Un momento…
      </p>
    );
  }

  if (!order) {
    return (
      <div className="py-16 text-center">
        <p className="text-[10px] uppercase tracking-[0.32em] text-ink-500 mb-4">
          Ordine non trovato
        </p>
        <Link
          href="/profilo/ordini"
          className="text-sm text-gold-700 hover:text-gold-800 font-serif italic"
        >
          ← Torna agli ordini
        </Link>
      </div>
    );
  }

  const progress = orderProgressPercent(order.status);
  const primaryShipment = order.shipments[0];

  return (
    <div className="pb-24">
      {/* Torna alla lista */}
      <Link
        href="/profilo/ordini"
        className="inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.28em] text-ink-500 hover:text-gold-700 transition-colors mb-8 group"
      >
        <span className="group-hover:-translate-x-1 transition-transform inline-block">
          ←
        </span>
        <span>Ordini</span>
      </Link>

      {/* HEADER */}
      <header className="mb-10 md:mb-12">
        <p className="text-[10px] uppercase tracking-[0.32em] text-gold-700 mb-3">
          Ordine {order.orderNumber}
        </p>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="editorial-title text-3xl md:text-5xl leading-[0.95] mb-2">
              {orderStatusLabel(order.status)}
            </h1>
            <p className="text-sm text-ink-500 font-light">
              Effettuato il{" "}
              {new Date(order.createdAt).toLocaleDateString("it-IT", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </p>
          </div>
          <div className="text-right">
            <p className="text-[10px] uppercase tracking-[0.28em] text-ink-500 mb-1">
              Totale
            </p>
            <p className="font-serif text-3xl md:text-4xl text-ink-900 tabular-nums">
              € {order.totalAmount.toFixed(2).replace(".", ",")}
            </p>
          </div>
        </div>

        {/* Progress bar */}
        <div className="mt-8">
          <div className="relative h-1.5 rounded-full bg-ink-100 overflow-hidden">
            <motion.div
              className="absolute inset-y-0 left-0 rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
              style={{
                background:
                  "linear-gradient(90deg, rgba(180,139,62,0.85) 0%, rgba(226,201,132,1) 55%, rgba(180,139,62,0.85) 100%)",
                boxShadow: "0 0 12px rgba(226,201,132,0.4)",
              }}
            />
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
        {/* ═══ COL SINISTRA (2/3) — TRACKING TIMELINE + ITEMS ═══ */}
        <div className="lg:col-span-2 space-y-6">
          {/* TRACKING TIMELINE */}
          {primaryShipment ? (
            <Card>
              <SectionHeader
                eyebrow="Spedizione"
                title="Timeline del tracking"
                right={
                  primaryShipment.trackingUrl && (
                    <a
                      href={primaryShipment.trackingUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[10px] uppercase tracking-[0.28em] text-gold-700 hover:text-gold-800 inline-flex items-center gap-1.5"
                    >
                      <span>Apri sul corriere</span>
                      <svg
                        width="10"
                        height="10"
                        viewBox="0 0 10 10"
                        fill="none"
                        aria-hidden="true"
                      >
                        <path
                          d="M2 8 L 8 2 M 4 2 L 8 2 L 8 6"
                          stroke="currentColor"
                          strokeWidth="1"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </a>
                  )
                }
              />

              {/* Info corriere */}
              <div className="mb-6 flex items-center gap-4 flex-wrap">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.28em] text-ink-500 mb-0.5">
                    Corriere
                  </p>
                  <p className="font-serif text-lg text-ink-900">
                    {primaryShipment.carrier}
                  </p>
                </div>
                <div className="border-l border-ink-100 pl-4">
                  <p className="text-[10px] uppercase tracking-[0.28em] text-ink-500 mb-0.5">
                    Numero tracking
                  </p>
                  <p className="font-mono text-sm text-ink-800">
                    {primaryShipment.trackingNumber}
                  </p>
                </div>
                <div className="border-l border-ink-100 pl-4">
                  <p className="text-[10px] uppercase tracking-[0.28em] text-ink-500 mb-0.5">
                    Stato attuale
                  </p>
                  <p className="font-serif text-sm text-ink-800">
                    {shipmentStatusLabel(primaryShipment.status)}
                  </p>
                </div>
                {primaryShipment.estimatedDelivery && (
                  <div className="border-l border-ink-100 pl-4">
                    <p className="text-[10px] uppercase tracking-[0.28em] text-ink-500 mb-0.5">
                      Consegna prevista
                    </p>
                    <p className="font-serif text-sm text-ink-800">
                      {new Date(
                        primaryShipment.estimatedDelivery,
                      ).toLocaleDateString("it-IT", {
                        day: "numeric",
                        month: "short",
                      })}
                    </p>
                  </div>
                )}
              </div>

              {/* Timeline */}
              {primaryShipment.events.length === 0 ? (
                <p className="text-sm text-ink-500 italic">
                  Nessun evento ancora registrato.
                </p>
              ) : (
                <ol className="relative border-l-2 border-ink-100 ml-3 space-y-6 pt-2">
                  {[...primaryShipment.events]
                    .sort(
                      (a, b) =>
                        new Date(b.eventAt).getTime() -
                        new Date(a.eventAt).getTime(),
                    )
                    .map((event, i) => {
                      const isLast = i === 0;
                      return (
                        <motion.li
                          key={i}
                          initial={{ opacity: 0, x: -8 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{
                            duration: 0.5,
                            delay: i * 0.08,
                            ease: [0.22, 1, 0.36, 1],
                          }}
                          className="pl-6 relative"
                        >
                          {/* Puntino */}
                          <span
                            aria-hidden="true"
                            className={[
                              "absolute -left-[9px] top-1 w-4 h-4 rounded-full border-2 bg-ivory-50",
                              isLast ? "border-gold-500" : "border-ink-200",
                            ].join(" ")}
                          >
                            {isLast && (
                              <span
                                className="absolute inset-0.5 rounded-full bg-gold-500"
                                style={{
                                  boxShadow: "0 0 8px rgba(226,201,132,0.7)",
                                }}
                              />
                            )}
                          </span>

                          <p
                            className={[
                              "text-[9px] uppercase tracking-[0.28em] mb-1",
                              isLast ? "text-gold-700" : "text-ink-500",
                            ].join(" ")}
                          >
                            {formatEventDate(event.eventAt)}
                          </p>
                          <p className="font-serif text-base leading-tight text-ink-900">
                            {event.description}
                          </p>
                          {event.location && (
                            <p className="text-xs text-ink-500 font-light mt-1 inline-flex items-center gap-1.5">
                              <PinIcon />
                              {event.location}
                            </p>
                          )}
                        </motion.li>
                      );
                    })}
                </ol>
              )}
            </Card>
          ) : (
            <Card>
              <SectionHeader
                eyebrow="Spedizione"
                title="Non ancora spedito"
              />
              <p className="text-sm text-ink-600 font-light">
                Appena il tuo ordine partirà dal nostro magazzino, qui vedrai il
                corriere, il numero di tracking e la timeline degli eventi in
                tempo reale.
              </p>
            </Card>
          )}

          {/* ARTICOLI */}
          <Card>
            <SectionHeader
              eyebrow="Prodotti"
              title="Cosa contiene questo ordine"
            />
            <div className="divide-y divide-ink-100">
              {order.items.map((item) => (
                <div
                  key={item.productSlug}
                  className="py-4 flex items-center gap-4"
                >
                  {item.productImage ? (
                    <div className="relative w-16 h-16 rounded-lg overflow-hidden shrink-0 bg-ivory-50 border border-ink-100">
                      <Image
                        src={item.productImage}
                        alt={item.productName ?? item.productSlug}
                        fill
                        sizes="64px"
                        className="object-cover"
                      />
                    </div>
                  ) : (
                    <div className="w-16 h-16 rounded-lg bg-ivory-100 border border-ink-100 shrink-0" />
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-[10px] uppercase tracking-[0.28em] text-gold-700 mb-0.5">
                      {item.productBrand ?? "—"}
                    </p>
                    <p className="font-serif text-base text-ink-900 leading-tight">
                      {item.productName ?? item.productSlug}
                    </p>
                    <p className="text-xs text-ink-500 mt-0.5 font-light">
                      Quantità: <span className="tabular-nums">{item.quantity}</span>
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-serif text-lg text-ink-900 tabular-nums">
                      € {(item.unitPrice * item.quantity).toFixed(2).replace(".", ",")}
                    </p>
                    {item.quantity > 1 && (
                      <p className="text-[10px] text-ink-500">
                        € {item.unitPrice.toFixed(2).replace(".", ",")} cad.
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* ═══ COL DESTRA (1/3) — RIEPILOGO + INDIRIZZO ═══ */}
        <div className="space-y-6">
          {/* RIEPILOGO ECONOMICO */}
          <Card>
            <SectionHeader eyebrow="Totale" title="Riepilogo" />
            <dl className="space-y-3 text-sm">
              <Row
                label="Subtotale"
                value={`€ ${order.subtotal.toFixed(2).replace(".", ",")}`}
              />
              <Row
                label="Spedizione"
                value={
                  order.shippingCost === 0
                    ? "Gratuita"
                    : `€ ${order.shippingCost.toFixed(2).replace(".", ",")}`
                }
                valueClass={order.shippingCost === 0 ? "text-gold-700 italic" : ""}
              />
              {order.discountAmount > 0 && (
                <Row
                  label="Sconto punti"
                  value={`− € ${order.discountAmount.toFixed(2).replace(".", ",")}`}
                  valueClass="text-red-700"
                />
              )}
              <div className="pt-3 border-t border-ink-100">
                <Row
                  label="Totale"
                  value={`€ ${order.totalAmount.toFixed(2).replace(".", ",")}`}
                  bold
                />
              </div>
            </dl>

            {/* Punti */}
            {(order.pointsEarned > 0 || order.pointsUsed > 0) && (
              <div className="mt-6 pt-5 border-t border-dashed border-gold-200 space-y-2 text-sm">
                {order.pointsEarned > 0 && (
                  <Row
                    label="Punti guadagnati"
                    value={`+${order.pointsEarned}`}
                    valueClass="text-gold-700"
                  />
                )}
                {order.pointsUsed > 0 && (
                  <Row
                    label="Punti utilizzati"
                    value={`−${order.pointsUsed}`}
                    valueClass="text-ink-600"
                  />
                )}
              </div>
            )}
          </Card>

          {/* INDIRIZZO DI SPEDIZIONE */}
          {order.shippingAddress && (
            <Card>
              <SectionHeader
                eyebrow="Consegna"
                title="Indirizzo di spedizione"
              />
              <address className="not-italic text-sm text-ink-800 leading-relaxed font-light">
                <p className="font-serif text-base text-ink-900 mb-1">
                  {order.shippingAddress.recipientName}
                </p>
                <p>
                  {order.shippingAddress.street}
                  {order.shippingAddress.streetNumber && (
                    <>, {order.shippingAddress.streetNumber}</>
                  )}
                </p>
                <p>
                  {order.shippingAddress.postalCode} {order.shippingAddress.city}
                  {order.shippingAddress.province && (
                    <> ({order.shippingAddress.province})</>
                  )}
                </p>
                <p>{order.shippingAddress.country}</p>
                {order.shippingAddress.phone && (
                  <p className="mt-2 text-ink-500 text-xs">
                    Telefono: {order.shippingAddress.phone}
                  </p>
                )}
              </address>
            </Card>
          )}

          {/* SUPPORTO */}
          <Card>
            <p className="text-[10px] uppercase tracking-[0.32em] text-gold-700 mb-3">
              Problemi con l'ordine?
            </p>
            <p className="text-sm text-ink-700 font-light leading-relaxed mb-4">
              Scrivici — rispondiamo entro un giorno lavorativo con una soluzione, non con un modulo.
            </p>
            <Link
              href="/#contatti"
              className="inline-flex items-center gap-2 text-sm text-ink-900 hover:text-gold-700 transition-colors font-serif italic"
            >
              <span>Scrivi a Carmine</span>
              <span>→</span>
            </Link>
          </Card>
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════
// SUB-COMPONENTI
// ═══════════════════════════════════════════════════════════════════════

function Card({ children }: { children: React.ReactNode }) {
  return (
    <div className="p-6 md:p-7 rounded-2xl border border-ink-100 bg-ivory-100">
      {children}
    </div>
  );
}

function SectionHeader({
  eyebrow,
  title,
  right,
}: {
  eyebrow: string;
  title: string;
  right?: React.ReactNode;
}) {
  return (
    <header className="mb-5 flex items-end justify-between gap-3">
      <div>
        <p className="text-[10px] uppercase tracking-[0.32em] text-gold-700 mb-1">
          {eyebrow}
        </p>
        <h2 className="editorial-title text-xl md:text-2xl">{title}</h2>
      </div>
      {right}
    </header>
  );
}

function Row({
  label,
  value,
  valueClass,
  bold,
}: {
  label: string;
  value: string;
  valueClass?: string;
  bold?: boolean;
}) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <dt
        className={
          bold ? "font-serif text-base text-ink-900" : "text-ink-600 font-light"
        }
      >
        {label}
      </dt>
      <dd
        className={[
          "tabular-nums",
          bold ? "font-serif text-lg text-ink-900" : "text-ink-800",
          valueClass ?? "",
        ].join(" ")}
      >
        {value}
      </dd>
    </div>
  );
}

function PinIcon() {
  return (
    <svg
      width="10"
      height="10"
      viewBox="0 0 10 10"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M5 1 C 3 1, 2 2.5, 2 4 C 2 6, 5 9, 5 9 C 5 9, 8 6, 8 4 C 8 2.5, 7 1, 5 1 Z"
        stroke="currentColor"
        strokeWidth="1"
        strokeLinejoin="round"
      />
      <circle cx="5" cy="4" r="1" fill="currentColor" />
    </svg>
  );
}

function formatEventDate(iso: string): string {
  const d = new Date(iso);
  const now = new Date();
  const isToday = d.toDateString() === now.toDateString();
  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);
  const isYesterday = d.toDateString() === yesterday.toDateString();

  const time = d.toLocaleTimeString("it-IT", {
    hour: "2-digit",
    minute: "2-digit",
  });

  if (isToday) return `Oggi · ${time}`;
  if (isYesterday) return `Ieri · ${time}`;

  return `${d.toLocaleDateString("it-IT", {
    day: "numeric",
    month: "short",
  })} · ${time}`;
}
