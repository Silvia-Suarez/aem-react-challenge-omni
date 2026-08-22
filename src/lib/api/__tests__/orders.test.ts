/**
 * @jest-environment node
 */

import {
  normalizeOrder,
  normalizeOrdersPage,
  parsePlacedAt,
} from "@/lib/api/orders";

describe("parsePlacedAt", () => {
  it("parses ISO and MM/DD/YYYY dates", () => {
    const iso = parsePlacedAt("2026-07-28T18:42:00.000Z");
    expect(iso.placedAtMs).toBe(Date.parse("2026-07-28T18:42:00.000Z"));
    expect(iso.placedAtLabel).toBe("2026-07-28T18:42:00.000Z");

    const mdy = parsePlacedAt("07/25/2026");
    expect(mdy.placedAtMs).toBe(Date.UTC(2026, 6, 25));
    expect(mdy.placedAtLabel).toBe("07/25/2026");
  });
});

describe("normalizeOrdersPage", () => {
  it("normalizes a happy-path envelope and sorts most-recent-first", () => {
    const result = normalizeOrdersPage(
      {
        orders: [
          {
            id: "ord_older",
            placedAt: "2026-06-01T11:00:00.000Z",
            status: "COMPLETED",
            items: [{ id: "itm_1", name: "Cookie", quantity: 1, price: 1 }],
            total: 1,
          },
          {
            id: "ord_newer",
            placedAt: "07/25/2026",
            status: "COMPLETED",
            items: [{ id: "itm_2", name: "Drink", quantity: 1, price: 2 }],
            total: 2,
          },
        ],
        page: 1,
        pageSize: 3,
        totalPages: 3,
      },
      1,
    );

    expect(result.page).toBe(1);
    expect(result.pageSize).toBe(3);
    expect(result.totalPages).toBe(3);
    expect(result.orders.map((o) => o.id)).toEqual(["ord_newer", "ord_older"]);
  });

  it("maps items: null to [] and canReorder: false", () => {
    const result = normalizeOrdersPage(
      {
        orders: [
          {
            id: "ord_1005",
            placedAt: "2026-07-20T12:15:00.000Z",
            status: "CANCELLED",
            items: null,
            total: 0,
          },
        ],
        page: 1,
        pageSize: 3,
        totalPages: 1,
      },
      1,
    );

    expect(result.orders).toHaveLength(1);
    expect(result.orders[0]?.items).toEqual([]);
    expect(result.orders[0]?.canReorder).toBe(false);
  });

  it("preserves unknown status as a string and parses mixed dates", () => {
    const order = normalizeOrder({
      id: "ord_1006",
      placedAt: "07/25/2026",
      status: "UNKNOWN_STATUS_7",
      items: [{ id: "itm_3", name: "Veggie", quantity: 1, price: 9.25 }],
      total: 9.25,
    });

    expect(order?.status).toBe("UNKNOWN_STATUS_7");
    expect(order?.placedAtMs).toBe(Date.UTC(2026, 6, 25));
  });

  it("drops invalid item entries while preserving valid items", () => {
    const order = normalizeOrder({
      id: "ord_mix",
      placedAt: "2026-07-28T18:42:00.000Z",
      status: "COMPLETED",
      items: [
        { id: "itm_ok", name: "Turkey", quantity: 1, price: 6.5 },
        { id: "", name: "Bad id" },
        { name: "Missing id", quantity: 1, price: 1 },
        null,
        { id: "itm_noname", name: "   ", quantity: 1, price: 1 },
        { id: "itm_ok2", name: "Drink", quantity: 2, price: 2 },
      ],
      total: 10.5,
    });

    expect(order?.items).toEqual([
      { id: "itm_ok", name: "Turkey", quantity: 1, price: 6.5 },
      { id: "itm_ok2", name: "Drink", quantity: 2, price: 2 },
    ]);
    expect(order?.canReorder).toBe(true);
  });

  it("throws on unusable top-level payload and empties non-array orders", () => {
    expect(() => normalizeOrdersPage(null, 1)).toThrow("orders_page_invalid");
    expect(() => normalizeOrdersPage("nope", 1)).toThrow("orders_page_invalid");

    const emptyOrders = normalizeOrdersPage(
      {
        orders: "not-an-array",
        page: 2,
        pageSize: 3,
        totalPages: 3,
      },
      2,
    );
    expect(emptyOrders.orders).toEqual([]);
    expect(emptyOrders.page).toBe(2);
  });

  it("falls back pagination metadata and uses requested page for page", () => {
    const result = normalizeOrdersPage(
      {
        orders: [],
        page: "banana",
        pageSize: -3,
        totalPages: 0,
      },
      2,
    );

    expect(result.page).toBe(2);
    expect(result.pageSize).toBe(1);
    expect(result.totalPages).toBe(1);
  });
});
