import type { Localized } from "@/i18n/config";
import type { PublishStatus } from "@/lib/publish-status";

export const FLAVOR_CATEGORIES = ["black_tea", "green_tea", "berry", "fruit"] as const;
export type FlavorCategory = (typeof FLAVOR_CATEGORIES)[number];

/** One JASMÍN iced-tea flavour — a product in the public catalog. */
export interface Flavor {
  /** Unique id; also the anchor on the catalog page (`/catalog#<slug>`). */
  slug: string;
  /** Drafts are only visible in the admin. */
  status: PublishStatus;
  /** Product name as printed on the label — identical in every language. */
  name: string;
  subtitle: Localized;
  description: Localized;
  ingredients: Localized;
  category: FlavorCategory;
  image: string;
  /** Flavour colour (hex) used for the category chip and the card glow. */
  accent: string;
  /** Bottle sizes the flavour is sold in, smallest first — each with its own block and pallet. */
  sizes: FlavorSize[];
  /** Nutrition facts shown on the product details. */
  nutrition: FlavorNutrition;
}

/** One bottle size and how it ships (wholesale / export). */
export interface FlavorSize extends FlavorPackaging {
  /** Bottle volume in millilitres (250, 500, 1000, 1500…). */
  volumeMl: number;
}

export interface FlavorNutrition {
  /** Energy, kcal per 100 ml. */
  energyKcal: number;
  /** Carbohydrates, g per 100 ml. */
  carbsG: number;
  /** Caffeine, mg per litre (upper bound, as printed on the label); `null` when the label has none. */
  caffeineMgL: number | null;
}

/** Outer dimensions in millimetres: length × width × height. */
export interface Dimensions {
  length: number;
  width: number;
  height: number;
}

export interface FlavorPackaging {
  /** Bottles in one shrink-wrapped block (pack). */
  unitsPerPack: number;
  /** One block: outer size (mm) and gross weight (kg). */
  pack: { size: Dimensions; weightKg: number };
  /** Blocks on one pallet. Bottles per pallet = blocks × `unitsPerPack`. */
  packsPerPallet: number;
  /** One loaded pallet, pallet included: outer size (mm) and gross weight (kg). */
  pallet: { size: Dimensions; weightKg: number };
}

export type FlavorFilters = {
  status: PublishStatus | "all";
  category: FlavorCategory | "all";
};
