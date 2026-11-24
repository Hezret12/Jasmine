/**
 * The site's fixed photo places an editor can replace in the admin (Site content →
 * Site images). Each has the photo shipped with the site as its default.
 */
export const SITE_IMAGE_SLOTS = [
  { key: "homeHero", group: "home", fallback: "/images/factory/complex.jpg", aspect: "aspect-[16/10]" },
  { key: "homeProducer", group: "home", fallback: "/images/factory/bottling-line.jpg", aspect: "aspect-[4/5]" },
  { key: "aboutHero", group: "about", fallback: "/images/factory/warehouse.jpg", aspect: "aspect-[16/10]" },
  { key: "aboutStory", group: "about", fallback: "/images/factory/bottling-line.jpg", aspect: "aspect-[4/3]" },
  { key: "gallery1", group: "gallery", fallback: "/images/factory/complex.jpg", aspect: "aspect-[4/3]" },
  { key: "gallery2", group: "gallery", fallback: "/images/factory/bottling-line.jpg", aspect: "aspect-[4/3]" },
  { key: "gallery3", group: "gallery", fallback: "/images/factory/warehouse.jpg", aspect: "aspect-[4/3]" },
  { key: "gallery4", group: "gallery", fallback: "/images/factory/laboratory.jpg", aspect: "aspect-[4/3]" },
  { key: "share", group: "share", fallback: "/images/brand/hero.jpg", aspect: "aspect-[1200/630]" },
] as const;

export type SiteImageSlot = (typeof SITE_IMAGE_SLOTS)[number]["key"];
export type SiteImageGroup = (typeof SITE_IMAGE_SLOTS)[number]["group"];
export const SITE_IMAGE_GROUPS: SiteImageGroup[] = ["home", "about", "gallery", "share"];

/** The URL shown in every place. */
export type SiteImages = Record<SiteImageSlot, string>;

/** One place in the admin: its current photo and whether it is still the shipped one. */
export interface SiteImageEntry {
  slot: SiteImageSlot;
  url: string;
  isDefault: boolean;
}

export const isSiteImageSlot = (value: string): value is SiteImageSlot => SITE_IMAGE_SLOTS.some((slot) => slot.key === value);

export const defaultSiteImages = Object.fromEntries(SITE_IMAGE_SLOTS.map((slot) => [slot.key, slot.fallback])) as SiteImages;
