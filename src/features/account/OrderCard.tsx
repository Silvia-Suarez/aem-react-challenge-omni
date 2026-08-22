import type { NormalizedOrder } from "@/types/orders";

type OrderCardProps = {
  order: NormalizedOrder;
  reorderLabel: string;
  onReorder: () => void;
};

const STATUS_LABELS: Record<string, string> = {
  PLACED: "Placed",
  PREPARING: "Preparing",
  READY: "Ready",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
};

export function OrderCard({ order, reorderLabel, onReorder }: OrderCardProps) {
  const statusLabel = STATUS_LABELS[order.status] ?? "Unknown status";

  return (
    <article
      style={{
        marginBottom: 16,
        padding: 16,
        border: "1px solid #ccc",
        borderRadius: 4,
      }}
    >
      <header
        style={{
          display: "flex",
          justifyContent: "space-between",
          gap: 12,
          flexWrap: "wrap",
        }}
      >
        <h3 style={{ margin: 0 }}>Order {order.id}</h3>
        <p style={{ margin: 0 }}>
          <span>{order.placedAtLabel}</span>
          {" · "}
          <strong>{statusLabel}</strong>
        </p>
      </header>

      {order.items.length === 0 ? (
        <p style={{ marginTop: 12, marginBottom: 0 }}>No items on this order.</p>
      ) : (
        <ul style={{ marginTop: 12, marginBottom: 0, paddingLeft: 20 }}>
          {order.items.map((item) => (
            <li key={item.id}>
              {item.quantity}× {item.name} — ${item.price.toFixed(2)}
            </li>
          ))}
        </ul>
      )}

      <p style={{ marginTop: 12, marginBottom: order.canReorder ? 12 : 0, fontWeight: 600 }}>
        Total: ${order.total.toFixed(2)}
      </p>

      {order.canReorder ? (
        <button type="button" onClick={onReorder}>
          {reorderLabel}
        </button>
      ) : null}
    </article>
  );
}
