"use client";

import { useAppSelector } from "@/store/hooks";
import { selectCartItemCount } from "@/store/cartSlice";

export function CartStatus() {
  const count = useAppSelector(selectCartItemCount);
  const label = count === 1 ? "1 item" : `${count} items`;

  return (
    <p
      aria-live="polite"
      style={{
        margin: 0,
        padding: "8px 24px",
        borderBottom: "1px solid #ddd",
        fontFamily: "sans-serif",
        fontSize: 14,
      }}
    >
      Cart: {label}
    </p>
  );
}
