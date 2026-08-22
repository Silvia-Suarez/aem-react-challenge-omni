import { PromoBanner } from "@/features/account/PromoBanner";
import { OrdersSection } from "@/features/account/OrdersSection";

export default function AccountPage() {
  return (
    <main style={{ padding: 24, fontFamily: "sans-serif" }}>
      <h1>Account</h1>
      <PromoBanner />
      <OrdersSection />
    </main>
  );
}
