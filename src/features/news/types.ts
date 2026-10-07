import type { Localized } from "@/i18n/config";
import type { PublishStatus } from "@/lib/publish-status";

export interface NewsArticle {
  /** URL segment and unique id: `/news/<slug>`. */
  slug: string;
  /** Drafts are only visible in the admin. */
  status: PublishStatus;
  /** ISO date (YYYY-MM-DD). */
  publishedAt: string;
  image: string;
  title: Localized;
  excerpt: Localized;
  /** Article body, one entry per paragraph. */
  body: Localized<string[]>;
}

export type NewsFilters = {
  status: PublishStatus | "all";
};
