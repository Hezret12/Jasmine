import { z } from "zod";

import { PUBLISH_STATUSES } from "@/lib/publish-status";

const name = z.string().trim().min(3, "Enter a name (at least 3 characters)").max(120, "Keep it under 120 characters");
const description = z
  .string()
  .trim()
  .min(10, "Write a short description (at least 10 characters)")
  .max(300, "Keep it under 300 characters");
const isoDate = /^\d{4}-\d{2}-\d{2}$/;

const file = z.object({
  url: z.string().min(1),
  name: z.string(),
  kind: z.enum(["image", "pdf"]),
  size: z.number(),
  previewUrl: z.string().optional(),
});

/** Admin certificate form. Name and description are required in every language of the site. */
export const certificateFormSchema = z
  .object({
    code: z.string().trim().min(2, "Enter the standard, e.g. ISO 22000:2018").max(40, "Keep it under 40 characters"),
    number: z.string().trim().min(2, "Enter the certificate number").max(60, "Keep it under 60 characters"),
    issuer: z.string().trim().min(2, "Enter who issued it").max(120, "Keep it under 120 characters"),
    issuedAt: z.string().regex(isoDate, "Select the issue date"),
    noExpiry: z.boolean(),
    expiresAt: z.string(),
    nameRu: name,
    nameTk: name,
    nameEn: name,
    descriptionRu: description,
    descriptionTk: description,
    descriptionEn: description,
    file: file.nullable().refine((value) => Boolean(value), "Upload the certificate file"),
    status: z.enum(PUBLISH_STATUSES, { error: "Select a status" }),
  })
  .superRefine((values, ctx) => {
    if (values.noExpiry) return;
    if (!isoDate.test(values.expiresAt)) {
      ctx.addIssue({ code: "custom", path: ["expiresAt"], message: "Select the expiry date or tick “No expiry date”" });
    } else if (values.expiresAt <= values.issuedAt) {
      ctx.addIssue({ code: "custom", path: ["expiresAt"], message: "Must be after the issue date" });
    }
  });

export type CertificateFormValues = z.infer<typeof certificateFormSchema>;
