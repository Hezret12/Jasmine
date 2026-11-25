import { z } from "zod";

import { optionalTranslation } from "@/lib/optional-translation";

import type { AdminDictionary } from "@/i18n/admin/dictionaries";
import { PUBLISH_STATUSES } from "@/lib/publish-status";

/** Admin distributor form; the Turkmen address is required, Russian and English are optional. */
export function createDistributorFormSchema(m: AdminDictionary["distributors"]["validation"]) {
  const text = z.string().trim().min(2, m.text).max(160, m.textLong);
  return z.object({
    name: z.string().trim().min(2, m.name).max(80, m.nameLong),
    phone: z
      .string()
      .trim()
      .regex(/^\+?[\d\s()-]{6,30}$/, m.phone),
    regionTk: text,
    regionRu: optionalTranslation(text),
    regionEn: optionalTranslation(text),
    cityTk: text,
    cityRu: optionalTranslation(text),
    cityEn: optionalTranslation(text),
    addressTk: text,
    addressRu: optionalTranslation(text),
    addressEn: optionalTranslation(text),
    sortOrder: z.string().trim().regex(/^\d{1,3}$/, m.order),
    status: z.enum(PUBLISH_STATUSES, { error: m.status }),
  });
}

export type DistributorFormValues = z.infer<ReturnType<typeof createDistributorFormSchema>>;
