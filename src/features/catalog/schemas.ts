import { z } from "zod";

import { optionalTranslation } from "@/lib/optional-translation";

import { fmt } from "@/i18n/admin/core";
import type { AdminDictionary } from "@/i18n/admin/dictionaries";
import { PUBLISH_STATUSES } from "@/lib/publish-status";
import type { FlavorNutrition, FlavorSize } from "@/features/catalog/types";

type Messages = AdminDictionary["catalog"]["validation"];
type Units = AdminDictionary["shell"]["units"];

/** Parses a numeric field (text) into a number; accepts a comma as the decimal separator. */
export const toNumber = (value: string) => Number(value.trim().replace(",", "."));

/** One bottle size with its block and pallet, as form fields (text, as the inputs give them). */
export interface SizeFormValues {
  volumeMl: string;
  unitsPerPack: string;
  packLength: string;
  packWidth: string;
  packHeight: string;
  packWeight: string;
  packsPerPallet: string;
  palletLength: string;
  palletWidth: string;
  palletHeight: string;
  palletWeight: string;
}

/**
 * Admin product form, with messages in the admin's language. Texts are required in every
 * language (RU, TK, EN); the name is the label name and is not translated.
 *
 * Numeric fields are typed as text and converted to numbers on save: a whole number within
 * a sensible range, or a decimal with up to two places ("6.4" or "6,4").
 */
export function createFlavorFormSchema(m: Messages, units: Units) {
  const range = (min: number, max: number, unit?: string) => `${fmt(m.between, { min, max })}${unit ? ` ${unit}` : ""}`;
  const whole = (min: number, max: number, unit?: string) =>
    z
      .string()
      .trim()
      .regex(/^\d+$/, unit === units.mm ? m.wholeMm : m.whole)
      .refine((value) => Number(value) >= min && Number(value) <= max, range(min, max, unit));
  const decimal = (max: number, hint: string, unit: string, { positive = false } = {}) =>
    z
      .string()
      .trim()
      .regex(/^\d+(?:[.,]\d{1,2})?$/, hint)
      .refine((value) => !positive || toNumber(value) > 0, m.positive)
      .refine((value) => toNumber(value) <= max, `${fmt(m.upTo, { max })} ${unit}`);

  const subtitle = z.string().trim().min(3, m.subtitle).max(80, m.subtitleLong);
  const description = z.string().trim().min(20, m.description).max(400, m.descriptionLong);
  const ingredients = z.string().trim().min(3, m.ingredients).max(160, m.ingredientsLong);

  const size = z.object({
    volumeMl: whole(100, 20000, units.ml),
    unitsPerPack: whole(1, 200),
    packLength: whole(10, 2000, units.mm),
    packWidth: whole(10, 2000, units.mm),
    packHeight: whole(10, 2000, units.mm),
    packWeight: decimal(100, m.packWeight, units.kg, { positive: true }),
    packsPerPallet: whole(1, 1000),
    palletLength: whole(10, 3000, units.mm),
    palletWidth: whole(10, 3000, units.mm),
    palletHeight: whole(10, 3000, units.mm),
    palletWeight: decimal(3000, m.palletWeight, units.kg, { positive: true }),
  }) satisfies z.ZodType<SizeFormValues>;

  return z.object({
    name: z.string().trim().min(2, m.name).max(60, m.nameLong),
    slug: z
      .string()
      .trim()
      .min(2, m.slugShort)
      .max(60, m.slugLong)
      .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, m.slugFormat),
    category: z.string({ error: m.category }).min(1, m.category),
    status: z.enum(PUBLISH_STATUSES, { error: m.status }),
    image: z.string().min(1, m.image),
    accent: z.string().regex(/^#[0-9a-f]{6}$/i, m.accent),
    subtitleRu: optionalTranslation(subtitle),
    subtitleTk: subtitle,
    descriptionRu: optionalTranslation(description),
    descriptionTk: description,
    ingredientsRu: optionalTranslation(ingredients),
    ingredientsTk: ingredients,
    subtitleEn: optionalTranslation(subtitle),
    descriptionEn: optionalTranslation(description),
    ingredientsEn: optionalTranslation(ingredients),
    // Nutrition, per 100 ml (caffeine per litre, as on the label)
    energyKcal: decimal(1000, m.energy, units.kcal),
    carbsG: decimal(100, m.carbs, units.g),
    caffeineMgL: z.union([z.literal(""), decimal(1000, m.caffeine, units.mgL)]),
    // Sizes & packaging (wholesale / export)
    sizes: z
      .array(size)
      .min(1, m.sizesMin)
      .max(8, m.sizesMax)
      .superRefine((sizes, ctx) => {
        const seen = new Set<number>();
        sizes.forEach((item, index) => {
          const volume = toNumber(item.volumeMl);
          if (seen.has(volume)) ctx.addIssue({ code: "custom", path: [index, "volumeMl"], message: m.volumeDuplicate });
          seen.add(volume);
        });
      }),
  });
}

export type FlavorFormValues = z.infer<ReturnType<typeof createFlavorFormSchema>>;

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
