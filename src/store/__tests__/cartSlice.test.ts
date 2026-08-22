/**
 * @jest-environment node
 */

import { addFromOrder, cartReducer, clearCart, type CartState } from "../cartSlice";
import type { CartItem } from "@/types/cart";

function reduce(
  state: CartState | undefined,
  action: ReturnType<typeof addFromOrder> | ReturnType<typeof clearCart>,
): CartState {
  return cartReducer(state, action);
}

describe("cartSlice", () => {
  const turkey: CartItem = {
    id: "itm_1",
    name: "Turkey Breast 6-inch",
    quantity: 1,
    price: 6.5,
  };

  const drink: CartItem = {
    id: "itm_2",
    name: "Fountain Drink",
    quantity: 2,
    price: 2,
  };

  it("adds items to an empty cart", () => {
    const state = reduce(undefined, addFromOrder([turkey, drink]));
    expect(state.items).toEqual([turkey, drink]);
  });

  it("merges quantities when the same id is reordered", () => {
    const withTurkey = reduce(undefined, addFromOrder([turkey]));
    const merged = reduce(
      withTurkey,
      addFromOrder([{ ...turkey, quantity: 2 }]),
    );
    expect(merged.items).toEqual([
      { id: "itm_1", name: "Turkey Breast 6-inch", quantity: 3, price: 6.5 },
    ]);
  });

  it("is a no-op for empty input", () => {
    const withItems = reduce(undefined, addFromOrder([turkey]));
    const next = reduce(withItems, addFromOrder([]));
    expect(next.items).toEqual([turkey]);
  });

  it("skips invalid items without throwing", () => {
    const state = reduce(
      undefined,
      addFromOrder([
        turkey,
        { id: "", name: "Bad", quantity: 1, price: 1 } as CartItem,
        { id: "x", name: "Zero qty", quantity: 0, price: 1 } as CartItem,
        {
          id: "fractional",
          name: "Fractional",
          quantity: 1.5,
          price: 1,
        } as CartItem,
        { id: "negative", name: "Negative", quantity: 1, price: -5 } as CartItem,
        null as unknown as CartItem,
        drink,
      ]),
    );
    expect(state.items).toEqual([turkey, drink]);
  });

  it("refreshes name and price from the incoming item on merge", () => {
    const initial = reduce(
      undefined,
      addFromOrder([{ id: "itm_1", name: "Old Name", quantity: 1, price: 5 }]),
    );
    const refreshed = reduce(
      initial,
      addFromOrder([
        { id: "itm_1", name: "Turkey Breast 6-inch", quantity: 1, price: 6.5 },
      ]),
    );
    expect(refreshed.items).toEqual([
      { id: "itm_1", name: "Turkey Breast 6-inch", quantity: 2, price: 6.5 },
    ]);
  });

  it("clears all cart items", () => {
    const withItems = reduce(undefined, addFromOrder([turkey, drink]));
    const cleared = reduce(withItems, clearCart());
    expect(cleared.items).toEqual([]);
  });
});
