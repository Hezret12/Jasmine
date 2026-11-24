import type { MetadataRoute } from "next";

import { sitePaths } from "@/config/site";
import { defaultLocale, locales, localizePath } from "@/i18n/config";
import { absoluteUrl } from "@/lib/seo";
import { getNewsArticles } from "@/features/news/data";
import { getVacancies } from "@/features/careers/data";

type Entry = MetadataRoute.Sitemap[number];

/** One sitemap entry per language, each listing every language version as an hreflang alternate. */
function localizedEntries(path: string, options: Pick<Entry, "changeFrequency" | "priority" | "lastModified">): Entry[] {
  const languages = {
    ...Object.fromEntries(locales.map((locale) => [locale, absoluteUrl(localizePath(locale, path))])),
    "x-default": absoluteUrl(localizePath(defaultLocale, path)),
  };
  return locales.map((locale) => ({ url: absoluteUrl(localizePath(locale, path)), alternates: { languages }, ...options }));
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [articles, vacancies] = await Promise.all([getNewsArticles(), getVacancies()]);

  return [
    ...localizedEntries(sitePaths.home, { changeFrequency: "weekly", priority: 1 }),
    ...localizedEntries(sitePaths.catalog, { changeFrequency: "monthly", priority: 0.9 }),
    ...localizedEntries(sitePaths.news, { changeFrequency: "weekly", priority: 0.8 }),
    ...localizedEntries(sitePaths.aboutUs, { changeFrequency: "yearly", priority: 0.6 }),
    ...localizedEntries(sitePaths.contacts, { changeFrequency: "yearly", priority: 0.6 }),
    ...localizedEntries(sitePaths.careers, { changeFrequency: "weekly", priority: 0.6 }),
    ...vacancies.flatMap((vacancy) =>
      localizedEntries(`${sitePaths.careers}/${vacancy.slug}`, {
        changeFrequency: "weekly",
        priority: 0.5,
        lastModified: vacancy.publishedAt,
      }),
    ),
    ...articles.flatMap((article) =>
      localizedEntries(`${sitePaths.news}/${article.slug}`, {
        changeFrequency: "yearly",
        priority: 0.5,
        lastModified: article.publishedAt,
      }),
    ),
  ];
}
