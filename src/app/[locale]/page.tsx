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
import { ArrowLink } from "@/components/site/ArrowLink";
import { CountUpValue, WaveLines } from "@/components/site/decor";
import { FlavorTiles } from "@/components/site/FlavorTiles";
import { PhotoHero } from "@/components/site/PhotoHero";
import { NewsHeadline, NewsLeadCard } from "@/components/site/NewsCard";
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
  const catalogHref = localizePath(locale, sitePaths.catalog);
  const aboutHref = localizePath(locale, sitePaths.aboutUs);
  const contactsHref = localizePath(locale, sitePaths.contacts);

  const [leadArticle, ...moreArticles] = articles;

  return (
    <>
      {/* Hero — split photo hero (see PhotoHero for how it adapts to the theme). */}
      <PhotoHero
        image="/images/factory/complex.jpg"
        imageAlt={t.hero.imageAlt}
        imageClassName="object-[70%_center]"
        className="lg:min-h-[640px]"
      >
        <p
          style={{ "--d": 150 } as React.CSSProperties}
          className="inline-flex animate-rise items-center gap-2 rounded-full border border-[var(--hero-line)] bg-[var(--hero-chip)] px-3.5 py-1.5 text-[11px] font-semibold tracking-[0.16em] text-[var(--hero-accent)] uppercase backdrop-blur-md"
        >
          <FactoryIcon aria-hidden className="size-3.5" />
          {t.hero.eyebrow}
        </p>
        <h1
          style={{ "--d": 260 } as React.CSSProperties}
          className="mt-5 animate-rise text-[2rem] leading-[1.08] font-bold tracking-tight text-balance sm:mt-6 sm:text-5xl xl:text-[3.5rem]"
        >
          <span className="sm:whitespace-nowrap">{t.hero.titleLead}</span> <br className="hidden sm:block" />
          <span className="text-[var(--hero-accent)]">{t.hero.titleAccent}</span>
        </h1>
        <p
          style={{ "--d": 400 } as React.CSSProperties}
          className="mt-5 max-w-xl animate-rise text-base leading-relaxed text-[var(--hero-soft)] sm:mt-6 sm:text-lg"
        >
          {t.hero.subtitle}
        </p>
        <div style={{ "--d": 540 } as React.CSSProperties} className="mt-7 flex animate-rise flex-col gap-3 min-[420px]:flex-row min-[420px]:flex-wrap sm:mt-8">
          <Link
            href={aboutHref}
            className="group inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[var(--hero-cta)] px-6 text-sm font-bold text-[var(--hero-cta-ink)] shadow-lg shadow-[#46c8c8]/25 transition-[gap,background-color] outline-none hover:gap-3 hover:bg-[var(--hero-cta-hover)] focus-visible:ring-[3px] focus-visible:ring-[var(--hero-ring)]"
          >
            {t.hero.ctaAbout}
            <ArrowRightIcon aria-hidden className="size-4" />
          </Link>
          <Link
            href={catalogHref}
            className="inline-flex h-12 items-center justify-center rounded-full border border-[var(--hero-line)] bg-[var(--hero-chip)] px-6 text-sm font-bold backdrop-blur-md transition-colors outline-none hover:border-[var(--hero-accent)] focus-visible:ring-[3px] focus-visible:ring-[var(--hero-ring)]"
          >
            {t.hero.ctaCatalog}
          </Link>
        </div>
        <dl className="mt-8 grid max-w-lg grid-cols-3 gap-2 sm:mt-10 sm:gap-3">
          {t.hero.stats.map((stat, index) => (
            <div
              key={stat.label}
              style={{ "--d": 680 + index * 110 } as React.CSSProperties}
              className="flex animate-rise flex-col rounded-2xl border border-[var(--hero-line)] bg-[var(--hero-chip)] px-3.5 py-3 backdrop-blur-md sm:px-4"
            >
              <dt className="order-2 mt-1 text-[11px] leading-snug text-[var(--hero-soft)] sm:text-xs">{stat.label}</dt>
              <dd className="text-xl font-bold text-[var(--hero-accent)] tabular-nums sm:text-2xl">{stat.value}</dd>
            </div>
          ))}
        </dl>
      </PhotoHero>

      {/* 01 — Producer: editorial layout — framed photo with a curtain reveal, numbered steps with hairlines. */}
      <section className="container-page py-20 lg:py-28">
        <div className="grid items-center gap-14 lg:grid-cols-[1fr_1.05fr] lg:gap-20">
          <div className="reveal relative mx-auto w-full max-w-xl lg:max-w-none">
            {/* Offset hairline frame behind the photo. */}
            <div aria-hidden className="absolute inset-0 translate-x-4 translate-y-4 rounded-[2rem] border border-primary/30 sm:translate-x-6 sm:translate-y-6" />
            <div className="lux-curtain relative aspect-[4/5] overflow-hidden rounded-[2rem] bg-muted shadow-2xl sm:aspect-[5/5.4]">
              <Image
                src="/images/factory/bottling-line.jpg"
                alt={t.producer.imageAlt}
                fill
                sizes="(min-width: 1280px) 560px, (min-width: 1024px) 46vw, 100vw"
                className="lux-settle object-cover"
              />
              <div aria-hidden className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/55 to-transparent" />
              <div className="absolute inset-x-4 bottom-4 flex items-center gap-3 rounded-2xl border border-white/20 bg-white/10 p-3.5 text-white backdrop-blur-md sm:inset-x-5 sm:bottom-5 sm:p-4">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white/15">
                  <FactoryIcon aria-hidden className="size-5" />
                </span>
                <span className="min-w-0">
                  <span className="block text-[10px] font-bold tracking-[0.2em] text-white/70 uppercase">{t.producer.badgeLabel}</span>
                  <span className="block truncate font-heading text-base font-bold">{t.producer.badgeTitle}</span>
                </span>
              </div>
            </div>
            {/* Floating founding-year card. */}
            <div className="absolute top-8 -right-3 hidden animate-float rounded-2xl border border-border bg-card px-5 py-4 shadow-xl sm:block lg:-right-8">
              <p className="font-heading text-3xl leading-none font-bold text-primary tabular-nums">{t.hero.stats[0]?.value}</p>
              <p className="mt-1.5 text-xs text-muted-foreground">{t.hero.stats[0]?.label}</p>
            </div>
          </div>

          <div>
            <SectionHeading number={1} eyebrow={t.producer.eyebrow} title={t.producer.title} description={t.producer.lead} />
            <ol className="mt-10 rounded-[1.5rem] border border-border bg-card px-5 shadow-card sm:px-7">
              {t.about.process.slice(0, 4).map((step, index) => (
                <li
                  key={step.title}
                  style={{ "--i": index } as React.CSSProperties}
                  className="group reveal relative grid grid-cols-[3.25rem_1fr] gap-x-4 border-b border-border py-5 last:border-b-0 sm:grid-cols-[4rem_1fr] sm:py-6"
                >
                  <span
                    aria-hidden
                    className="font-heading text-3xl leading-none font-light text-primary/60 tabular-nums transition-colors duration-500 group-hover:text-primary sm:text-4xl"
                  >
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div>
                    <h3 className="text-lg leading-snug font-bold transition-colors duration-300 group-hover:text-primary">{step.title}</h3>
                    <p className="mt-1.5 max-w-md text-sm leading-relaxed text-muted-foreground">{step.description}</p>
                  </div>
                  {/* Accent hairline that draws over the divider on hover. */}
                  <span
                    aria-hidden
                    className="absolute -bottom-px left-0 h-px w-full origin-left scale-x-0 bg-primary transition-transform duration-700 ease-out group-hover:scale-x-100"
                  />
                </li>
              ))}
            </ol>
            <ArrowLink href={aboutHref} className="mt-8">
              {t.producer.more}
            </ArrowLink>
          </div>
        </div>
      </section>

      {/* 02 — Products */}
      <section className="container-page py-16 lg:py-20">
        <SectionHeading number={2} eyebrow={t.showcase.eyebrow} title={t.showcase.title} description={t.showcase.subtitle} />
        <FlavorTiles
          flavors={flavors}
          locale={locale}
          catalogHref={catalogHref}
          labels={t.catalog}
          showcase={t.showcase}
        />
      </section>

      {/* 03 — Advantages */}
      <section className="container-page py-16 lg:py-24">
        <SectionHeading number={3} eyebrow={t.features.eyebrow} title={t.features.title} description={t.features.subtitle} />
        <div className="mt-12 grid grid-cols-1 gap-4 lg:grid-cols-[1fr_1.2fr] lg:gap-5">
          {/* Signature card: counting figure, slow light sweep, drifting water. */}
          <div className="reveal relative isolate flex min-h-[340px] flex-col justify-between overflow-hidden rounded-[1.75rem] bg-gradient-to-br from-[#103a4f] via-[#0c2b3b] to-[#081c27] p-8 pb-20 text-white shadow-2xl ring-1 ring-white/10 sm:p-10 sm:pb-20">
            <div aria-hidden className="absolute -inset-1/2 -z-10 animate-lux-sheen bg-[conic-gradient(from_0deg,transparent_0deg,transparent_250deg,rgba(95,212,212,0.18)_300deg,transparent_340deg)]" />
            <div aria-hidden className="absolute -top-24 -right-24 -z-10 size-72 rounded-full bg-[#46c8c8]/20 blur-3xl" />
            <div className="flex items-center justify-between gap-4">
              <p className="text-xs font-bold tracking-[0.22em] text-[#5fd4d4] uppercase">{t.features.standardLabel}</p>
              <span aria-hidden className="h-px flex-1 bg-gradient-to-r from-[#5fd4d4]/50 to-transparent" />
            </div>
            <div>
              <p className="font-heading text-7xl leading-none font-bold tracking-tight text-[#5fd4d4] tabular-nums sm:text-8xl lg:text-[7rem]">
                <CountUpValue value={t.features.standardValue} />
              </p>
              <p className="mt-5 max-w-sm text-lg leading-relaxed text-white/80">{t.features.standardText}</p>
            </div>
            <WaveLines animated className="text-[#46c8c8]" />
          </div>

          <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {t.features.items.map((feature, index) => {
              const Icon = FEATURE_ICONS[index];
              return (
                <li
                  key={feature.title}
                  style={{ "--i": index } as React.CSSProperties}
                  className="group reveal relative isolate flex flex-col overflow-hidden rounded-[1.5rem] border border-border bg-card p-7 shadow-card transition-[translate,box-shadow,border-color] duration-500 ease-out hover:-translate-y-1 hover:border-primary/35 hover:shadow-xl"
                >
                  <span
                    aria-hidden
                    className="absolute -top-20 -right-20 -z-10 size-48 rounded-full bg-primary/15 opacity-0 blur-2xl transition-opacity duration-700 group-hover:opacity-100"
                  />
                  <div className="flex items-start justify-between gap-4">
                    <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-primary/10 text-primary ring-1 ring-primary/15 transition-[background-color,color,rotate] duration-500 group-hover:-rotate-6 group-hover:bg-primary group-hover:text-primary-foreground">
                      <Icon aria-hidden className="size-[22px]" />
                    </span>
                    <span aria-hidden className="text-xs font-semibold text-muted-foreground/70 tabular-nums">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                  </div>
                  <h3 className="mt-6 text-lg leading-snug font-bold">{feature.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{feature.description}</p>
                  <span
                    aria-hidden
                    className="absolute inset-x-0 bottom-0 h-[3px] origin-left scale-x-0 bg-gradient-to-r from-primary to-[#46c8c8] transition-transform duration-500 ease-out group-hover:scale-x-100"
                  />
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
        {leadArticle && (
          <div className="mt-12 grid grid-cols-1 gap-4 lg:grid-cols-[1.35fr_1fr] lg:gap-5">
            <NewsLeadCard article={leadArticle} locale={locale} labels={t.news} className="reveal" />
            <ul aria-label={t.news.latest} className="grid grid-cols-1 content-start gap-3 lg:gap-4">
              {moreArticles.slice(0, 3).map((article, index) => (
                <NewsHeadline key={article.slug} article={article} locale={locale} labels={t.news} index={index} />
              ))}
            </ul>
          </div>
        )}
      </section>
    </>
  );
}
