import type { Localized } from "@/i18n/config";

export interface NewsArticle {
  slug: string;
  /** ISO date (YYYY-MM-DD). */
  publishedAt: string;
  image: string;
  title: Localized;
  excerpt: Localized;
  /** Article body, one entry per paragraph. */
  body: Localized<string[]>;
}
