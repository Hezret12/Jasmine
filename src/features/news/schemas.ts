import { z } from "zod";

import { PUBLISH_STATUSES } from "@/lib/publish-status";
import { NEWS_MAX_IMAGES } from "@/features/news/constants";

const title = z.string().trim().min(3, "Enter a title (at least 3 characters)").max(120, "Keep it under 120 characters");
const excerpt = z.string().trim().min(10, "Write a short summary (at least 10 characters)").max(200, "Keep it under 200 characters");
const body = z.string().trim().min(20, "Write the article text (at least 20 characters)").max(5000, "Keep it under 5,000 characters");

/** Admin news form. Every language is required because each article is published on `/ru`, `/tk` and `/en`. */
export const newsFormSchema = z.object({
  titleRu: title,
  titleTk: title,
  excerptRu: excerpt,
  excerptTk: excerpt,
  bodyRu: body,
  bodyTk: body,
  titleEn: title,
  excerptEn: excerpt,
  bodyEn: body,
  slug: z
    .string()
    .trim()
    .min(3, "Use at least 3 characters")
    .max(80, "Keep it under 80 characters")
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Lowercase letters, numbers and single dashes only"),
  images: z
    .array(z.string().min(1))
    .min(1, "Add at least one photo")
    .max(NEWS_MAX_IMAGES, `Up to ${NEWS_MAX_IMAGES} photos per article`),
  publishedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Select a date"),
  status: z.enum(PUBLISH_STATUSES, { error: "Select a status" }),
});

export type NewsFormValues = z.infer<typeof newsFormSchema>;
