/**
 * SEO helpers for the public site: per-page metadata (canonical, hreflang,
 * Open Graph, Twitter) and schema.org JSON-LD builders.
 */
import type { Metadata, Viewport } from "next";

import { siteConfig } from "@/config/site";
import { defaultLocale, localeConfig, locales, localizePath, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n";

/** Metadata defaults shared by every root layout (public site, auth, admin, 404). */
export const baseMetadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: `${siteConfig.brand} — ${siteConfig.name}`,
    template: `%s · ${siteConfig.name}`,
  },
  applicationName: siteConfig.name,
  authors: [{ name: siteConfig.name, url: siteConfig.url }],
  creator: siteConfig.name,
  publisher: siteConfig.name,
  formatDetection: { telephone: false },
  // Search-console ownership tags; set the codes in the environment (see .env.example).
  verification: {
    ...(process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION && { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION }),
    ...(process.env.NEXT_PUBLIC_YANDEX_VERIFICATION && { yandex: process.env.NEXT_PUBLIC_YANDEX_VERIFICATION }),
  },
};

export const baseViewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f2f6f8" },
    { media: "(prefers-color-scheme: dark)", color: "#0a1d28" },
  ],
};

export function absoluteUrl(path = "") {
  return `${siteConfig.url}${path}`;
}

interface PageMetadataInput {
  locale: Locale;
  /** Path after the locale prefix, e.g. `/catalog`. Empty for the home page. */
  path?: string;
  title: string;
  description: string;
  image?: { url: string; width?: number; height?: number; alt?: string };
  /** Set for articles so Open Graph uses `type: article`. */
  publishedTime?: string;
}

/** The share image chosen in the admin (Site content → Site images), or the shipped one. */
async function defaultShareImage() {
  // Loaded lazily: this file is also used by layouts that never touch the database.
  const { getSiteImages } = await import("@/features/site-images/data");
  const { defaultSiteImages } = await import("@/features/site-images/slots");
  const url = (await getSiteImages()).share;
  // The shipped image's size is known; an uploaded one is described by its URL alone.
  return url === defaultSiteImages.share ? { ...siteConfig.ogImage } : { url };
}

export async function buildPageMetadata({ locale, path = "", title, description, image, publishedTime }: PageMetadataInput): Promise<Metadata> {
  const url = localizePath(locale, path);
  const languages = Object.fromEntries(locales.map((item) => [item, localizePath(item, path)]));
  const images = [image ?? { ...(await defaultShareImage()), alt: `${siteConfig.brand} — ${siteConfig.name}` }];

  return {
    title,
    description,
    alternates: {
      canonical: url,
      languages: { ...languages, "x-default": localizePath(defaultLocale, path) },
    },
    openGraph: {
      type: publishedTime ? "article" : "website",
      ...(publishedTime && { publishedTime }),
      url,
      title,
      description,
      siteName: siteConfig.name,
      locale: localeConfig[locale].openGraph,
      alternateLocale: locales.filter((item) => item !== locale).map((item) => localeConfig[item].openGraph),
      images,
    },
    twitter: { card: "summary_large_image", title, description, images: images.map((item) => item.url) },
  };
}

/** Serialises JSON-LD for a `<script>` tag, escaping `<` so content can never close the tag. */
export function serializeJsonLd(data: object) {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

const ORGANIZATION_ID = absoluteUrl("/#organization");

/** 512×512 PNG of the brand mark — the format search engines accept most reliably. */
const LOGO = { "@type": "ImageObject", url: absoluteUrl("/logo.png"), width: 512, height: 512 };

/** Compact organization reference with the fields Google expects on articles (name, url, logo). */
const organizationRef = () => ({
  "@type": "Organization",
  "@id": ORGANIZATION_ID,
  name: siteConfig.name,
  url: siteConfig.url,
  logo: LOGO,
});

/** Languages the company communicates in — every site locale. */
const availableLanguages = locales.map((item) => localeConfig[item].intl);

export function organizationJsonLd(
  locale: Locale,
  t: Dictionary,
  contact: { email: string; phone: string } = siteConfig.contact,
  shareImage: string = siteConfig.ogImage.url,
) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": ORGANIZATION_ID,
        name: siteConfig.name,
        url: absoluteUrl(localizePath(locale)),
        logo: LOGO,
        image: absoluteUrl(shareImage),
        description: t.meta.description,
        foundingDate: String(siteConfig.foundingYear),
        email: contact.email,
        telephone: contact.phone,
        brand: { "@type": "Brand", name: siteConfig.brand },
        areaServed: { "@type": "Country", name: "Turkmenistan" },
        contactPoint: [
          {
            "@type": "ContactPoint",
            contactType: "customer service",
            telephone: contact.phone,
            email: contact.email,
            areaServed: "TM",
            availableLanguage: availableLanguages,
          },
        ],
        address: {
          "@type": "PostalAddress",
          streetAddress: t.factory.address,
          addressLocality: t.factory.city,
          addressCountry: "TM",
        },
      },
      {
        "@type": "WebSite",
        "@id": absoluteUrl("/#website"),
        name: siteConfig.name,
        url: absoluteUrl(localizePath(locale)),
        inLanguage: localeConfig[locale].intl,
        publisher: { "@id": ORGANIZATION_ID },
      },
    ],
  };
}

export function breadcrumbJsonLd(locale: Locale, items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(localizePath(locale, item.path)),
    })),
  };
}

/**
 * The catalog as a schema.org ItemList of flavours (name, anchor URL, photo).
 * Deliberately not `Product`: Google requires a price, review or rating on every
 * Product and flags the page otherwise — add `Product` + `offers` once prices are public.
 */
export function flavorListJsonLd(
  locale: Locale,
  name: string,
  flavors: { slug: string; name: string; image: string }[],
  path: string,
) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name,
    numberOfItems: flavors.length,
    itemListElement: flavors.map((flavor, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: `${siteConfig.brand} ${flavor.name}`,
      url: absoluteUrl(`${localizePath(locale, path)}#${flavor.slug}`),
      image: absoluteUrl(flavor.image),
    })),
  };
}

export function newsArticleJsonLd(
  locale: Locale,
  article: { slug: string; title: string; description: string; images: string[]; publishedAt: string },
) {
  const url = absoluteUrl(localizePath(locale, `/news/${article.slug}`));
  return {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: article.title,
    description: article.description,
    image: article.images.map((image) => absoluteUrl(image)),
    datePublished: article.publishedAt,
    dateModified: article.publishedAt,
    inLanguage: localeConfig[locale].intl,
    mainEntityOfPage: url,
    url,
    author: organizationRef(),
    publisher: organizationRef(),
  };
}

/** Google Jobs structured data for one vacancy page. */
export function jobPostingJsonLd(
  locale: Locale,
  vacancy: {
    slug: string;
    title: string;
    description: string;
    datePosted: string;
    employmentType: string;
    location: string;
  },
) {
  const url = absoluteUrl(localizePath(locale, `/careers/${vacancy.slug}`));
  return {
    "@context": "https://schema.org",
    "@type": "JobPosting",
    title: vacancy.title,
    description: vacancy.description,
    datePosted: vacancy.datePosted,
    employmentType: vacancy.employmentType,
    inLanguage: localeConfig[locale].intl,
    url,
    directApply: true,
    hiringOrganization: organizationRef(),
    jobLocation: {
      "@type": "Place",
      address: { "@type": "PostalAddress", addressLocality: vacancy.location, addressCountry: "TM" },
    },
  };
}
