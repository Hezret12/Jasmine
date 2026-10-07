/**
 * Site content API — MOCK implementation. Later: GET /content, PATCH /content.
 *
 * The texts are the same dictionaries the public site renders
 * (`src/i18n/dictionaries`). Edits are kept in memory for this session; once a
 * backend exists the public site will read the saved texts from it as well.
 */
import { mockResponse, simulateLatency } from "@/lib/mock";
import { locales, type Locale, type Localized } from "@/i18n/config";
import { getDictionary, type Dictionary } from "@/i18n";
import type { ContentBlockKey } from "@/features/content/sections";
import { setAtPath } from "@/features/content/utils";

export type SiteContent = Record<Locale, Dictionary>;

/** One edited text: which block, which field inside it, and its value per language. */
export interface ContentChange {
  block: ContentBlockKey;
  path: string;
  value: Localized;
}

let content = Object.fromEntries(locales.map((locale) => [locale, structuredClone(getDictionary(locale))])) as SiteContent;

export const contentApi = {
  async get(): Promise<SiteContent> {
    return mockResponse(content);
  },

  async save(changes: ContentChange[]): Promise<void> {
    const next = structuredClone(content);
    for (const change of changes) {
      for (const locale of locales) setAtPath(next[locale][change.block], change.path, change.value[locale]);
    }
    await simulateLatency(800);
    content = next;
  },
};
