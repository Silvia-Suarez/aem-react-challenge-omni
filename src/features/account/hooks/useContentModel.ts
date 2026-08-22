"use client";

import { useQuery } from "@tanstack/react-query";
import { fetchContentModel } from "@/lib/api/content-model";

export const contentModelQueryKey = ["aem", "content-model"] as const;

export function useContentModel() {
  return useQuery({
    queryKey: contentModelQueryKey,
    queryFn: fetchContentModel,
  });
}
