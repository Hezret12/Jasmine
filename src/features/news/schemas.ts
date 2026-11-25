import { z } from "zod";

import { optionalTranslation } from "@/lib/optional-translation";

import { fmt } from "@/i18n/admin/core";
import type { AdminDictionary } from "@/i18n/admin/dictionaries";
import { PUBLISH_STATUSES } from "@/lib/publish-status";
import { NEWS_MAX_IMAGES } from "@/features/news/constants";

/** Admin news form, with messages in the admin's language. Turkmen is required; Russian and English are optional (the site falls back to Turkmen). */
export function createNewsFormSchema(m: AdminDictionary["news"]["validation"]) {
  const title = z.string().trim().min(3, m.title).max(120, m.titleLong);
  const excerpt = z.string().trim().min(10, m.excerpt).max(200, m.excerptLong);
  const body = z.string().trim().min(20, m.body).max(5000, m.bodyLong);

  return z.object({
    titleRu: optionalTranslation(title),
    titleTk: title,
    excerptRu: optionalTranslation(excerpt),
    excerptTk: excerpt,
    bodyRu: optionalTranslation(body),
    bodyTk: body,
    titleEn: optionalTranslation(title),
    excerptEn: optionalTranslation(excerpt),
    bodyEn: optionalTranslation(body),
    images: z
      .array(z.string().min(1))
      .min(1, m.imagesMin)
      .max(NEWS_MAX_IMAGES, fmt(m.imagesMax, { max: NEWS_MAX_IMAGES })),
    publishedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, m.date),
    status: z.enum(PUBLISH_STATUSES, { error: m.status }),
  });
}

export type NewsFormValues = z.infer<ReturnType<typeof createNewsFormSchema>>;
