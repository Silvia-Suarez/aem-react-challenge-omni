import type { UiLabels } from "@/types/content-model";
import type { CartItem } from "@/types/cart";
import type { NormalizedOrder, NormalizedOrdersPage } from "@/types/orders";

export const TEST_LABELS: UiLabels = {
  recentOrdersTitle: "Recent Orders",
  reorderButtonLabel: "Reorder",
  emptyStateMessage: "You haven't placed an order yet.",
  errorStateMessage: "We couldn't load your orders. Please try again.",
};

export const orderWithItems: NormalizedOrder = {
  id: "ord_reorder",
  placedAtLabel: "2026-07-28T18:42:00.000Z",
  placedAtMs: Date.parse("2026-07-28T18:42:00.000Z"),
  status: "COMPLETED",
  items: [
    { id: "itm_1", name: "Turkey Breast 6-inch", quantity: 2, price: 6.5 },
    { id: "itm_2", name: "Fountain Drink", quantity: 1, price: 2 },
  ],
  total: 15,
  canReorder: true,
};

export const emptyOrder: NormalizedOrder = {
  id: "ord_1005",
  placedAtLabel: "2026-07-20T12:15:00.000Z",
  placedAtMs: Date.parse("2026-07-20T12:15:00.000Z"),
  status: "CANCELLED",
  items: [],
  total: 0,
  canReorder: false,
};

export const mergeOrder: NormalizedOrder = {
  id: "ord_merge",
  placedAtLabel: "2026-07-14T09:05:00.000Z",
  placedAtMs: Date.parse("2026-07-14T09:05:00.000Z"),
  status: "COMPLETED",
  items: [
    { id: "itm_1", name: "Turkey Breast 6-inch", quantity: 2, price: 6.5 },
  ],
  total: 13,
  canReorder: true,
};

export const preexistingCartItem: CartItem = {
  id: "itm_1",
  name: "Old",
  quantity: 1,
  price: 5,
};

export const page1Payload: NormalizedOrdersPage = {
  orders: [
    {
      id: "ord_page1",
      placedAtLabel: "2026-07-28T18:42:00.000Z",
      placedAtMs: Date.parse("2026-07-28T18:42:00.000Z"),
      status: "COMPLETED",
      items: [{ id: "itm_p1", name: "Cookie", quantity: 1, price: 1 }],
      total: 1,
      canReorder: true,
    },
  ],
  page: 1,
  pageSize: 3,
  totalPages: 3,
};

export const page2Orders: NormalizedOrdersPage = {
  orders: [
    {
      id: "ord_1004",
      placedAtLabel: "2026-07-14T09:05:00.000Z",
      placedAtMs: Date.parse("2026-07-14T09:05:00.000Z"),
      status: "COMPLETED",
      items: [
        { id: "itm_4", name: "Chicken Bacon Ranch 6-inch", quantity: 2, price: 7 },
      ],
      total: 14,
      canReorder: true,
    },
    {
      id: "ord_1003",
      placedAtLabel: "07/02/2026",
      placedAtMs: Date.UTC(2026, 6, 2),
      status: "COMPLETED",
      items: [{ id: "itm_5", name: "Cookie", quantity: 3, price: 1 }],
      total: 3,
      canReorder: true,
    },
    {
      id: "ord_1002",
      placedAtLabel: "2026-06-18T20:30:00.000Z",
      placedAtMs: Date.parse("2026-06-18T20:30:00.000Z"),
      status: "COMPLETED",
      items: [
        { id: "itm_6", name: "Steak & Cheese Footlong", quantity: 1, price: 9.75 },
      ],
      total: 9.75,
      canReorder: true,
    },
  ],
  page: 2,
  pageSize: 3,
  totalPages: 3,
};

export const emptyPage: NormalizedOrdersPage = {
  orders: [],
  page: 1,
  pageSize: 3,
  totalPages: 1,
};

export function successOrdersResult(data: NormalizedOrdersPage) {
  return {
    data,
    isPending: false,
    isError: false,
    refetch: jest.fn(),
  };
}

export function pendingOrdersResult() {
  return {
    data: undefined,
    isPending: true,
    isError: false,
    refetch: jest.fn(),
  };
}

export function errorOrdersResult(refetch = jest.fn()) {
  return {
    data: undefined,
    isPending: false,
    isError: true,
    refetch,
  };
}
