/**
 * News API — MOCK implementation. Same contract as the future REST client
 * (GET /news, GET /news/:slug). Articles are returned newest first.
 */
import { mockNews } from "@/features/news/mockData";
import type { NewsArticle } from "@/features/news/types";

export async function getNewsArticles(): Promise<NewsArticle[]> {
  return [...mockNews].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
}

export async function getNewsArticle(slug: string): Promise<NewsArticle | undefined> {
  return mockNews.find((article) => article.slug === slug);
}
