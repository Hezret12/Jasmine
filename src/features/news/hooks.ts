"use client";

import { useAsyncData } from "@/hooks/use-async-data";
import { useInfiniteList } from "@/hooks/use-infinite-list";
import type { ListQuery } from "@/lib/types";
import { newsApi } from "@/features/news/api";
import type { NewsFilters } from "@/features/news/types";

export function useNewsList(query: ListQuery<NewsFilters>) {
  return useInfiniteList("news", query, newsApi.list);
}

export function useNewsArticle(slug: string) {
  return useAsyncData(`news-article:${slug}`, () => newsApi.get(slug));
}
