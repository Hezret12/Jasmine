/**
 * Brand + public-site configuration. Rename the company, change the domain or
 * contact details here — components read from this file. Translatable copy
 * lives in `src/i18n/dictionaries`.
 */
export const siteConfig = {
  /** Company name. */
  name: "Mizemez Lezzet",
  /** Product brand. */
  brand: "JASMÍN",
  /** Canonical origin used for metadata, sitemap and structured data. */
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "https://mizemez.com").replace(/\/$/, ""),
  foundingYear: 2018,
  bottleVolume: "500 ml",
  contact: {
    email: "info@mizemez.com",
    phone: "+993 (65) 00-00-00",
    factoryPhone: "+993 (12) 00-00-00",
  },
  /** Default social-share image (1376×768). */
  ogImage: { url: "/images/brand/hero.jpg", width: 1376, height: 768 },
} as const;

/** Public pages, as paths relative to the locale prefix (`/ru`, `/tk`). */
export const sitePaths = {
  home: "",
  catalog: "/catalog",
  about: "/about",
  aboutUs: "/about-us",
  news: "/news",
  contacts: "/contacts",
} as const;

export type SitePage = keyof typeof sitePaths;

/** Header navigation order. Labels come from `dictionary.nav[page]`. */
export const mainNavigation: SitePage[] = ["home", "catalog", "about", "aboutUs", "news", "contacts"];

export const footerCompanyNavigation: SitePage[] = ["about", "aboutUs", "news", "contacts"];
