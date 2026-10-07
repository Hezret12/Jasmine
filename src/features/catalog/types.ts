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
}

export type FlavorFilters = {
  status: PublishStatus | "all";
  category: FlavorCategory | "all";
};
