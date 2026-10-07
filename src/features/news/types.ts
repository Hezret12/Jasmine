import type { Localized } from "@/i18n/config";

export const NEWS_STATUSES = ["published", "draft"] as const;
export type NewsStatus = (typeof NEWS_STATUSES)[number];

export interface NewsArticle {
  /** URL segment and unique id: `/news/<slug>`. */
  slug: string;
  /** Drafts are only visible in the admin. */
  status: NewsStatus;
  /** ISO date (YYYY-MM-DD). */
  publishedAt: string;
  image: string;
  title: Localized;
  excerpt: Localized;
  /** Article body, one entry per paragraph. */
  body: Localized<string[]>;
}

export type NewsFilters = {
  status: NewsStatus | "all";
};
