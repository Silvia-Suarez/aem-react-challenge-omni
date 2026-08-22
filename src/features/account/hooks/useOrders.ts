"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { fetchOrders } from "@/lib/api/orders";

export function ordersQueryKey(page: number) {
  return ["orders", page] as const;
}

export function useOrders(page: number) {
  return useQuery({
    queryKey: ordersQueryKey(page),
    queryFn: () => fetchOrders(page),
    placeholderData: keepPreviousData,
  });
}
