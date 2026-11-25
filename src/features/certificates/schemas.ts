import { z } from "zod";

import { optionalTranslation } from "@/lib/optional-translation";

import type { AdminDictionary } from "@/i18n/admin/dictionaries";
import { PUBLISH_STATUSES } from "@/lib/publish-status";

const isoDate = /^\d{4}-\d{2}-\d{2}$/;

const file = z.object({
  url: z.string().min(1),
  name: z.string(),
  kind: z.enum(["image", "pdf"]),
  size: z.number(),
  previewUrl: z.string().optional(),
});

/** Admin certificate form, with messages in the admin's language. Turkmen name and description are required, Russian and English optional. */
export function createCertificateFormSchema(m: AdminDictionary["certificates"]["validation"]) {
  const name = z.string().trim().min(3, m.name).max(120, m.nameLong);
  const description = z.string().trim().min(10, m.description).max(300, m.descriptionLong);

  return z
    .object({
      code: z.string().trim().min(2, m.code).max(40, m.codeLong),
      number: z.string().trim().min(2, m.number).max(60, m.numberLong),
      issuer: z.string().trim().min(2, m.issuer).max(120, m.issuerLong),
      issuedAt: z.string().regex(isoDate, m.issuedAt),
      noExpiry: z.boolean(),
      expiresAt: z.string(),
      nameRu: optionalTranslation(name),
      nameTk: name,
      nameEn: optionalTranslation(name),
      descriptionRu: optionalTranslation(description),
      descriptionTk: description,
      descriptionEn: optionalTranslation(description),
      file: file.nullable().refine((value) => Boolean(value), m.file),
      status: z.enum(PUBLISH_STATUSES, { error: m.status }),
    })
    .superRefine((values, ctx) => {
      if (values.noExpiry) return;
      if (!isoDate.test(values.expiresAt)) {
        ctx.addIssue({ code: "custom", path: ["expiresAt"], message: m.expiresAt });
      } else if (values.expiresAt <= values.issuedAt) {
        ctx.addIssue({ code: "custom", path: ["expiresAt"], message: m.expiresAfter });
      }
    });
}

export type CertificateFormValues = z.infer<ReturnType<typeof createCertificateFormSchema>>;
