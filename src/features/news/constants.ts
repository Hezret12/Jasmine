import type { Option } from "@/lib/types";
import type { StatusConfig } from "@/components/shared/StatusBadge";
import type { NewsStatus } from "@/features/news/types";

export const NEWS_STATUS_OPTIONS: Option<NewsStatus>[] = [
  { value: "published", label: "Published" },
  { value: "draft", label: "Draft" },
];

export const NEWS_STATUS_CONFIG: Record<NewsStatus, StatusConfig> = {
  published: { label: "Published", variant: "success" },
  draft: { label: "Draft", variant: "neutral" },
};

/**
 * Cover images an editor can pick from. Until media upload is connected to
 * storage, articles reuse the photos that already ship with the site.
 */
export const NEWS_COVER_OPTIONS: Option[] = [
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
