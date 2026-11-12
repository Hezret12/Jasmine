import type { Option } from "@/lib/types";
import type { FlavorCategory, FlavorNutrition, FlavorSize } from "@/features/catalog/types";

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

/**
 * Standard 500 ml PET bottle and how it ships: a shrink-wrapped block of 12 (3 × 4) and a
 * EUR pallet (1200 × 800 mm) of 7 layers × 16 blocks. SAMPLE FIGURES — replace them with the
 * plant's real ones in the admin product form; new products start from this size.
 */
export const STANDARD_SIZE: FlavorSize = {
  volumeMl: 500,
  unitsPerPack: 12,
  pack: { size: { length: 265, width: 200, height: 215 }, weightKg: 6.4 },
  packsPerPallet: 112,
  pallet: { size: { length: 1200, width: 800, height: 1650 }, weightKg: 742 },
};

/** Typical iced-tea nutrition per 100 ml. SAMPLE FIGURES — use the values printed on each label. */
export const SAMPLE_NUTRITION: FlavorNutrition = { energyKcal: 30, carbsG: 7.5, caffeineMgL: 60 };

/** `250` → "250 ml", `500` → "0,5 l" / "0.5 l", `1500` → "1,5 l" (half-litre and up in litres, like on labels). */
export function formatVolume(volumeMl: number, locale: "ru" | "tk" | "en") {
  if (volumeMl < 500) return `${volumeMl} ${locale === "ru" ? "мл" : "ml"}`;
  const litres = String(Math.round((volumeMl / 1000) * 100) / 100).replace(".", locale === "en" ? "." : ",");
  return `${litres} ${locale === "ru" ? "л" : "l"}`;
}

/** Card chip for a flavour's sizes: one size, or the smallest–largest range. */
export function formatVolumeRange(sizes: Pick<FlavorSize, "volumeMl">[], locale: "ru" | "tk" | "en") {
  if (sizes.length === 0) return "";
  const volumes = sizes.map((size) => size.volumeMl).sort((a, b) => a - b);
  const [min, max] = [volumes[0], volumes[volumes.length - 1]];
  return min === max ? formatVolume(min, locale) : `${formatVolume(min, locale)} – ${formatVolume(max, locale)}`;
}
