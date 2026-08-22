"use client";

import { useState } from "react";
import { OrderCard } from "./OrderCard";
import { useContentModel } from "./hooks/useContentModel";
import { useOrders } from "./hooks/useOrders";
import type { NormalizedOrder } from "@/types/orders";

const FALLBACK_LABELS = {
  recentOrdersTitle: "Recent Orders",
  emptyStateMessage: "You haven't placed an order yet.",
  errorStateMessage: "We couldn't load your orders. Please try again.",
};

type OrdersPaginationProps = {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
};

function OrdersPagination({
  page,
  totalPages,
  onPageChange,
}: OrdersPaginationProps) {
  const showNav = totalPages > 1 || page > 1;
  if (!showNav) return null;

  return (
    <nav
      aria-label="Orders pagination"
      style={{ display: "flex", gap: 12, alignItems: "center", marginTop: 12 }}
    >
      <button
        type="button"
        disabled={page <= 1}
        onClick={() => onPageChange(Math.max(1, page - 1))}
      >
        Previous
      </button>
      <span>
        Page {page} of {Math.max(totalPages, page)}
      </span>
      <button
        type="button"
        disabled={page >= totalPages}
        onClick={() => onPageChange(page + 1)}
      >
        Next
      </button>
    </nav>
  );
}

export function OrdersSection() {
  const [page, setPage] = useState(1);
  const contentModel = useContentModel();
  const { data, isPending, isFetching, isError, refetch } = useOrders(page);

  const labels = contentModel.data?.labels ?? FALLBACK_LABELS;
  const hasData = Boolean(data);
  const showInitialLoading = isPending && !hasData;
  const showInitialError = isError && !hasData;
  const showRecoverableError = isError && hasData;
  const showBackgroundFetch = isFetching && hasData;

  const totalPages = data?.totalPages ?? Math.max(page, 1);

  if (showInitialLoading) {
    return (
      <section aria-labelledby="recent-orders-heading">
        <h2 id="recent-orders-heading">{labels.recentOrdersTitle}</h2>
        <div aria-busy="true" aria-live="polite" role="status">
          Loading orders…
        </div>
      </section>
    );
  }

  if (showInitialError) {
    return (
      <section aria-labelledby="recent-orders-heading">
        <h2 id="recent-orders-heading">{labels.recentOrdersTitle}</h2>
        <div role="status">
          <p>{labels.errorStateMessage}</p>
          <button type="button" onClick={() => void refetch()}>
            Retry
          </button>
        </div>
        <OrdersPagination
          page={page}
          totalPages={totalPages}
          onPageChange={setPage}
        />
      </section>
    );
  }

  const orders = data?.orders ?? [];
  const isEmpty = orders.length === 0 && !isError;

  return (
    <section aria-labelledby="recent-orders-heading">
      <h2 id="recent-orders-heading">{labels.recentOrdersTitle}</h2>

      {showBackgroundFetch ? (
        <p aria-live="polite" role="status" style={{ marginTop: 0 }}>
          Updating orders…
        </p>
      ) : null}

      {showRecoverableError ? (
        <div role="status" style={{ marginBottom: 12 }}>
          <p>{labels.errorStateMessage}</p>
          <button type="button" onClick={() => void refetch()}>
            Retry
          </button>
        </div>
      ) : null}

      {isEmpty ? (
        <p role="status">{labels.emptyStateMessage}</p>
      ) : (
        <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
          {orders.map((order: NormalizedOrder) => (
            <li key={order.id}>
              <OrderCard order={order} />
            </li>
          ))}
        </ul>
      )}

      <OrdersPagination
        page={page}
        totalPages={totalPages}
        onPageChange={setPage}
      />
    </section>
  );
}
