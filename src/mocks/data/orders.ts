import type { Order } from "@/types/orders";

// Page size used by the /api/orders route handler.
export const PAGE_SIZE = 3;

// 7 orders across 3 pages. Page 1 (most recent) intentionally contains the
// messy records. Requesting page 3 intentionally triggers a 500 to simulate
// a flaky upstream / rate-limited service.
export const MOCK_ORDERS: Order[] = [
  {
    id: "ord_1007",
    placedAt: "2026-07-28T18:42:00.000Z", // ISO format
    status: "COMPLETED",
    items: [
      { id: "itm_1", name: "Turkey Breast 6-inch", quantity: 1, price: 6.5 },
      { id: "itm_2", name: "Fountain Drink", quantity: 1, price: 2.0 },
    ],
    total: 8.5,
  },
  {
    id: "ord_1006",
    placedAt: "07/25/2026", // inconsistent format — MM/DD/YYYY, no time
    status: "UNKNOWN_STATUS_7", // undocumented status value
    items: [
      { id: "itm_3", name: "Veggie Delite Footlong", quantity: 1, price: 9.25 },
    ],
    total: 9.25,
  },
  {
    id: "ord_1005",
    placedAt: "2026-07-20T12:15:00.000Z",
    status: "CANCELLED",
    items: null, // items missing entirely
    total: 0,
  },
  {
    id: "ord_1004",
    placedAt: "2026-07-14T09:05:00.000Z",
    status: "COMPLETED",
    items: [
      { id: "itm_4", name: "Chicken Bacon Ranch 6-inch", quantity: 2, price: 7.0 },
    ],
    total: 14.0,
  },
  {
    id: "ord_1003",
    placedAt: "07/02/2026",
    status: "COMPLETED",
    items: [{ id: "itm_5", name: "Cookie", quantity: 3, price: 1.0 }],
    total: 3.0,
  },
  {
    id: "ord_1002",
    placedAt: "2026-06-18T20:30:00.000Z",
    status: "COMPLETED",
    items: [{ id: "itm_6", name: "Steak & Cheese Footlong", quantity: 1, price: 9.75 }],
    total: 9.75,
  },
  {
    id: "ord_1001",
    placedAt: "2026-06-01T11:00:00.000Z",
    status: "COMPLETED",
    items: [{ id: "itm_7", name: "Meatball Marinara 6-inch", quantity: 1, price: 6.0 }],
    total: 6.0,
  },
];
