/**
 * Ordini mock — servono a mostrare la UI mentre non ci sono ordini reali in DB.
 *
 * Come funzionano:
 * - Se Supabase è configurato E l'utente ha ordini reali → mostriamo quelli
 * - Altrimenti → fallback ai mock (2 ordini di esempio)
 *
 * In produzione (quando ci saranno ordini veri) i mock spariscono in silenzio.
 */

import type { Order, OrderStatus } from "./orders";

const now = new Date();
function daysAgo(n: number): string {
  const d = new Date(now);
  d.setDate(d.getDate() - n);
  return d.toISOString();
}

export const MOCK_ORDERS: Order[] = [
  {
    id: "mock-1",
    orderNumber: "LF-2026-000042",
    status: "delivered",
    currency: "EUR",
    subtotal: 68.9,
    shippingCost: 0,
    taxAmount: 0, // già incluso nel prezzo per il B2C IVA inclusa
    discountAmount: 0,
    totalAmount: 68.9,
    pointsUsed: 0,
    pointsEarned: 69,
    items: [
      {
        productSlug: "samudra-shampoo-doccia",
        quantity: 1,
        unitPrice: 34.9,
        productName: "Shampoo Doccia Rinfrescante Lenitivo",
        productBrand: "Samudra Wellness",
      },
      {
        productSlug: "tahe-protection-cream",
        quantity: 1,
        unitPrice: 34.0,
        productName: "Protection Cream",
        productBrand: "Tahe",
      },
    ],
    shipments: [
      {
        id: "ship-1",
        carrier: "BRT",
        trackingNumber: "1234567890",
        trackingUrl: "https://vas.brt.it/vas/sped_det_show.hsm?RicercaBRT=1234567890",
        status: "delivered",
        estimatedDelivery: daysAgo(4),
        actualDelivery: daysAgo(5),
        events: [
          {
            status: "picked_up",
            description: "Preso in carico dal corriere",
            location: "Cerignola (FG)",
            eventAt: daysAgo(8),
          },
          {
            status: "in_transit",
            description: "In viaggio verso il centro di smistamento",
            location: "Bologna",
            eventAt: daysAgo(7),
          },
          {
            status: "out_for_delivery",
            description: "In consegna oggi",
            location: "Roma",
            eventAt: daysAgo(5),
          },
          {
            status: "delivered",
            description: "Consegnato al destinatario",
            location: "Roma",
            eventAt: daysAgo(5),
          },
        ],
      },
    ],
    shippingAddress: {
      recipientName: "Elena Rossi",
      street: "Via del Corso",
      streetNumber: "128",
      postalCode: "00186",
      city: "Roma",
      province: "RM",
      country: "IT",
    },
    createdAt: daysAgo(10),
    paidAt: daysAgo(10),
    shippedAt: daysAgo(8),
    deliveredAt: daysAgo(5),
  },
  {
    id: "mock-2",
    orderNumber: "LF-2026-000067",
    status: "in_transit",
    currency: "EUR",
    subtotal: 46.5,
    shippingCost: 5.9,
    taxAmount: 0,
    discountAmount: 1.5, // usati 150 punti (= 1.5€)
    totalAmount: 50.9,
    pointsUsed: 150,
    pointsEarned: 51,
    items: [
      {
        productSlug: "tahe-protection-dual",
        quantity: 1,
        unitPrice: 28.5,
        productName: "Protection Dual",
        productBrand: "Tahe",
      },
      {
        productSlug: "samudra-balsam-spray",
        quantity: 1,
        unitPrice: 18.0,
        productName: "Balsam Spray Senza Risciacquo",
        productBrand: "Samudra Wellness",
      },
    ],
    shipments: [
      {
        id: "ship-2",
        carrier: "GLS",
        trackingNumber: "ABC98765432",
        trackingUrl: "https://gls-italy.com/tracking?tracking_number=ABC98765432",
        status: "in_transit",
        estimatedDelivery: daysAgo(-2), // +2 giorni futuri
        events: [
          {
            status: "picked_up",
            description: "Preso in carico dal corriere",
            location: "Cerignola (FG)",
            eventAt: daysAgo(2),
          },
          {
            status: "in_transit",
            description: "In viaggio verso il centro di smistamento",
            location: "Napoli",
            eventAt: daysAgo(1),
          },
        ],
      },
    ],
    shippingAddress: {
      recipientName: "Elena Rossi",
      street: "Via del Corso",
      streetNumber: "128",
      postalCode: "00186",
      city: "Roma",
      province: "RM",
      country: "IT",
    },
    createdAt: daysAgo(3),
    paidAt: daysAgo(3),
    shippedAt: daysAgo(2),
  },
];

/** Trova un ordine mock per id (chiamato dalla pagina dettaglio). */
export function findMockOrder(id: string): Order | null {
  return MOCK_ORDERS.find((o) => o.id === id) ?? null;
}

/**
 * Consideriamo utile mostrare i mock a un utente loggato SOLO se non ha ancora
 * ordini reali. Questo aiuta a far vedere il look "come sarebbe" al primo accesso.
 * In prod, quando avranno ordini veri, questa funzione ritorna false e i mock
 * spariscono automaticamente.
 */
export function shouldUseMockOrders(realOrdersCount: number): boolean {
  if (realOrdersCount > 0) return false;
  // Mostra i mock in dev/staging quando NEXT_PUBLIC_SHOW_MOCK_ORDERS=1 o
  // di default se non è settata (comodo per il preview cliente)
  if (typeof window === "undefined") return false;
  const flag = process.env.NEXT_PUBLIC_SHOW_MOCK_ORDERS;
  return flag !== "0"; // default on, spegnere con env
}
