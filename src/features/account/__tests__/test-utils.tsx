import { render } from "@testing-library/react";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import { cartReducer } from "@/store/cartSlice";
import { CartStatus } from "@/features/cart/CartStatus";
import { OrdersSection } from "@/features/account/OrdersSection";

import type { CartItem } from "@/types/cart";

type RenderAccountOptions = {
  preloadedCart?: CartItem[];
};

export function renderAccount(options: RenderAccountOptions = {}) {
  const store = configureStore({
    reducer: {
      cart: cartReducer,
    },
    preloadedState: options.preloadedCart
      ? {
          cart: {
            items: options.preloadedCart,
          },
        }
      : undefined,
  });

  const view = render(
    <Provider store={store}>
      <CartStatus />
      <OrdersSection />
    </Provider>,
  );

  return { store, ...view };
}