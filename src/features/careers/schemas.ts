import { z } from "zod";

import type { Dictionary } from "@/i18n";
import { PUBLISH_STATUSES } from "@/lib/publish-status";
import { CV_EXTENSIONS, CV_MAX_BYTES } from "@/features/careers/constants";
import { EMPLOYMENT_TYPES } from "@/features/careers/types";

/* ----------------------------------------------------------------------------
   Admin — vacancy form (English messages, like the rest of the admin)
   ---------------------------------------------------------------------------- */

const title = z.string().trim().min(3, "Enter a title (at least 3 characters)").max(100, "Keep it under 100 characters");
const short = z.string().trim().min(2, "Required").max(60, "Keep it under 60 characters");
const summary = z.string().trim().min(10, "Write a short summary (at least 10 characters)").max(300, "Keep it under 300 characters");
/** A bullet list typed one point per line. */
const list = z
  .string()
  .trim()
  .min(1, "Add at least one point (one per line)")
  .max(2000, "Keep it under 2,000 characters");

/** Every language is required because each vacancy is published on `/ru`, `/tk` and `/en`. */
export const vacancyFormSchema = z.object({
  titleRu: title,
  departmentRu: short,
  locationRu: short,
  summaryRu: summary,
  responsibilitiesRu: list,
  requirementsRu: list,
  benefitsRu: list,
  titleTk: title,
  departmentTk: short,
  locationTk: short,
  summaryTk: summary,
  responsibilitiesTk: list,
  requirementsTk: list,
  benefitsTk: list,
  titleEn: title,
  departmentEn: short,
  locationEn: short,
  summaryEn: summary,
  responsibilitiesEn: list,
  requirementsEn: list,
  benefitsEn: list,
  slug: z
    .string()
    .trim()
    .min(3, "Use at least 3 characters")
    .max(80, "Keep it under 80 characters")
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Lowercase letters, numbers and single dashes only"),
  employmentType: z.enum(EMPLOYMENT_TYPES, { error: "Select the type of employment" }),
  publishedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Select a date"),
  status: z.enum(PUBLISH_STATUSES, { error: "Select a status" }),
});

export type VacancyFormValues = z.infer<typeof vacancyFormSchema>;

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
