/**
 * Reading news from the database: the shape the admin and the site share
 * (`NewsArticle`), and the cached queries of the public news pages.
 */
import "server-only";

import { and, asc, desc, eq, inArray, type SQL } from "drizzle-orm";
import { unstable_cache } from "next/cache";

import { withTurkmenFallback } from "@/lib/localized";

import { db } from "@/server/db";
import { news, newsImage } from "@/server/db/schema";
import { mediaByIds, mediaUrl } from "@/server/media";
import type { NewsArticle } from "@/features/news/types";

/** Cache tag of everything the site shows from the news. */
export const NEWS_TAG = "news";

interface LoadOptions {
  where?: SQL;
  orderBy?: SQL[];
  offset?: number;
  limit?: number;
}

/** Articles with their photos in order (cover first). */
export async function loadArticles({ where, orderBy = [desc(news.publishedAt), desc(news.createdAt)], offset = 0, limit }: LoadOptions = {}) {
  let query = db.select().from(news).where(where).orderBy(...orderBy, asc(news.id)).offset(offset).$dynamic();
  if (limit !== undefined) query = query.limit(limit);
  const rows = await query;
  if (rows.length === 0) return [];

  const links = await db
    .select()
    .from(newsImage)
    .where(inArray(newsImage.newsId, rows.map((row) => row.id)))
    .orderBy(asc(newsImage.position));
  const files = await mediaByIds(links.map((link) => link.mediaId));

  return rows.map(
    (row): NewsArticle => ({
      slug: row.slug,
      status: row.status,
      publishedAt: row.publishedAt,
      images: links
        .filter((link) => link.newsId === row.id)
        .map((link) => files.get(link.mediaId))
        .filter((file) => file !== undefined)
        .map(mediaUrl),
      title: row.title,
      excerpt: row.excerpt,
      body: row.body,
    }),
  );
}

/** Published articles, newest first. Cached until news change in the admin. */
export const getNewsArticles = unstable_cache(async () => withTurkmenFallback(await loadArticles({ where: eq(news.status, "published") })), ["news:published:v2"], {
  tags: [NEWS_TAG],
});

export const getNewsArticle = unstable_cache(
  async (slug: string): Promise<NewsArticle | undefined> =>
    withTurkmenFallback((await loadArticles({ where: and(eq(news.slug, slug), eq(news.status, "published")), limit: 1 }))[0]),
  ["news:article:v2"],
  { tags: [NEWS_TAG] },
);
