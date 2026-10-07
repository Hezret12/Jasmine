import type { Metadata } from "next";
import Image from "next/image";
import { FlaskConicalIcon, LeafIcon, ShieldCheckIcon, SnowflakeIcon } from "lucide-react";

import { siteConfig, sitePaths } from "@/config/site";
import { localizePath } from "@/i18n/config";
import { getLocaleContext, type LocaleParams } from "@/i18n";
import { buildPageMetadata } from "@/lib/seo";
import { getFeaturedFlavors } from "@/features/catalog/api";
import { getNewsArticles } from "@/features/news/api";
import { formatNewsDate } from "@/features/news/utils";
import { ArrowLink } from "@/components/site/ArrowLink";
import { FlavorCard } from "@/components/site/FlavorCard";
import { IconCard } from "@/components/site/IconCard";
import { NewsShowcase } from "@/components/site/NewsShowcase";
import { SectionHeading } from "@/components/site/SectionHeading";
import { ContactCta, FreshGallery, RefreshBanner } from "@/components/site/sections";

const FEATURE_ICONS = [LeafIcon, FlaskConicalIcon, ShieldCheckIcon, SnowflakeIcon];

export async function generateMetadata({ params }: { params: LocaleParams }): Promise<Metadata> {
  const { locale, t } = await getLocaleContext(params);
  return {
    ...buildPageMetadata({ locale, ...t.meta.pages.home }),
    // The home page spells out the brand instead of using the "%s · Company" template.
    title: { absolute: `${t.meta.pages.home.title} — ${siteConfig.name}` },
  };
}

