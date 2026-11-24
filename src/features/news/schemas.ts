import { z } from "zod";

import { fmt } from "@/i18n/admin/core";
import type { AdminDictionary } from "@/i18n/admin/dictionaries";
import { PUBLISH_STATUSES } from "@/lib/publish-status";
import { NEWS_MAX_IMAGES } from "@/features/news/constants";

/** Admin news form, with messages in the admin's language. Every language is required because each article is published on `/ru`, `/tk` and `/en`. */
export function createNewsFormSchema(m: AdminDictionary["news"]["validation"]) {
  const title = z.string().trim().min(3, m.title).max(120, m.titleLong);
  const excerpt = z.string().trim().min(10, m.excerpt).max(200, m.excerptLong);
  const body = z.string().trim().min(20, m.body).max(5000, m.bodyLong);

  return z.object({
    titleRu: title,
    titleTk: title,
    excerptRu: excerpt,
    excerptTk: excerpt,
    bodyRu: body,
    bodyTk: body,
    titleEn: title,
    excerptEn: excerpt,
    bodyEn: body,
    images: z
      .array(z.string().min(1))
      .min(1, m.imagesMin)
      .max(NEWS_MAX_IMAGES, fmt(m.imagesMax, { max: NEWS_MAX_IMAGES })),
    publishedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, m.date),
    status: z.enum(PUBLISH_STATUSES, { error: m.status }),
  });
}

export type NewsFormValues = z.infer<ReturnType<typeof createNewsFormSchema>>;
