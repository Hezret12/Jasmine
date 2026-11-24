"use server";

/**
 * News in the admin, straight from the database. Every action checks the session
 * itself, validates its input again on the server and refreshes the public news
 * pages after a change. Renaming an article's URL leaves a 301 behind.
 */
import { and, asc, desc, eq, or, sql, type SQL } from "drizzle-orm";
import { updateTag } from "next/cache";

import type { ActionResult } from "@/lib/action-result";
import type { ListPage, ListParams } from "@/lib/types";
import { getAdminI18n } from "@/i18n/admin/server";
import { ActionError, audit, countRows, isUniqueViolation, likePattern, pageOf, sliceOf, staffAction } from "@/server/action";
import { db } from "@/server/db";
import { news, newsImage } from "@/server/db/schema";
import { freeSlug, slugBase, withFreeSlug } from "@/server/slugs";
import { deleteUnusedMedia, resolveMediaUrl, UnknownMediaError } from "@/server/media";
import { loadArticles, NEWS_TAG } from "@/features/news/data";
import { createNewsFormSchema, type NewsFormValues } from "@/features/news/schemas";
import type { NewsArticle, NewsFilters } from "@/features/news/types";
import { toParagraphs } from "@/features/news/utils";

const texts = async () => (await getAdminI18n()).t;

const SORT_COLUMNS = { title: sql`${news.title}->>'ru'`, status: news.status, publishedAt: news.publishedAt } as const;

function filtersOf(params: ListParams<NewsFilters>): SQL | undefined {
  const conditions: SQL[] = [];
  const status = params.filters?.status ?? "all";
  if (status !== "all") conditions.push(eq(news.status, status));
  const search = params.search?.trim();
  if (search) {
    const pattern = likePattern(search);
    conditions.push(
      or(
        sql`${news.slug} ILIKE ${pattern}`,
        sql`${news.title}->>'ru' ILIKE ${pattern}`,
        sql`${news.title}->>'tk' ILIKE ${pattern}`,
        sql`${news.title}->>'en' ILIKE ${pattern}`,
      )!,
    );
  }
  return conditions.length ? and(...conditions) : undefined;
}

export async function listNews(params: ListParams<NewsFilters>): Promise<ActionResult<ListPage<NewsArticle>>> {
  return staffAction("news.list", async () => {
    const { offset, limit } = sliceOf(params);
    const where = filtersOf(params);
    const column = SORT_COLUMNS[(params.sort?.id ?? "publishedAt") as keyof typeof SORT_COLUMNS] ?? news.publishedAt;
    const direction = params.sort ? params.sort.direction : "desc";
    const orderBy = [direction === "asc" ? asc(column) : desc(column), desc(news.createdAt)];
    const [total, items] = await Promise.all([countRows(news, where), loadArticles({ where, orderBy, offset, limit })]);
    return pageOf(items, total, offset);
  });
}

export async function getNews(slug: string): Promise<ActionResult<NewsArticle>> {
  return staffAction("news.get", async () => {
    const [article] = await loadArticles({ where: eq(news.slug, slug), limit: 1 });
    if (!article) throw new ActionError((await texts()).news.views.notFoundText, "not_found");
    return article;
  });
}

async function parse(input: NewsFormValues) {
  const t = await texts();
  const parsed = createNewsFormSchema(t.news.validation).safeParse(input);
  if (!parsed.success) throw new ActionError(parsed.error.issues[0]?.message ?? t.shell.errors.invalid, "invalid");
  return { values: parsed.data, t };
}

function columnsOf(values: NewsFormValues) {
  return {
    status: values.status,
    publishedAt: values.publishedAt,
    title: { ru: values.titleRu, tk: values.titleTk, en: values.titleEn },
    excerpt: { ru: values.excerptRu, tk: values.excerptTk, en: values.excerptEn },
    body: { ru: toParagraphs(values.bodyRu), tk: toParagraphs(values.bodyTk), en: toParagraphs(values.bodyEn) },
  };
}

async function saveError(error: unknown): Promise<never> {
  const t = await texts();
  if (error instanceof UnknownMediaError) throw new ActionError(t.news.validation.imagesMin, "invalid");
  throw error;
}

type Transaction = Parameters<Parameters<typeof db.transaction>[0]>[0];

/** Replaces the article's photos with `urls`, in order. Returns the media ids it no longer uses. */
async function setImages(tx: Transaction, newsId: string, urls: string[], userId: string) {
  const previous = await tx.select({ mediaId: newsImage.mediaId }).from(newsImage).where(eq(newsImage.newsId, newsId));
  const ids: string[] = [];
  for (const url of urls) {
    const id = await resolveMediaUrl(tx, url, userId);
    if (!ids.includes(id)) ids.push(id);
  }
  await tx.delete(newsImage).where(eq(newsImage.newsId, newsId));
  await tx.insert(newsImage).values(ids.map((mediaId, position) => ({ newsId, mediaId, position })));
  return previous.map((row) => row.mediaId).filter((id) => !ids.includes(id));
}

export async function createNews(input: NewsFormValues): Promise<ActionResult<NewsArticle>> {
  return staffAction("news.create", async (user) => {
    const { values } = await parse(input);
    // The address comes from the title (Turkmen first) and never changes afterwards.
    const base = slugBase([values.titleTk, values.titleEn, values.titleRu], "news");
    const created = await withFreeSlug(
      () =>
        db.transaction(async (tx) => {
          const slug = await freeSlug(tx, news, news.slug, "news", base);
          const [row] = await tx.insert(news).values({ ...columnsOf(values), slug }).returning({ id: news.id, slug: news.slug });
          await setImages(tx, row.id, values.images, user.id);
          return row;
        }),
      isUniqueViolation,
    ).catch(saveError);
    const id = created.id;

    await audit(user, "news.create", "news", id, { slug: created.slug });
    updateTag(NEWS_TAG);
    const [article] = await loadArticles({ where: eq(news.id, id), limit: 1 });
    return article;
  });
}

export async function updateNews(slug: string, input: NewsFormValues): Promise<ActionResult<NewsArticle>> {
  return staffAction("news.update", async (user) => {
    const { values, t } = await parse(input);
    const [current] = await db.select({ id: news.id }).from(news).where(eq(news.slug, slug));
    if (!current) throw new ActionError(t.news.views.notFoundText, "not_found");

    const unused = await db
      .transaction(async (tx) => {
        await tx.update(news).set(columnsOf(values)).where(eq(news.id, current.id));
        return setImages(tx, current.id, values.images, user.id);
      })
      .catch(saveError);

    await deleteUnusedMedia(unused);
    await audit(user, "news.update", "news", current.id, { slug });
    updateTag(NEWS_TAG);
    const [article] = await loadArticles({ where: eq(news.id, current.id), limit: 1 });
    return article;
  });
}

export async function removeNews(slug: string): Promise<ActionResult<null>> {
  return staffAction("news.remove", async (user) => {
    const t = await texts();
    const [current] = await db.select({ id: news.id }).from(news).where(eq(news.slug, slug));
    if (!current) throw new ActionError(t.news.views.notFoundText, "not_found");
    const images = await db.select({ mediaId: newsImage.mediaId }).from(newsImage).where(eq(newsImage.newsId, current.id));
    await db.delete(news).where(eq(news.id, current.id));
    await deleteUnusedMedia(images.map((row) => row.mediaId));
    await audit(user, "news.delete", "news", current.id, { slug });
    updateTag(NEWS_TAG);
    return null;
  });
}
