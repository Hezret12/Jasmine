import type { Option } from "@/lib/types";
import type { FlavorCategory } from "@/features/catalog/types";

/** Category names for the admin (the public site uses the localized labels in `mockData.ts`). */
export const FLAVOR_CATEGORY_OPTIONS: Option<FlavorCategory>[] = [
  { value: "black_tea", label: "Black tea" },
  { value: "green_tea", label: "Green tea" },
  { value: "berry", label: "Berry" },
  { value: "fruit", label: "Fruit" },
];

export function getFlavorCategoryLabel(category: FlavorCategory) {
  return FLAVOR_CATEGORY_OPTIONS.find((option) => option.value === category)?.label ?? category;
}

/**
 * Product photos an editor can pick from. Until media upload is connected to
 * storage, new products reuse the bottle shots that already ship with the site.
 */
export const FLAVOR_IMAGE_OPTIONS: Option[] = [
  { value: "/images/products/gara-lemon.jpg", label: "Black tea · lemon" },
  { value: "/images/products/gara-mint.jpg", label: "Black tea · mint" },
  { value: "/images/products/green.jpg", label: "Green tea · mint" },
  { value: "/images/products/green-lemon.jpg", label: "Green tea · lemon" },
  { value: "/images/products/forest.jpg", label: "Forest berries" },
  { value: "/images/products/pomegranate.jpg", label: "Pomegranate" },
  { value: "/images/products/peach.jpg", label: "Peach" },
];

/** Suggested accent colours — the flavour palette already used on the site. */
export const FLAVOR_ACCENT_PRESETS = ["#FDB813", "#FF8C42", "#C0392B", "#7B3FA0", "#4CAF50", "#9CCC65", "#228B22"];
