import { getSessionCookie } from "better-auth/cookies";
import { NextResponse, type NextRequest } from "next/server";

import { ADMIN_PATH_HEADER } from "@/server/auth/paths";
import { defaultLocale, isLocale, LOCALE_COOKIE, LOCALE_HEADER, localizePath, type Locale } from "@/i18n/config";

/**
 * Picks the best site language from the browser's `Accept-Language` header
 * (`tk-TM,tk;q=0.9,en;q=0.8` → `tk`), falling back to the default locale.
 */
function browserLocale(header: string | null): Locale {
  if (!header) return defaultLocale;
  const ranked = header
    .split(",")
    .map((part) => {
      const [tag, ...params] = part.trim().split(";");
      const q = params.find((param) => param.trim().startsWith("q="));
      return { language: tag.toLowerCase().split("-")[0], quality: q ? Number(q.trim().slice(2)) || 0 : 1 };
    })
    .sort((a, b) => b.quality - a.quality);
  return (ranked.find(({ language }) => isLocale(language))?.language as Locale | undefined) ?? defaultLocale;
}

const valid = (value: string | null | undefined): Locale | null => (value && isLocale(value) ? value : null);

/**
 * - `/` has no content of its own: send visitors to the home page in their
 *   language (remembered choice first, then the browser). A temporary redirect,
 *   so search engines keep indexing the locale URLs.
 * - The sign-in and sign-up screens live outside the locale-prefixed site:
 *   resolve their language (`?lang=` → remembered choice → browser), remember an
 *   explicit `?lang=`, and pass the result to the page in a request header.
 * - `/admin` without a session cookie goes straight to sign-in. Only a shortcut:
 *   the cookie is not verified here, every admin page checks the session itself.
 */
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    if (getSessionCookie(request)) {
      // The cookie is only checked for presence here. Tell the admin layout which
      // page was asked for, so an invalid session still returns there after sign-in.
      const headers = new Headers(request.headers);
      headers.set(ADMIN_PATH_HEADER, pathname + search);
      return NextResponse.next({ request: { headers } });
    }
    const login = new URL("/login", request.url);
    login.searchParams.set("next", pathname + search);
    return NextResponse.redirect(login, 307);
  }

  const requested = valid(request.nextUrl.searchParams.get("lang"));
  const remembered = valid(request.cookies.get(LOCALE_COOKIE)?.value);
  const locale = requested ?? remembered ?? browserLocale(request.headers.get("accept-language"));

  if (request.nextUrl.pathname === "/") {
    const response = NextResponse.redirect(new URL(localizePath(locale), request.url), 307);
    // The target depends on these request headers, so caches must key on them.
    response.headers.set("Vary", "Accept-Language, Cookie");
    return response;
  }

  const headers = new Headers(request.headers);
  headers.set(LOCALE_HEADER, locale);
  const response = NextResponse.next({ request: { headers } });
  if (requested) {
    response.cookies.set(LOCALE_COOKIE, requested, { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" });
  }
  return response;
}

export const config = { matcher: ["/", "/login", "/register", "/admin", "/admin/:path*"] };
