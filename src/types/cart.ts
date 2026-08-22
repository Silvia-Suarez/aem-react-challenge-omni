/**
 * Cart domain type — intentionally separate from NormalizedOrderItem
 * so orders and cart can evolve independently.
 */
export type CartItem = {
  id: string;
  name: string;
  quantity: number;
  price: number;
};
