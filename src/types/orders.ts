// Intentionally loose types. Part of the exercise is deciding how to model
// the data you actually receive from /api/orders — not everything here is
// guaranteed to match what the API returns on every record.

export interface OrderItem {
  id: string;
  name: string;
  quantity: number;
  price: number;
}

/**
 * Known statuses. The API may occasionally return a status value that is
 * NOT in this list — that is not a bug in the mock, it's part of the task.
 */
export type KnownOrderStatus =
  | "PLACED"
  | "PREPARING"
  | "READY"
  | "COMPLETED"
  | "CANCELLED";

export interface Order {
  id: string;
  // NOTE: placedAt is not guaranteed to be in a single consistent format.
  placedAt: string;
  status: KnownOrderStatus | (string & {});
  // NOTE: items is not guaranteed to be present.
  items: OrderItem[] | null;
  total: number;
}

export interface OrdersPage {
  orders: Order[];
  page: number;
  pageSize: number;
  totalPages: number;
}
