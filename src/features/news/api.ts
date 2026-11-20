/**
 * News API — MOCK implementation with the contract of the future REST client.
 *
 *  - Public site (server components): `getNewsArticles`, `getNewsArticle`
 *      → GET /news?status=published, GET /news/:slug
 *  - Admin (client components): `newsApi.list/get/create/update/remove`
 *      → GET /news, GET /news/:slug, POST /news, PATCH /news/:slug, DELETE /news/:slug
 *  - Admin photo upload: `newsApi.uploadImage` → POST /media (multipart) → { url }
 */
import { mockResponse, paginate, simulateLatency } from "@/lib/mock";
import type { ListParams, Paginated } from "@/lib/types";
import { mockNews } from "@/features/news/mockData";
import type { NewsFormValues } from "@/features/news/schemas";
import type { NewsArticle, NewsFilters } from "@/features/news/types";
import { toParagraphs } from "@/features/news/utils";

const byNewest = (a: NewsArticle, b: NewsArticle) => b.publishedAt.localeCompare(a.publishedAt);

/* ----------------------------------------------------------------------------
   Public site
   ---------------------------------------------------------------------------- */

export async function getNewsArticles(): Promise<NewsArticle[]> {
  return mockNews.filter((article) => article.status === "published").sort(byNewest);
}

export async function getNewsArticle(slug: string): Promise<NewsArticle | undefined> {
  return mockNews.find((article) => article.slug === slug && article.status === "published");
}

/* ----------------------------------------------------------------------------
   Admin
   ---------------------------------------------------------------------------- */

// In-memory copy so changes are visible while navigating the admin. Resets on reload.
let articles: NewsArticle[] = [...mockNews];

export class NewsNotFoundError extends Error {}
export class NewsSlugTakenError extends Error {}

function toArticle(values: NewsFormValues): NewsArticle {
  return {
    slug: values.slug,
    status: values.status,
    publishedAt: values.publishedAt,
    images: values.images,
    title: { ru: values.titleRu, tk: values.titleTk, en: values.titleEn },
    excerpt: { ru: values.excerptRu, tk: values.excerptTk, en: values.excerptEn },
    body: { ru: toParagraphs(values.bodyRu), tk: toParagraphs(values.bodyTk), en: toParagraphs(values.bodyEn) },
  };
}

function assertSlugAvailable(slug: string, currentSlug?: string) {
  if (slug !== currentSlug && articles.some((article) => article.slug === slug)) {
    throw new NewsSlugTakenError(`An article with the URL "${slug}" already exists`);
  }
}

const SORTERS: Record<string, (article: NewsArticle) => string> = {
  title: (article) => article.title.ru.toLowerCase(),
  status: (article) => article.status,
  publishedAt: (article) => article.publishedAt,
};

export const newsApi = {
  async list(params: ListParams<NewsFilters>): Promise<Paginated<NewsArticle>> {
    const search = params.search?.trim().toLowerCase();
    const status = params.filters?.status ?? "all";

    let result = articles.filter((article) => status === "all" || article.status === status);
    if (search) {
      result = result.filter((article) =>
        [article.title.ru, article.title.tk, article.title.en, article.slug].some((value) => value.toLowerCase().includes(search)),
      );
    }

    const sortBy = SORTERS[params.sort?.id ?? "publishedAt"] ?? SORTERS.publishedAt;
    const factor = params.sort?.direction === "asc" ? 1 : -1;
    result = [...result].sort((a, b) => sortBy(a).localeCompare(sortBy(b)) * factor);

    return mockResponse(paginate(result, params.page, params.pageSize));
  },

  async get(slug: string): Promise<NewsArticle> {
    const article = articles.find((item) => item.slug === slug);
    await simulateLatency();
    if (!article) throw new NewsNotFoundError(`Article ${slug} was not found`);
    return structuredClone(article);
  },

  async create(values: NewsFormValues): Promise<NewsArticle> {
    assertSlugAvailable(values.slug);
    const article = toArticle(values);
    articles = [article, ...articles];
    return mockResponse(article, 900);
  },

  async update(slug: string, values: NewsFormValues): Promise<NewsArticle> {
    if (!articles.some((item) => item.slug === slug)) throw new NewsNotFoundError(`Article ${slug} was not found`);
    assertSlugAvailable(values.slug, slug);
    const updated = toArticle(values);
    articles = articles.map((item) => (item.slug === slug ? updated : item));
    return mockResponse(updated, 900);
  },

  /**
   * Stores one photo and returns its URL. Mock: a `blob:` URL that lives until the page
   * reloads, like the rest of the in-memory admin data.
   */
  async uploadImage(file: File): Promise<string> {
    return mockResponse(URL.createObjectURL(file), 600);
  },

  async remove(slug: string): Promise<void> {
    await simulateLatency();
    articles = articles.filter((item) => item.slug !== slug);
  },
};
