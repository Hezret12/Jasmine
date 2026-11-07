import { z } from "zod";

import { PUBLISH_STATUSES } from "@/lib/publish-status";
import { FLAVOR_CATEGORIES } from "@/features/catalog/types";

const subtitle = z.string().trim().min(3, "Enter a short tagline (at least 3 characters)").max(80, "Keep it under 80 characters");
const description = z.string().trim().min(20, "Describe the taste (at least 20 characters)").max(400, "Keep it under 400 characters");
const ingredients = z.string().trim().min(3, "List the ingredients").max(160, "Keep it under 160 characters");

/** Admin product form. Texts are required in every language (RU, TK, EN); the name is the label name and is not translated. */
export const flavorFormSchema = z.object({
  name: z.string().trim().min(2, "Product name is required").max(60, "Keep it under 60 characters"),
  slug: z
    .string()
    .trim()
    .min(2, "Use at least 2 characters")
    .max(60, "Keep it under 60 characters")
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Lowercase letters, numbers and single dashes only"),
  category: z.enum(FLAVOR_CATEGORIES, { error: "Select a category" }),
  status: z.enum(PUBLISH_STATUSES, { error: "Select a status" }),
  image: z.string().min(1, "Select a product photo"),
  accent: z.string().regex(/^#[0-9a-f]{6}$/i, "Use a hex colour such as #FDB813"),
  subtitleRu: subtitle,
  subtitleTk: subtitle,
  descriptionRu: description,
  descriptionTk: description,
  ingredientsRu: ingredients,
  ingredientsTk: ingredients,
  subtitleEn: subtitle,
  descriptionEn: description,
  ingredientsEn: ingredients,
});

export type FlavorFormValues = z.infer<typeof flavorFormSchema>;
