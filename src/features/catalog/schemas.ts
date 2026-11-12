import { z } from "zod";

import { PUBLISH_STATUSES } from "@/lib/publish-status";
import { FLAVOR_CATEGORIES, type FlavorNutrition, type FlavorSize } from "@/features/catalog/types";

const subtitle = z.string().trim().min(3, "Enter a short tagline (at least 3 characters)").max(80, "Keep it under 80 characters");
const description = z.string().trim().min(20, "Describe the taste (at least 20 characters)").max(400, "Keep it under 400 characters");
const ingredients = z.string().trim().min(3, "List the ingredients").max(160, "Keep it under 160 characters");

/*
 * Numeric fields are typed as text (as the inputs give them) and converted to numbers on save.
 * A whole number within a sensible range, or a decimal with up to two places ("6.4" or "6,4").
 */
const whole = (min: number, max: number, unit = "") =>
  z
    .string()
    .trim()
    .regex(/^\d+$/, unit === "mm" ? "Enter millimetres (whole number)" : "Enter a whole number")
    .refine((value) => Number(value) >= min && Number(value) <= max, `Between ${min} and ${max.toLocaleString("en-US")}${unit ? ` ${unit}` : ""}`);
const decimal = (max: number, hint: string, unit = "", { positive = false } = {}) =>
  z
    .string()
    .trim()
    .regex(/^\d+(?:[.,]\d{1,2})?$/, hint)
    .refine((value) => !positive || Number(value.replace(",", ".")) > 0, "Must be more than 0")
    .refine((value) => Number(value.replace(",", ".")) <= max, `Up to ${max.toLocaleString("en-US")}${unit ? ` ${unit}` : ""}`);

/** Parses a numeric field (text) into a number; accepts a comma as the decimal separator. */
export const toNumber = (value: string) => Number(value.trim().replace(",", "."));

/** One bottle size with its block and pallet, as form fields. */
export const sizeFormSchema = z.object({
  volumeMl: whole(100, 20000, "ml"),
  unitsPerPack: whole(1, 200),
  packLength: whole(10, 2000, "mm"),
  packWidth: whole(10, 2000, "mm"),
  packHeight: whole(10, 2000, "mm"),
  packWeight: decimal(100, "Enter kilograms, e.g. 6.4", "kg", { positive: true }),
  packsPerPallet: whole(1, 1000),
  palletLength: whole(10, 3000, "mm"),
  palletWidth: whole(10, 3000, "mm"),
  palletHeight: whole(10, 3000, "mm"),
  palletWeight: decimal(3000, "Enter kilograms, e.g. 742", "kg", { positive: true }),
});

export type SizeFormValues = z.infer<typeof sizeFormSchema>;

/** A size as form fields (text), for the product editor's default values. */
export function sizeFormValues(size: FlavorSize): SizeFormValues {
  return {
    volumeMl: String(size.volumeMl),
    unitsPerPack: String(size.unitsPerPack),
    packLength: String(size.pack.size.length),
    packWidth: String(size.pack.size.width),
    packHeight: String(size.pack.size.height),
    packWeight: String(size.pack.weightKg),
    packsPerPallet: String(size.packsPerPallet),
    palletLength: String(size.pallet.size.length),
    palletWidth: String(size.pallet.size.width),
    palletHeight: String(size.pallet.size.height),
    palletWeight: String(size.pallet.weightKg),
  };
}

/** A form size back to the stored shape. */
export function toFlavorSize(size: SizeFormValues): FlavorSize {
  return {
    volumeMl: toNumber(size.volumeMl),
    unitsPerPack: toNumber(size.unitsPerPack),
    pack: {
      size: { length: toNumber(size.packLength), width: toNumber(size.packWidth), height: toNumber(size.packHeight) },
      weightKg: toNumber(size.packWeight),
    },
    packsPerPallet: toNumber(size.packsPerPallet),
    pallet: {
      size: { length: toNumber(size.palletLength), width: toNumber(size.palletWidth), height: toNumber(size.palletHeight) },
      weightKg: toNumber(size.palletWeight),
    },
  };
}

/** Nutrition as form fields (text); caffeine is left empty for caffeine-free drinks. */
export function nutritionFormValues(nutrition: FlavorNutrition) {
  return {
    energyKcal: String(nutrition.energyKcal),
    carbsG: String(nutrition.carbsG),
    caffeineMgL: nutrition.caffeineMgL === null ? "" : String(nutrition.caffeineMgL),
  };
}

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
  // Nutrition, per 100 ml (caffeine per litre, as on the label)
  energyKcal: decimal(1000, "Enter kcal, e.g. 30", "kcal"),
  carbsG: decimal(100, "Enter grams, e.g. 7.5", "g"),
  caffeineMgL: z.union([z.literal(""), decimal(1000, "Enter mg per litre, e.g. 60", "mg/L")]),
  // Sizes & packaging (wholesale / export)
  sizes: z
    .array(sizeFormSchema)
    .min(1, "Add at least one bottle size")
    .max(8, "Up to 8 sizes")
    .superRefine((sizes, ctx) => {
      const seen = new Set<number>();
      sizes.forEach((size, index) => {
        const volume = toNumber(size.volumeMl);
        if (seen.has(volume)) ctx.addIssue({ code: "custom", path: [index, "volumeMl"], message: "This volume is already listed" });
        seen.add(volume);
      });
    }),
});

export type FlavorFormValues = z.infer<typeof flavorFormSchema>;
