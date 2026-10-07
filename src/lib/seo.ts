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
};

export const baseViewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f8f5f1" },
    { media: "(prefers-color-scheme: dark)", color: "#0e1510" },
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

export function buildPageMetadata({ locale, path = "", title, description, image, publishedTime }: PageMetadataInput): Metadata {
  const url = localizePath(locale, path);
  const languages = Object.fromEntries(locales.map((item) => [item, localizePath(item, path)]));
  const images = [image ?? { ...siteConfig.ogImage, alt: `${siteConfig.brand} — ${siteConfig.name}` }];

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

export function organizationJsonLd(locale: Locale, t: Dictionary) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": ORGANIZATION_ID,
        name: siteConfig.name,
        url: absoluteUrl(localizePath(locale)),
        logo: absoluteUrl("/icon.svg"),
        image: absoluteUrl(siteConfig.ogImage.url),
        description: t.meta.description,
        foundingDate: String(siteConfig.foundingYear),
        email: siteConfig.contact.email,
        telephone: siteConfig.contact.phone,
        brand: { "@type": "Brand", name: siteConfig.brand },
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
        inLanguage: locale,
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

export function productListJsonLd(
  name: string,
  products: { name: string; description: string; image: string; category: string }[],
) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name,
    numberOfItems: products.length,
    itemListElement: products.map((product, index) => ({
      "@type": "ListItem",
      position: index + 1,
      item: {
        "@type": "Product",
        name: `${siteConfig.brand} ${product.name}`,
        description: product.description,
        image: absoluteUrl(product.image),
        category: product.category,
        brand: { "@type": "Brand", name: siteConfig.brand },
        manufacturer: { "@id": ORGANIZATION_ID },
      },
    })),
  };
}

export function newsArticleJsonLd(
  locale: Locale,
  article: { slug: string; title: string; description: string; image: string; publishedAt: string },
) {
  const url = absoluteUrl(localizePath(locale, `/news/${article.slug}`));
  return {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: article.title,
    description: article.description,
    image: [absoluteUrl(article.image)],
    datePublished: article.publishedAt,
    dateModified: article.publishedAt,
    inLanguage: locale,
    mainEntityOfPage: url,
    url,
    author: { "@id": ORGANIZATION_ID },
    publisher: { "@id": ORGANIZATION_ID },
  };
}
