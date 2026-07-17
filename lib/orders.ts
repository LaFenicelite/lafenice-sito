/**
 * Layer ordini + tracking — API agnostica dal backend.
 *
 * Oggi: legge da Supabase (schema in supabase/migrations/002).
 * Domani: se scegliamo Shopify Headless, sostituiamo l'implementazione delle
 * 3 funzioni async (`fetchUserOrders`, `fetchOrder`, `publicTrackOrder`)
 * chiamando l'Admin/Storefront/Customer API di Shopify. Il resto del sito
 * (UI, componenti, tipi) resta invariato.
 */

import { getSupabaseBrowser } from "@/lib/supabase/client";
import { PRODUCTS } from "@/lib/products";

// ═══════════════════════════════════════════════════════════════════════
// TYPES
// ═══════════════════════════════════════════════════════════════════════

export type OrderStatus =
  | "pending"
  | "paid"
  | "preparing"
  | "shipped"
  | "in_transit"
  | "out_for_delivery"
  | "delivered"
  | "cancelled"
  | "returned"
  | "refunded";

export type ShipmentStatus =
  | "pending"
  | "picked_up"
  | "in_transit"
  | "out_for_delivery"
  | "delivered"
  | "exception";

export interface OrderItem {
  productSlug: string;
  quantity: number;
  unitPrice: number;
  // Denormalizzato per non far crashare la UI se il prodotto viene rimosso dal catalogo
  productName?: string;
  productBrand?: string;
  productImage?: string;
}

export interface TrackingEvent {
  status: string;
  description: string;
  location?: string;
  eventAt: string; // ISO
}

export interface Shipment {
  id: string;
  carrier: string;
  trackingNumber: string;
  trackingUrl?: string;
  status: ShipmentStatus;
  estimatedDelivery?: string;
  actualDelivery?: string;
  events: TrackingEvent[];
}

export interface ShippingAddress {
  recipientName: string;
  street: string;
  streetNumber?: string;
  postalCode: string;
  city: string;
  province?: string;
  country: string;
  phone?: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  status: OrderStatus;
  currency: string;
  subtotal: number;
  shippingCost: number;
  taxAmount: number;
  discountAmount: number;
  totalAmount: number;
  pointsUsed: number;
  pointsEarned: number;
  items: OrderItem[];
  shipments: Shipment[];
  shippingAddress?: ShippingAddress;
  notes?: string;
  createdAt: string;
  paidAt?: string;
  shippedAt?: string;
  deliveredAt?: string;
}

// ═══════════════════════════════════════════════════════════════════════
// HELPERS
// ═══════════════════════════════════════════════════════════════════════

/**
 * Etichetta italiana leggibile per uno status ordine.
 * Da usare direttamente nella UI.
 */
export function orderStatusLabel(status: OrderStatus): string {
  const map: Record<OrderStatus, string> = {
    pending: "In attesa di pagamento",
    paid: "Pagato",
    preparing: "In preparazione",
    shipped: "Spedito",
    in_transit: "In viaggio",
    out_for_delivery: "In consegna",
    delivered: "Consegnato",
    cancelled: "Annullato",
    returned: "Reso rientrato",
    refunded: "Rimborsato",
  };
  return map[status] ?? status;
}

/** True se l'ordine è ancora "vivo" (non chiuso/cancellato). */
export function isOrderActive(status: OrderStatus): boolean {
  return !["cancelled", "returned", "refunded"].includes(status);
}

/** Percentuale di avanzamento per la timeline visuale (0-100). */
export function orderProgressPercent(status: OrderStatus): number {
  const map: Partial<Record<OrderStatus, number>> = {
    pending: 5,
    paid: 20,
    preparing: 40,
    shipped: 60,
    in_transit: 75,
    out_for_delivery: 90,
    delivered: 100,
  };
  return map[status] ?? 0;
}

/** Etichetta italiana leggibile per uno status shipment. */
export function shipmentStatusLabel(status: ShipmentStatus): string {
  const map: Record<ShipmentStatus, string> = {
    pending: "Attesa ritiro",
    picked_up: "Ritirato",
    in_transit: "In viaggio",
    out_for_delivery: "In consegna oggi",
    delivered: "Consegnato",
    exception: "Problema in transito",
  };
  return map[status] ?? status;
}

/** Arricchisce OrderItem con nome/brand/immagine se il prodotto esiste ancora. */
function hydrateItem(raw: {
  product_slug: string;
  quantity: number;
  unit_price: number;
}): OrderItem {
  const product = PRODUCTS.find((p) => p.slug === raw.product_slug);
  return {
    productSlug: raw.product_slug,
    quantity: raw.quantity,
    unitPrice: raw.unit_price,
    productName: product?.name,
    productBrand: product?.brand,
    productImage: product?.photos?.[0],
  };
}

// ═══════════════════════════════════════════════════════════════════════
// API — implementazione Supabase (sostituibile con Shopify domani)
// ═══════════════════════════════════════════════════════════════════════

/**
 * Ordini dell'utente loggato, dal più recente al più vecchio.
 * @returns array vuoto se non loggato o Supabase non configurato.
 */
