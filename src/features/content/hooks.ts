"use client";

import { useAsyncData } from "@/hooks/use-async-data";
import { contentApi } from "@/features/content/api";

export function useSiteContent() {
  return useAsyncData("site-content", () => contentApi.get());
}
