import type { Localized } from "@/i18n/config";

export const FLAVOR_CATEGORIES = ["black_tea", "green_tea", "berry", "fruit"] as const;
export type FlavorCategory = (typeof FLAVOR_CATEGORIES)[number];

/** One JASMÍN iced-tea flavour as shown in the public catalog. */
export interface Flavor {
  slug: string;
  /** Product name as printed on the label — identical in every language. */
  name: string;
  subtitle: Localized;
  description: Localized;
  ingredients: Localized;
  category: FlavorCategory;
  image: string;
  /** Flavour colour used for the category chip and the card glow. */
  accent: string;
}
