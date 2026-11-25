import { z } from "zod";

import { optionalTranslation } from "@/lib/optional-translation";

import type { AdminDictionary } from "@/i18n/admin/dictionaries";

/** Admin category form; the Turkmen name is required, Russian and English are optional. */
export function createCategoryFormSchema(m: AdminDictionary["categories"]["validation"]) {
  const name = z.string().trim().min(2, m.name).max(40, m.nameLong);
  return z.object({
    nameTk: name,
    nameRu: optionalTranslation(name),
    nameEn: optionalTranslation(name),
    slug: z
      .string()
      .trim()
      .min(2, m.slugShort)
      .max(40, m.slugLong)
      .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, m.slugFormat),
    sortOrder: z.string().trim().regex(/^\d{1,3}$/, m.order),
  });
}

export type CategoryFormValues = z.infer<ReturnType<typeof createCategoryFormSchema>>;
