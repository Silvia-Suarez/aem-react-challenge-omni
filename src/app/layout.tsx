import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Providers } from "./providers";
import { CartStatus } from "@/features/cart/CartStatus";

export const metadata: Metadata = {
  title: "AEM React Challenge",
  description: "Technical assessment scaffold",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Providers>
          <CartStatus />
          {children}
        </Providers>
      </body>
    </html>
  );
}
