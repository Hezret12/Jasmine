import type { Dictionary } from "@/i18n";
import type { Locale, Localized } from "@/i18n/config";
import type { ContentBlockKey } from "@/features/content/sections";

export type SiteContent = Record<Locale, Dictionary>;

/** One edited text: which block, which field inside it, and its value per language. */
export interface ContentChange {
  block: ContentBlockKey;
  path: string;
  value: Localized;
}
