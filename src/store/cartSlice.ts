import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { CartItem } from "@/types/cart";

export type CartState = {
  items: CartItem[];
};

const initialState: CartState = {
  items: [],
};

function isValidCartItem(item: unknown): item is CartItem {
  if (typeof item !== "object" || item === null) return false;
  const candidate = item as Partial<CartItem>;
  return (
    typeof candidate.id === "string" &&
    candidate.id.trim().length > 0 &&
    typeof candidate.name === "string" &&
    candidate.name.trim().length > 0 &&
    typeof candidate.quantity === "number" &&
    Number.isFinite(candidate.quantity) &&
    Number.isInteger(candidate.quantity) &&
    candidate.quantity > 0 &&
    typeof candidate.price === "number" &&
    Number.isFinite(candidate.price) &&
    candidate.price >= 0
  );
}

const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    /**
     * Additive merge into the existing cart. Does not replace the cart.
     * Same id → sum quantities; refresh name/price from incoming ("latest wins").
     */
    addFromOrder(state, action: PayloadAction<CartItem[]>) {
      const incoming = action.payload;
      if (!Array.isArray(incoming) || incoming.length === 0) {
        return;
      }

      for (const raw of incoming) {
        if (!isValidCartItem(raw)) continue;

        const existing = state.items.find((item) => item.id === raw.id);
        if (existing) {
          existing.quantity += raw.quantity;
          existing.name = raw.name;
          existing.price = raw.price;
        } else {
          state.items.push({
            id: raw.id,
            name: raw.name,
            quantity: raw.quantity,
            price: raw.price,
          });
        }
      }
    },
    clearCart(state) {
      state.items = [];
    },
  },
});

export const { addFromOrder, clearCart } = cartSlice.actions;
export const cartReducer = cartSlice.reducer;

export function selectCartItems(state: { cart: CartState }): CartItem[] {
  return state.cart.items;
}

export function selectCartItemCount(state: { cart: CartState }): number {
  return state.cart.items.reduce((sum, item) => sum + item.quantity, 0);
}
