"use client";

import { useAsyncData } from "@/hooks/use-async-data";
import type { ListParams } from "@/lib/types";
import { newsApi } from "@/features/news/api";
import type { NewsFilters } from "@/features/news/types";

export function useNewsList(params: ListParams<NewsFilters>) {
  return useAsyncData(`news:${JSON.stringify(params)}`, () => newsApi.list(params));
}

export function useNewsArticle(slug: string) {
  return useAsyncData(`news-article:${slug}`, () => newsApi.get(slug));
}
