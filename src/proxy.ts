import { NextResponse, type NextRequest } from "next/server";

import { defaultLocale, isLocale, localizePath, type Locale } from "@/i18n/config";

/**
 * Picks the best site language from the browser's `Accept-Language` header
 * (`tk-TM,tk;q=0.9,en;q=0.8` → `tk`), falling back to the default locale.
 */
function preferredLocale(header: string | null): Locale {
  if (!header) return defaultLocale;
  const ranked = header
    .split(",")
    .map((part) => {
      const [tag, ...params] = part.trim().split(";");
      const q = params.find((param) => param.trim().startsWith("q="));
      return { language: tag.toLowerCase().split("-")[0], quality: q ? Number(q.trim().slice(2)) || 0 : 1 };
    })
    .sort((a, b) => b.quality - a.quality);
  return ranked.find(({ language }) => isLocale(language))?.language as Locale | undefined ?? defaultLocale;
}

/**
 * The bare domain has no content of its own: send visitors to the home page in
 * their language. A temporary redirect, so search engines keep indexing the
 * locale URLs (each declares the others, plus `x-default`, via hreflang).
 */
export function proxy(request: NextRequest) {
  const locale = preferredLocale(request.headers.get("accept-language"));
  const response = NextResponse.redirect(new URL(localizePath(locale), request.url), 307);
  // The target depends on the request header, so caches must key on it.
  response.headers.set("Vary", "Accept-Language");
  return response;
}

export const config = { matcher: ["/"] };
