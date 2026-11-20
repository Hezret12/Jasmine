import type { Option } from "@/lib/types";

/** Photos per article; the first one is the cover. */
export const NEWS_MAX_IMAGES = 5;

/** Upload limits — checked in the browser now, and by the backend once uploads are stored. */
export const NEWS_IMAGE_MAX_BYTES = 5 * 1024 * 1024;
export const NEWS_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
export const NEWS_IMAGE_ACCEPT = NEWS_IMAGE_TYPES.join(",");

/** Photos that already ship with the site, offered next to uploading. */
export const NEWS_IMAGE_LIBRARY: Option[] = [
  { value: "/images/brand/hero.jpg", label: "Bottle with mint leaves" },
  { value: "/images/brand/refresh.jpg", label: "Citrus and bubbles" },
  { value: "/images/brand/citrus-mint.jpg", label: "Glass with citrus and mint" },
  { value: "/images/products/gara-lemon.jpg", label: "Sowuk Gara Çaý" },
  { value: "/images/products/forest.jpg", label: "Tokaý Miweleri" },
  { value: "/images/products/green.jpg", label: "Sowuk Gök Çaý" },
  { value: "/images/products/green-lemon.jpg", label: "Gök Çaý Limon" },
  { value: "/images/products/pomegranate.jpg", label: "Pomegranate Nar" },
  { value: "/images/products/gara-mint.jpg", label: "Gara Çaý Mýata" },
  { value: "/images/products/peach.jpg", label: "Şetdaly" },
  { value: "/images/factory/complex.jpg", label: "Factory — industrial complex" },
  { value: "/images/factory/bottling-line.jpg", label: "Factory — bottling line" },
  { value: "/images/factory/warehouse.jpg", label: "Factory — warehouse" },
  { value: "/images/factory/laboratory.jpg", label: "Factory — laboratory" },
];
