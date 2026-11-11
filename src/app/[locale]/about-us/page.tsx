import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRightIcon,
  BadgeCheckIcon,
  BoxIcon,
  BriefcaseIcon,
  HeartIcon,
  LeafIcon,
  ShieldCheckIcon,
  SnowflakeIcon,
  TruckIcon,
  UsersIcon,
} from "lucide-react";

import { sitePaths } from "@/config/site";
import { localizePath } from "@/i18n/config";
import { getLocaleContext, type LocaleParams } from "@/i18n";
import { breadcrumbJsonLd, buildPageMetadata } from "@/lib/seo";
import { getVacancies } from "@/features/careers/api";
import { JsonLd } from "@/components/shared/JsonLd";
import { CountUpValue, WaveLines } from "@/components/site/decor";
import { PhotoHero } from "@/components/site/PhotoHero";
import { SectionHeading } from "@/components/site/SectionHeading";
import { FactoryGallery } from "@/components/site/sections";

const PROCESS_ICONS = [LeafIcon, SnowflakeIcon, BoxIcon, ShieldCheckIcon, TruckIcon];
const VALUE_ICONS = [HeartIcon, BadgeCheckIcon, UsersIcon];

export async function generateMetadata({ params }: { params: LocaleParams }): Promise<Metadata> {
  const { locale, t } = await getLocaleContext(params);
  return buildPageMetadata({ locale, path: sitePaths.aboutUs, ...t.meta.pages.aboutUs });
}

