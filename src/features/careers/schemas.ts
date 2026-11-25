import { z } from "zod";

import { optionalTranslation } from "@/lib/optional-translation";

import type { Dictionary } from "@/i18n";
import type { AdminDictionary } from "@/i18n/admin/dictionaries";
import { PUBLISH_STATUSES } from "@/lib/publish-status";
import { CV_EXTENSIONS, CV_MAX_BYTES } from "@/features/careers/constants";
import { EMPLOYMENT_TYPES } from "@/features/careers/types";

/* ----------------------------------------------------------------------------
   Admin — vacancy form (messages in the admin's language)
   ---------------------------------------------------------------------------- */


/** Turkmen is required; Russian and English are optional (the site shows the Turkmen text where they are empty). */
export function createVacancyFormSchema(m: AdminDictionary["careers"]["validation"]) {
  const title = z.string().trim().min(3, m.title).max(100, m.titleLong);
  const short = z.string().trim().min(2, m.required).max(60, m.shortLong);
  const summary = z.string().trim().min(10, m.summary).max(300, m.summaryLong);
  /** A bullet list typed one point per line. */
  const list = z.string().trim().min(1, m.list).max(2000, m.listLong);

  return z.object({
  titleRu: optionalTranslation(title),
  departmentRu: optionalTranslation(short),
  locationRu: optionalTranslation(short),
  summaryRu: optionalTranslation(summary),
  responsibilitiesRu: optionalTranslation(list),
  requirementsRu: optionalTranslation(list),
  benefitsRu: optionalTranslation(list),
  titleTk: title,
  departmentTk: short,
  locationTk: short,
  summaryTk: summary,
  responsibilitiesTk: list,
  requirementsTk: list,
  benefitsTk: list,
  titleEn: optionalTranslation(title),
  departmentEn: optionalTranslation(short),
  locationEn: optionalTranslation(short),
  summaryEn: optionalTranslation(summary),
  responsibilitiesEn: optionalTranslation(list),
  requirementsEn: optionalTranslation(list),
  benefitsEn: optionalTranslation(list),
  employmentType: z.enum(EMPLOYMENT_TYPES, { error: m.employmentType }),
  publishedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, m.date),
  status: z.enum(PUBLISH_STATUSES, { error: m.status }),
  });
}

export type VacancyFormValues = z.infer<ReturnType<typeof createVacancyFormSchema>>;

/* ----------------------------------------------------------------------------
   Public site — application form (messages in the visitor's language)
   ---------------------------------------------------------------------------- */

const isAllowedCv = (file: File) => CV_EXTENSIONS.includes(file.name.split(".").pop()?.toLowerCase() ?? "");

/** Builds the application schema with validation messages in the visitor's language. */
export function createApplicationSchema(errors: Dictionary["careers"]["form"]["errors"]) {
  return z.object({
    name: z.string().trim().min(2, errors.name).max(100, errors.name),
    phone: z
      .string()
      .trim()
      .min(6, errors.phone)
      .max(30, errors.phone)
      .regex(/^[+\d\s()-]+$/, errors.phone),
    email: z.union([z.literal(""), z.string().trim().pipe(z.email(errors.email))]),
    message: z.string().trim().max(2000),
    cv: z
      .custom<File | null>((value) => value === null || (typeof File !== "undefined" && value instanceof File), errors.cv)
      .refine((file) => !file || (isAllowedCv(file) && file.size <= CV_MAX_BYTES), errors.cv),
    consent: z.boolean().refine((value) => value, errors.consent),
  });
}

export type ApplicationValues = z.infer<ReturnType<typeof createApplicationSchema>>;