export default async function HomePage({ params }: { params: LocaleParams }) {
  const { locale, t } = await getLocaleContext(params);
  const [flavors, articles] = await Promise.all([getFeaturedFlavors(3), getNewsArticles()]);

  const newsItems = articles.map((article) => ({
    slug: article.slug,
    href: localizePath(locale, `${sitePaths.news}/${article.slug}`),
    image: article.image,
    title: article.title[locale],
    body: article.body[locale][0],
    publishedAt: article.publishedAt,
    dateLabel: formatNewsDate(article.publishedAt, locale),
  }));

  return (
    <>
      {/* Hero */}
      <section className="relative flex min-h-dvh items-center overflow-hidden pt-24">
        <div aria-hidden className="absolute inset-0 -z-10">
          <div className="absolute inset-0 bg-gradient-to-br from-secondary/40 via-background/60 to-background/20" />
          <div className="absolute top-20 -left-40 size-96 animate-drift rounded-full bg-primary/20 blur-[120px]" />
          <div className="absolute -right-20 bottom-0 size-96 animate-drift rounded-full bg-leaf/20 blur-[120px] [animation-delay:-9s]" />
        </div>

        <div className="container-page grid items-center gap-10 py-10 lg:grid-cols-2">
          <div>
            <p className="inline-flex animate-in items-center gap-2 rounded-full border border-border bg-card/60 px-4 py-1.5 text-xs font-semibold tracking-widest text-primary uppercase backdrop-blur-md duration-700 fill-mode-both fade-in slide-in-from-bottom-4">
              <span aria-hidden className="size-1.5 animate-pulse rounded-full bg-primary" />
              {t.hero.eyebrow}
            </p>
            <h1 className="mt-6 animate-in text-5xl leading-[1.05] font-semibold tracking-tight delay-100 duration-700 fill-mode-both fade-in slide-in-from-bottom-6 sm:text-6xl lg:text-7xl">
              {t.hero.titleLead}
              <br />
              <span className="text-primary italic">{t.hero.titleAccent}</span>
            </h1>
            <p className="mt-6 max-w-md animate-in text-lg leading-relaxed text-muted-foreground delay-200 duration-700 fill-mode-both fade-in slide-in-from-bottom-6">
              {t.hero.subtitle}
            </p>
            <div className="mt-8 flex animate-in flex-wrap gap-3 delay-300 duration-700 fill-mode-both fade-in slide-in-from-bottom-6">
              <ArrowLink href={localizePath(locale, sitePaths.catalog)} variant="primary">
                {t.hero.ctaCatalog}
              </ArrowLink>
              <ArrowLink href={localizePath(locale, sitePaths.about)} variant="outline" className="bg-card/60 px-6 py-3 backdrop-blur-md">
                {t.hero.ctaAbout}
              </ArrowLink>
            </div>
            {/* Frosted panel so the figures stay legible over the animated background. */}
            <dl className="mt-12 grid max-w-lg animate-in grid-cols-3 divide-x divide-border overflow-hidden rounded-2xl border border-border bg-card/80 shadow-lg shadow-primary/5 backdrop-blur-md delay-500 duration-700 fill-mode-both fade-in slide-in-from-bottom-4">
              {t.hero.stats.map((stat) => (
                <div
                  key={stat.label}
                  className="group relative flex flex-col px-3 py-4 transition-colors duration-300 hover:bg-primary/5 sm:px-5 sm:py-5"
                >
                  <span
                    aria-hidden
                    className="absolute inset-x-0 top-0 h-[3px] origin-left scale-x-0 bg-gradient-to-r from-primary to-leaf transition-transform duration-500 ease-out group-hover:scale-x-100"
                  />
                  <dt className="order-2 mt-1.5 text-xs leading-snug font-medium text-foreground/70 sm:text-[13px]">{stat.label}</dt>
                  <dd className="font-heading text-2xl leading-none font-semibold whitespace-nowrap text-primary sm:text-3xl">
                    {stat.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="relative animate-in delay-150 duration-1000 fill-mode-both fade-in zoom-in-95">
            <div aria-hidden className="absolute inset-0 -z-10 rounded-[3rem] bg-primary/10 blur-3xl" />
            <div className="animate-float overflow-hidden rounded-[2.5rem] border border-border bg-card/40 backdrop-blur-sm">
              <Image
                src="/images/brand/hero.jpg"
                alt={t.hero.imageAlt}
                width={1376}
                height={768}
                priority
                sizes="(min-width: 1024px) 608px, 100vw"
                className="aspect-[16/12] w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Why JASMÍN */}
      <section className="container-page py-20">
        <SectionHeading eyebrow={t.features.eyebrow} title={t.features.title} description={t.features.subtitle} />
        <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {t.features.items.map((feature, index) => (
            <IconCard key={feature.title} icon={FEATURE_ICONS[index]} index={index} {...feature} />
          ))}
        </ul>
      </section>

      <RefreshBanner t={t.refresh} />

      {/* Flavour line-up */}
      <section className="bg-secondary/30 py-20">
        <div className="container-page">
          <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
            <SectionHeading eyebrow={t.showcase.eyebrow} title={t.showcase.title} description={t.showcase.subtitle} />
            <ArrowLink href={localizePath(locale, sitePaths.catalog)} variant="outline" className="shrink-0">
              {t.showcase.viewAll}
            </ArrowLink>
          </div>
          <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {flavors.map((flavor, index) => (
              <FlavorCard key={flavor.slug} flavor={flavor} locale={locale} labels={t.catalog} index={index} />
            ))}
          </ul>
        </div>
      </section>

      <FreshGallery t={t.fresh} />

      {/* News */}
      <section className="container-page py-20">
        <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
          <SectionHeading eyebrow={t.news.eyebrow} title={t.news.title} description={t.news.subtitle} />
          <ArrowLink href={localizePath(locale, sitePaths.news)} variant="outline" className="shrink-0">
            {t.news.all}
          </ArrowLink>
        </div>
        <NewsShowcase items={newsItems} readMoreLabel={t.news.readMore} listLabel={t.news.latest} />
      </section>

      {/* About teaser */}
      <section className="container-page py-20">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div className="reveal overflow-hidden rounded-[2.5rem] border border-border">
            <Image
              src="/images/products/pomegranate.jpg"
              alt={t.about.teaserImageAlt}
              width={1600}
              height={1600}
              sizes="(min-width: 1024px) 608px, 100vw"
              className="aspect-[4/3] w-full object-cover"
            />
          </div>
          <div>
            <SectionHeading eyebrow={t.about.eyebrow} title={t.about.title} />
            <p className="reveal mt-5 text-lg leading-relaxed text-muted-foreground">{t.about.lead}</p>
            <p className="reveal mt-4 leading-relaxed text-foreground/80">{t.about.paragraphs[1]}</p>
            <ArrowLink href={localizePath(locale, sitePaths.about)} className="reveal mt-7">
              {t.nav.about}
            </ArrowLink>
          </div>
        </div>
      </section>

      <ContactCta locale={locale} t={t} />
    </>
  );
}
