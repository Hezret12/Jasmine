import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRightIcon,
  FactoryIcon,
  GiftIcon,
  LeafIcon,
  MapPinIcon,
  PhoneIcon,
  ShieldCheckIcon,
  SnowflakeIcon,
  SparklesIcon,
  StoreIcon,
  TruckIcon,
} from "lucide-react";

import { siteConfig, sitePaths } from "@/config/site";
import { localizePath } from "@/i18n/config";
import { getLocaleContext, type LocaleParams } from "@/i18n";
import { toTelHref } from "@/lib/format";
import { buildPageMetadata } from "@/lib/seo";
import { getFlavors } from "@/features/catalog/api";
import { getNewsArticles } from "@/features/news/api";
import { formatNewsDate } from "@/features/news/utils";
import { ArrowLink } from "@/components/site/ArrowLink";
import { HeroWave, WaveLines } from "@/components/site/decor";
import { FlavorShowcase } from "@/components/site/FlavorShowcase";
import { NewsShowcase } from "@/components/site/NewsShowcase";
import { SectionHeading } from "@/components/site/SectionHeading";

const FEATURE_ICONS = [LeafIcon, SnowflakeIcon, ShieldCheckIcon, SparklesIcon];
const OFFER_ICONS = [TruckIcon, MapPinIcon, StoreIcon, GiftIcon];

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
  const [flavors, articles] = await Promise.all([getFlavors(), getNewsArticles()]);
  // The catalog lists flavours in launch order, so the last one is the newest.
  const newest = flavors.at(-1);
  const catalogHref = localizePath(locale, sitePaths.catalog);
  const aboutHref = localizePath(locale, sitePaths.aboutUs);
  const contactsHref = localizePath(locale, sitePaths.contacts);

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
      {/* Hero — a photo panel that stays dark in both themes, so its colours are fixed. */}
      <section className="px-2.5 pt-[4.25rem] sm:px-4">
        <div className="relative isolate flex min-h-[calc(100dvh-5.5rem)] items-center overflow-hidden rounded-[1.75rem] bg-[#0b2230] text-white sm:rounded-[2.25rem] lg:min-h-[680px]">
          <Image
            src="/images/factory/complex.jpg"
            alt={t.hero.imageAlt}
            fill
            priority
            sizes="100vw"
            className="-z-10 object-cover object-[70%_center]"
          />
          <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-r from-[#0b2230] via-[#0b2230]/85 to-[#0b2230]/10" />
          <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-t from-[#0b2230]/80 via-transparent to-[#0b2230]/30" />

          <div className="container-page relative py-14 pb-28 lg:py-20 lg:pb-32">
            <div className="max-w-2xl">
              <p className="inline-flex animate-in items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-[11px] font-semibold tracking-[0.16em] text-[#5fd4d4] uppercase backdrop-blur-md duration-700 fill-mode-both fade-in slide-in-from-bottom-4">
                <FactoryIcon aria-hidden className="size-3.5" />
                {t.hero.eyebrow}
              </p>
              <h1 className="mt-6 animate-in text-4xl leading-[1.06] font-bold tracking-tight text-balance delay-100 duration-700 fill-mode-both fade-in slide-in-from-bottom-6 sm:text-5xl lg:text-[4rem]">
                <span className="whitespace-nowrap">{t.hero.titleLead}</span> <br className="hidden sm:block" />
                <span className="text-[#5fd4d4]">{t.hero.titleAccent}</span>
              </h1>
              <p className="mt-6 max-w-xl animate-in text-base leading-relaxed text-white/80 delay-200 duration-700 fill-mode-both fade-in slide-in-from-bottom-6 sm:text-lg">
                {t.hero.subtitle}
              </p>
              <div className="mt-8 flex animate-in flex-wrap gap-3 delay-300 duration-700 fill-mode-both fade-in slide-in-from-bottom-6">
                <Link
                  href={aboutHref}
                  className="group inline-flex h-12 items-center gap-2 rounded-full bg-[#46c8c8] px-6 text-sm font-bold text-[#0b2230] shadow-lg shadow-[#46c8c8]/25 transition-[gap,background-color] outline-none hover:gap-3 hover:bg-[#5fd4d4] focus-visible:ring-[3px] focus-visible:ring-white/60"
                >
                  {t.hero.ctaAbout}
                  <ArrowRightIcon aria-hidden className="size-4" />
                </Link>
                <Link
                  href={catalogHref}
                  className="inline-flex h-12 items-center rounded-full border border-white/30 px-6 text-sm font-bold text-white transition-colors outline-none hover:bg-white/10 focus-visible:ring-[3px] focus-visible:ring-white/60"
                >
                  {t.hero.ctaCatalog}
                </Link>
              </div>
              <dl className="mt-10 grid max-w-lg animate-in grid-cols-3 gap-2.5 delay-500 duration-700 fill-mode-both fade-in slide-in-from-bottom-4 sm:gap-3">
                {t.hero.stats.map((stat) => (
                  <div key={stat.label} className="flex flex-col rounded-2xl border border-white/12 bg-white/[0.07] px-3.5 py-3 backdrop-blur-md sm:px-4">
                    <dt className="order-2 mt-1 text-[11px] leading-snug text-white/70 sm:text-xs">{stat.label}</dt>
                    <dd className="text-xl font-bold text-[#5fd4d4] tabular-nums sm:text-2xl">{stat.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>

          {newest && (
            <Link
              href={`${catalogHref}#${newest.slug}`}
              className="absolute right-6 bottom-24 hidden w-44 animate-float rounded-2xl border border-white/15 bg-white/10 p-2 shadow-2xl backdrop-blur-md transition-colors outline-none hover:bg-white/15 focus-visible:ring-[3px] focus-visible:ring-white/60 lg:block xl:right-12"
            >
              <span className="relative block aspect-[4/5] overflow-hidden rounded-xl bg-[#070d12]">
                <Image src={newest.image} alt="" fill sizes="176px" className="object-cover" />
              </span>
              <span className="block px-1.5 pt-2.5 pb-1">
                <span className="block text-[10px] font-bold tracking-[0.16em] text-[#5fd4d4] uppercase">
                  {siteConfig.brand} · {t.hero.newFlavor}
                </span>
                <span className="mt-0.5 block font-heading text-base font-bold">{newest.name}</span>
              </span>
            </Link>
          )}

          <HeroWave />
        </div>
      </section>

      {/* 01 — Producer */}
      <section className="container-page py-16 lg:py-24">
        <div className="reveal grid gap-10 overflow-hidden rounded-[2rem] border border-border bg-card p-6 shadow-card sm:p-10 lg:grid-cols-2 lg:gap-14 lg:p-14">
          <div className="flex flex-col">
            <SectionHeading number={1} eyebrow={t.producer.eyebrow} title={t.producer.title} description={t.producer.lead} />
            <ol className="mt-8 grid gap-3 sm:grid-cols-2">
              {t.about.process.slice(0, 4).map((step, index) => (
                <li key={step.title} className="rounded-2xl border border-border bg-background/60 p-5 transition-colors hover:border-primary/40">
                  <span className="text-xs font-bold text-primary tabular-nums">{String(index + 1).padStart(2, "0")}</span>
                  <h3 className="mt-2 text-base font-bold">{step.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{step.description}</p>
                </li>
              ))}
            </ol>
            <ArrowLink href={aboutHref} className="mt-8">
              {t.producer.more}
            </ArrowLink>
          </div>
          <div className="relative min-h-[320px] overflow-hidden rounded-[1.5rem] bg-muted">
            <Image
              src="/images/factory/bottling-line.jpg"
              alt={t.producer.imageAlt}
              fill
              sizes="(min-width: 1280px) 560px, (min-width: 1024px) 45vw, 100vw"
              className="object-cover"
            />
          </div>
        </div>
      </section>

      {/* 02 — Products */}
      <section className="container-page py-16 lg:py-20">
        <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
          <SectionHeading number={2} eyebrow={t.showcase.eyebrow} title={t.showcase.title} description={t.showcase.subtitle} />
          <ArrowLink href={catalogHref} variant="outline" className="shrink-0">
            {t.showcase.viewAll}
          </ArrowLink>
        </div>
        <FlavorShowcase flavors={flavors} locale={locale} labels={t.catalog} listLabel={t.showcase.listLabel} />
      </section>

      {/* 03 — Advantages */}
      <section className="container-page py-16 lg:py-20">
        <SectionHeading number={3} eyebrow={t.features.eyebrow} title={t.features.title} description={t.features.subtitle} />
        <div className="mt-12 grid gap-4 lg:grid-cols-[1fr_1.2fr] lg:gap-5">
          <div className="reveal relative isolate flex min-h-[300px] flex-col justify-between overflow-hidden rounded-[1.75rem] bg-gradient-to-br from-[#0f3346] to-[#0b2230] p-8 pb-16 text-white shadow-lg sm:p-10 sm:pb-16">
            <div aria-hidden className="absolute -top-24 -right-24 -z-10 size-72 rounded-full bg-[#46c8c8]/20 blur-3xl" />
            <p className="text-xs font-bold tracking-[0.2em] text-[#5fd4d4] uppercase">{t.features.standardLabel}</p>
            <div>
              <p className="font-heading text-7xl leading-none font-bold text-[#5fd4d4] sm:text-8xl">{t.features.standardValue}</p>
              <p className="mt-4 max-w-sm text-lg leading-relaxed text-white/80">{t.features.standardText}</p>
            </div>
            <WaveLines className="text-[#46c8c8]" />
          </div>
          <ul className="grid gap-4 sm:grid-cols-2">
            {t.features.items.map((feature, index) => {
              const Icon = FEATURE_ICONS[index];
              return (
                <li
                  key={feature.title}
                  style={{ "--i": index } as React.CSSProperties}
                  className="group reveal relative overflow-hidden rounded-[1.5rem] border border-border bg-card p-6 pb-14 shadow-card transition-[translate,box-shadow,border-color] duration-500 hover:-translate-y-1 hover:border-primary/40 hover:shadow-lg"
                >
                  <div className="flex items-center gap-3">
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                      <Icon aria-hidden className="size-5" />
                    </span>
                    <h3 className="text-base leading-snug font-bold">{feature.title}</h3>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{feature.description}</p>
                  <WaveLines />
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* 04 — Offer */}
      <section className="container-page py-16 lg:py-20">
        <SectionHeading number={4} eyebrow={t.offer.eyebrow} title={t.offer.title} description={t.offer.subtitle} />
        <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {t.offer.items.map((item, index) => {
            const Icon = OFFER_ICONS[index];
            return (
              <li
                key={item.title}
                style={{ "--i": index } as React.CSSProperties}
                className="group reveal relative flex flex-col overflow-hidden rounded-[1.5rem] border border-border bg-card p-6 pb-14 shadow-card transition-[translate,box-shadow,border-color] duration-500 hover:-translate-y-1 hover:border-primary/40 hover:shadow-lg"
              >
                <div className="flex items-start gap-3">
                  <Icon aria-hidden className="mt-0.5 size-5 shrink-0 text-primary" />
                  <h3 className="text-base leading-snug font-bold">{item.title}</h3>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{item.description}</p>
                <span aria-hidden className="mt-auto pt-6 font-heading text-5xl leading-none font-bold text-primary/80 tabular-nums">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <WaveLines />
              </li>
            );
          })}
        </ul>

        <div className="reveal relative isolate mt-5 flex flex-col justify-between gap-8 overflow-hidden rounded-[1.75rem] bg-gradient-to-r from-[#0b2230] via-[#0f3a48] to-[#17999c] p-8 pb-16 text-white shadow-lg sm:p-12 sm:pb-16 lg:flex-row lg:items-center">
          <div className="max-w-xl">
            <h2 className="text-3xl leading-tight font-bold tracking-tight sm:text-4xl">{t.offer.partnerTitle}</h2>
            <p className="mt-3 text-base leading-relaxed text-white/80 sm:text-lg">{t.offer.partnerText}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href={`${contactsHref}#contact-form`}
              className="inline-flex h-12 items-center gap-2 rounded-full bg-[#46c8c8] px-6 text-sm font-bold text-[#0b2230] transition-[gap,background-color] outline-none hover:gap-3 hover:bg-[#5fd4d4] focus-visible:ring-[3px] focus-visible:ring-white/60"
            >
              {t.offer.partnerCta}
              <ArrowRightIcon aria-hidden className="size-4" />
            </Link>
            <a
              href={toTelHref(siteConfig.contact.phone)}
              className="inline-flex h-12 items-center gap-2 rounded-full border border-white/35 px-6 text-sm font-bold whitespace-nowrap text-white transition-colors outline-none hover:bg-white/10 focus-visible:ring-[3px] focus-visible:ring-white/60"
            >
              <PhoneIcon aria-hidden className="size-4" />
              {siteConfig.contact.phone}
            </a>
          </div>
          <WaveLines className="text-white/60" />
        </div>
      </section>

      {/* News */}
      <section className="container-page py-16 lg:py-20">
        <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
          <SectionHeading eyebrow={t.news.eyebrow} title={t.news.title} description={t.news.subtitle} />
          <ArrowLink href={localizePath(locale, sitePaths.news)} variant="outline" className="shrink-0">
            {t.news.all}
          </ArrowLink>
        </div>
        <NewsShowcase items={newsItems} readMoreLabel={t.news.readMore} listLabel={t.news.latest} />
      </section>
    </>
  );
}