export default async function AboutUsPage({ params }: { params: LocaleParams }) {
  const { locale, t } = await getLocaleContext(params);
  const [intro, ...paragraphs] = t.about.paragraphs;
  // Figures shown as badges on the hero photo: production monitoring and distribution regions.
  const heroStats = { monitoring: t.about.stats[2], regions: t.about.stats[0] };
  const openPositions = (await getVacancies()).length;
  const careersHref = localizePath(locale, sitePaths.careers);

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd(locale, [
          { name: t.nav.home, path: sitePaths.home },
          { name: t.nav.aboutUs, path: sitePaths.aboutUs },
        ])}
      />

      <PhotoHero
        image="/images/factory/warehouse.jpg"
        imageAlt={t.aboutUs.imageAlt}
        className="lg:min-h-[600px]"
        overlay={
          <div className="absolute inset-x-3 bottom-3 flex flex-wrap gap-2 sm:inset-x-4 sm:bottom-4 sm:gap-3">
            {[heroStats.monitoring, heroStats.regions].filter(Boolean).map((stat, index) => (
              <div
                key={stat!.label}
                style={{ "--d": 700 + index * 150 } as React.CSSProperties}
                className="flex animate-rise items-center gap-3 rounded-2xl border border-white/25 bg-white/15 px-3.5 py-2.5 text-white shadow-lg backdrop-blur-md sm:px-4 sm:py-3"
              >
                <span className="font-heading text-xl leading-none font-bold sm:text-2xl">{stat!.value}</span>
                <span className="max-w-28 text-[11px] leading-tight text-white/85 sm:text-xs">{stat!.label}</span>
              </div>
            ))}
          </div>
        }
      >
        <SectionHeading
          as="h1"
          number={1}
          eyebrow={t.aboutUs.eyebrow}
          title={t.aboutUs.title}
          description={t.aboutUs.lead}
          inverted
          className="animate-rise [--d:180]"
        />
        <Link
          href={localizePath(locale, sitePaths.catalog)}
          style={{ "--d": 420 } as React.CSSProperties}
          className="mt-8 inline-flex h-12 animate-rise items-center gap-2 rounded-full bg-[var(--hero-cta)] px-6 text-sm font-bold text-[var(--hero-cta-ink)] shadow-lg shadow-aqua/25 transition-[gap,background-color] outline-none hover:gap-3 hover:bg-[var(--hero-cta-hover)] focus-visible:ring-[3px] focus-visible:ring-[var(--hero-ring)]"
        >
          {t.aboutUs.cta}
          <ArrowRightIcon aria-hidden className="size-4" />
        </Link>
      </PhotoHero>

      {/* Story */}
      <section className="container-page py-16 lg:py-24">
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-14">
          <div className="reveal relative">
            <div aria-hidden className="absolute inset-0 -translate-x-4 translate-y-4 rounded-[2rem] border border-primary/30 sm:-translate-x-6 sm:translate-y-6" />
            <div className="lux-curtain relative aspect-[4/3] overflow-hidden rounded-[2rem] bg-muted shadow-2xl">
              <Image
                src="/images/factory/bottling-line.jpg"
                alt={t.about.imageAlt}
                fill
                sizes="(min-width: 1280px) 590px, (min-width: 1024px) 48vw, 100vw"
                className="lux-settle object-cover"
              />
            </div>
          </div>
          <div className="reveal">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">{t.about.title}</h2>
            <p className="mt-6 border-l-2 border-primary pl-5 text-lg leading-relaxed text-foreground/90">{intro}</p>
            {paragraphs.map((paragraph) => (
              <p key={paragraph} className="mt-4 leading-relaxed text-muted-foreground">
                {paragraph}
              </p>
            ))}
          </div>
        </div>
      </section>

      {/* Values: key figures and the three values the company stands for. */}
      <section className="container-page py-16 lg:py-24">
        <h2 className="reveal text-3xl font-bold tracking-tight sm:text-4xl">{t.aboutUs.valuesTitle}</h2>

        <dl className="reveal mt-10 grid grid-cols-2 gap-y-8 rounded-[1.75rem] border border-border bg-card px-6 py-9 shadow-card lg:grid-cols-4 lg:divide-x lg:divide-border">
          {t.about.stats.map((stat) => (
            <div key={stat.label} className="flex flex-col items-center px-4 text-center">
              <dt className="order-2 mt-2 text-sm text-muted-foreground">{stat.label}</dt>
              <dd className="font-heading text-3xl font-bold whitespace-nowrap text-primary tabular-nums sm:text-5xl">
                <CountUpValue value={stat.value} />
              </dd>
            </div>
          ))}
        </dl>

        <ul className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3 lg:mt-5 lg:gap-5">
          {t.aboutUs.values.map((value, index) => {
            const Icon = VALUE_ICONS[index] ?? HeartIcon;
            return (
              <li
                key={value.title}
                style={{ "--i": index } as React.CSSProperties}
                className="group reveal relative overflow-hidden rounded-[1.5rem] border border-border bg-card p-7 pb-16 shadow-card transition-[translate,box-shadow,border-color] duration-500 hover:-translate-y-1 hover:border-primary/40 hover:shadow-lg"
              >
                <div className="flex items-center gap-3">
                  <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-primary/10 text-primary ring-1 ring-primary/15 transition-[background-color,color,rotate] duration-500 group-hover:-rotate-6 group-hover:bg-primary group-hover:text-primary-foreground">
                    <Icon aria-hidden className="size-5" />
                  </span>
                  <h3 className="text-lg font-bold">{value.title}</h3>
                </div>
                <p className="mt-3 leading-relaxed text-muted-foreground">{value.description}</p>
                <WaveLines />
              </li>
            );
          })}
        </ul>
      </section>

      {/* Process timeline */}
      <section className="container-page py-16 lg:py-24">
        <SectionHeading number={2} eyebrow={t.about.processEyebrow} title={t.about.processTitle} />
        <ol className="reveal relative mt-12 grid gap-10 rounded-[1.75rem] border border-border bg-card p-6 shadow-card sm:grid-cols-2 sm:p-8 lg:grid-cols-5 lg:gap-6 lg:px-6 lg:py-10">
          <span aria-hidden className="lux-draw absolute top-[4.25rem] right-[10%] left-[10%] hidden h-px bg-gradient-to-r from-primary/20 via-primary to-primary/20 lg:block" />
          {t.about.process.map((step, index) => {
            const Icon = PROCESS_ICONS[index] ?? LeafIcon;
            return (
              <li key={step.title} style={{ "--i": index } as React.CSSProperties} className="reveal relative flex flex-col items-center text-center">
                <span className="relative grid size-14 place-items-center rounded-full border border-primary/40 bg-card text-primary shadow-md">
                  <Icon aria-hidden className="size-6" />
                  <span className="absolute -top-1 -right-1 grid size-5 place-items-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground">
                    {index + 1}
                  </span>
                </span>
                <h3 className="mt-5 text-base font-bold">{step.title}</h3>
                <p className="mt-2 max-w-60 text-sm leading-relaxed text-muted-foreground">{step.description}</p>
              </li>
            );
          })}
        </ol>
      </section>

      <FactoryGallery t={t.gallery} />

      {/* Join our team — the open-position count comes from the vacancies; with none open it invites a CV instead. */}
      <section aria-labelledby="join-us" className="container-page pt-4 pb-20 lg:pb-24">
        <div className="reveal relative isolate flex flex-col justify-between gap-8 overflow-hidden rounded-[1.75rem] bg-gradient-to-r from-navy via-[#0f3a48] to-teal p-8 pb-16 text-white shadow-lg sm:p-12 sm:pb-16 lg:flex-row lg:items-center">
          <div className="max-w-xl">
            <p className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold text-aqua">
              <BriefcaseIcon aria-hidden className="size-3.5" />
              {t.careers.join.openLabel}: <span className="tabular-nums">{openPositions}</span>
            </p>
            <h2 id="join-us" className="mt-4 text-3xl leading-tight font-bold tracking-tight sm:text-4xl">
              {t.careers.join.title}
            </h2>
            <p className="mt-3 text-base leading-relaxed text-white/80 sm:text-lg">{t.careers.join.text}</p>
          </div>
          <Link
            href={openPositions > 0 ? careersHref : `${careersHref}#apply`}
            className="inline-flex h-12 w-fit shrink-0 items-center gap-2 rounded-full bg-aqua px-6 text-sm font-bold text-navy transition-[gap,background-color] outline-none hover:gap-3 hover:bg-aqua-soft focus-visible:ring-[3px] focus-visible:ring-white/60"
          >
            {openPositions > 0 ? t.careers.join.cta : t.careers.join.ctaGeneral}
            <ArrowRightIcon aria-hidden className="size-4" />
          </Link>
          <WaveLines className="text-white/60" />
        </div>
      </section>
    </>
  );
}