export async function fetchUserOrders(): Promise<Order[]> {
  const supabase = getSupabaseBrowser();
  if (!supabase) return [];

  const { data: authData } = await supabase.auth.getUser();
  if (!authData.user) return [];

  const { data: rawOrders, error } = await supabase
    .from("orders")
    .select(
      `
      id, order_number, status, currency,
      subtotal, shipping_cost, tax_amount, discount_amount, total_amount,
      points_used, points_earned,
      shipping_address, notes,
      created_at, paid_at, shipped_at, delivered_at,
      order_items (product_slug, quantity, unit_price),
      shipments (id, carrier, tracking_number, tracking_url, status, estimated_delivery, actual_delivery)
      `,
    )
    .eq("user_id", authData.user.id)
    .order("created_at", { ascending: false });

  if (error || !rawOrders) return [];

  return rawOrders.map((o) => mapRawOrderToDomain(o));
}

/**
 * Ordine singolo con tracking events dettagliati.
 * Ritorna null se non trovato o se non appartiene all'utente loggato (RLS).
 */
export async function fetchOrder(orderId: string): Promise<Order | null> {
  const supabase = getSupabaseBrowser();
  if (!supabase) return null;

  const { data: rawOrder, error } = await supabase
    .from("orders")
    .select(
      `
      id, order_number, status, currency,
      subtotal, shipping_cost, tax_amount, discount_amount, total_amount,
      points_used, points_earned,
      shipping_address, notes,
      created_at, paid_at, shipped_at, delivered_at,
      order_items (product_slug, quantity, unit_price),
      shipments (id, carrier, tracking_number, tracking_url, status, estimated_delivery, actual_delivery,
                 tracking_events (status, description, location, event_at))
      `,
    )
    .eq("id", orderId)
    .maybeSingle();

  if (error || !rawOrder) return null;

  return mapRawOrderToDomain(rawOrder);
}

/**
 * Tracking pubblico via codice ordine + email (NON serve login).
 * Chiama la function SQL `public_track_order` con security definer.
 * @returns dati di tracking o null se non trovato.
 */
export async function publicTrackOrder(
  orderNumber: string,
  email: string,
): Promise<{
  orderNumber: string;
  status: OrderStatus;
  shippedAt?: string;
  deliveredAt?: string;
  carrier?: string;
  trackingNumber?: string;
  trackingUrl?: string;
  events: TrackingEvent[];
} | null> {
  const supabase = getSupabaseBrowser();
  if (!supabase) return null;

  const { data, error } = await supabase.rpc("public_track_order", {
    p_order_number: orderNumber,
    p_email: email,
  });

  if (error || !data || data.length === 0) return null;

  const row = data[0];
  const events = Array.isArray(row.events)
    ? (row.events as Array<{
        status: string;
        description: string;
        location: string | null;
        event_at: string;
      }>).map((e) => ({
        status: e.status,
        description: e.description,
        location: e.location ?? undefined,
        eventAt: e.event_at,
      }))
    : [];

  return {
    orderNumber: row.order_number,
    status: row.status as OrderStatus,
    shippedAt: row.shipped_at ?? undefined,
    deliveredAt: row.delivered_at ?? undefined,
    carrier: row.carrier ?? undefined,
    trackingNumber: row.tracking_number ?? undefined,
    trackingUrl: row.tracking_url ?? undefined,
    events,
  };
}

// ─── Mapper interno raw → domain ────────────────────────────────────────

function mapRawOrderToDomain(o: {
  id: string;
  order_number: string;
  status: string;
  currency: string;
  subtotal: number;
  shipping_cost: number;
  tax_amount: number;
  discount_amount: number;
  total_amount: number;
  points_used: number;
  points_earned: number;
  shipping_address: unknown;
  notes: string | null;
  created_at: string;
  paid_at: string | null;
  shipped_at: string | null;
  delivered_at: string | null;
  order_items: Array<{ product_slug: string; quantity: number; unit_price: number }>;
  shipments: Array<{
    id: string;
    carrier: string;
    tracking_number: string;
    tracking_url: string | null;
    status: string;
    estimated_delivery: string | null;
    actual_delivery: string | null;
    tracking_events?: Array<{
      status: string;
      description: string;
      location: string | null;
      event_at: string;
    }>;
  }>;
}): Order {
  return {
    id: o.id,
    orderNumber: o.order_number,
    status: o.status as OrderStatus,
    currency: o.currency,
    subtotal: o.subtotal,
    shippingCost: o.shipping_cost,
    taxAmount: o.tax_amount,
    discountAmount: o.discount_amount,
    totalAmount: o.total_amount,
    pointsUsed: o.points_used,
    pointsEarned: o.points_earned,
    items: o.order_items.map(hydrateItem),
    shipments: o.shipments.map((s) => ({
      id: s.id,
      carrier: s.carrier,
      trackingNumber: s.tracking_number,
      trackingUrl: s.tracking_url ?? undefined,
      status: s.status as ShipmentStatus,
      estimatedDelivery: s.estimated_delivery ?? undefined,
      actualDelivery: s.actual_delivery ?? undefined,
      events: (s.tracking_events ?? []).map((e) => ({
        status: e.status,
        description: e.description,
        location: e.location ?? undefined,
        eventAt: e.event_at,
      })),
    })),
    shippingAddress: (o.shipping_address as ShippingAddress) ?? undefined,
    notes: o.notes ?? undefined,
    createdAt: o.created_at,
    paidAt: o.paid_at ?? undefined,
    shippedAt: o.shipped_at ?? undefined,
    deliveredAt: o.delivered_at ?? undefined,
  };
}
