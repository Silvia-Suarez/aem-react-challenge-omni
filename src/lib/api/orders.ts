import { authFetch } from "@/lib/auth";
import type {
  NormalizedOrder,
  NormalizedOrderItem,
  NormalizedOrdersPage,
  RawOrder,
  RawOrderItem,
} from "@/types/orders";

function asString(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** Finite number > 0 only; otherwise null (caller supplies fallback). */
function asPositiveNumber(value: unknown): number | null {
  if (typeof value !== "number" || !Number.isFinite(value) || value <= 0) {
    return null;
  }
  return value;
}

function asFiniteNumber(value: unknown, fallback: number): number {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    return fallback;
  }
  return value;
}

const MDY_RE = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/;

export function parsePlacedAt(value: unknown): {
  placedAtLabel: string;
  placedAtMs: number | null;
} {
  const raw = asString(value);
  if (!raw) {
    return { placedAtLabel: "Unknown date", placedAtMs: null };
  }

  const mdy = MDY_RE.exec(raw);
  if (mdy) {
    const month = Number(mdy[1]);
    const day = Number(mdy[2]);
    const year = Number(mdy[3]);
    const ms = Date.UTC(year, month - 1, day);
    if (!Number.isNaN(ms)) {
      return { placedAtLabel: raw, placedAtMs: ms };
    }
  }

  const isoMs = Date.parse(raw);
  if (!Number.isNaN(isoMs)) {
    return { placedAtLabel: raw, placedAtMs: isoMs };
  }

  return { placedAtLabel: raw, placedAtMs: null };
}

export function normalizeOrderItem(
  raw: unknown,
): NormalizedOrderItem | null {
  if (!isPlainObject(raw)) return null;
  const item = raw as RawOrderItem;
  const id = asString(item.id);
  const name = asString(item.name);
  if (!id || !name) return null;

  const quantity = asFiniteNumber(item.quantity, 1);
  const price = asFiniteNumber(item.price, 0);
  if (quantity <= 0) return null;

  return { id, name, quantity, price };
}

export function normalizeOrder(raw: unknown): NormalizedOrder | null {
  if (!isPlainObject(raw)) return null;
  const order = raw as RawOrder;
  const id = asString(order.id);
  if (!id) return null;

  const { placedAtLabel, placedAtMs } = parsePlacedAt(order.placedAt);
  const status = asString(order.status) ?? "UNKNOWN";

  const rawItems = order.items;
  const items: NormalizedOrderItem[] = Array.isArray(rawItems)
    ? rawItems
        .map(normalizeOrderItem)
        .filter((item): item is NormalizedOrderItem => item !== null)
    : [];

  return {
    id,
    placedAtLabel,
    placedAtMs,
    status,
    items,
    total: asFiniteNumber(order.total, 0),
    canReorder: items.length > 0,
  };
}

/**
 * Boundary: Raw orders page JSON → NormalizedOrdersPage.
 * @param requestedPage Used as fallback when envelope `page` is invalid.
 */
export function normalizeOrdersPage(
  raw: unknown,
  requestedPage: number,
): NormalizedOrdersPage {
  if (!isPlainObject(raw)) {
    throw new Error("orders_page_invalid");
  }

  const ordersRaw = raw.orders;
  const ordersList: unknown[] = Array.isArray(ordersRaw) ? ordersRaw : [];

  const pageFallback =
    typeof requestedPage === "number" &&
    Number.isFinite(requestedPage) &&
    requestedPage > 0
      ? requestedPage
      : 1;

  const page = asPositiveNumber(raw.page) ?? pageFallback;
  const pageSize = asPositiveNumber(raw.pageSize) ?? 1;
  const totalPages = asPositiveNumber(raw.totalPages) ?? 1;

  const orders = ordersList
    .map(normalizeOrder)
    .filter((order): order is NormalizedOrder => order !== null)
    .sort((a, b) => {
      if (a.placedAtMs === null && b.placedAtMs === null) return 0;
      if (a.placedAtMs === null) return 1;
      if (b.placedAtMs === null) return -1;
      return b.placedAtMs - a.placedAtMs;
    });

  return { orders, page, pageSize, totalPages };
}

export async function fetchOrders(
  page: number,
): Promise<NormalizedOrdersPage> {
  const res = await authFetch(`/api/orders?page=${page}`, {
    cache: "no-store",
  });
  if (!res.ok) {
    throw new Error(`orders_failed:${res.status}`);
  }
  const raw: unknown = await res.json();
  return normalizeOrdersPage(raw, page);
}
