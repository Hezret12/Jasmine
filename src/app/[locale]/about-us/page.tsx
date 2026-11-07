import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRightIcon,
  BadgeCheckIcon,
  BoxIcon,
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
import { JsonLd } from "@/components/shared/JsonLd";
import { HeroWave, WaveLines } from "@/components/site/decor";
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

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd(locale, [
          { name: t.nav.home, path: sitePaths.home },
          { name: t.nav.aboutUs, path: sitePaths.aboutUs },
        ])}
      />

      {/* Hero panel — always dark, like the home hero. */}
      <section className="px-2.5 pt-[4.25rem] sm:px-4">
        <div className="relative isolate flex min-h-[460px] items-center overflow-hidden rounded-[1.75rem] bg-[#0b2230] text-white sm:rounded-[2.25rem] lg:min-h-[520px]">
          <Image src="/images/factory/warehouse.jpg" alt={t.aboutUs.imageAlt} fill priority sizes="100vw" className="-z-10 object-cover" />
          <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-r from-[#0b2230] via-[#0b2230]/85 to-[#0b2230]/35" />
          <div className="container-page py-14 pb-28 lg:pb-32">
            <SectionHeading
              as="h1"
              number={1}
              eyebrow={t.aboutUs.eyebrow}
              title={t.aboutUs.title}
              description={t.aboutUs.lead}
              inverted
              className="animate-in duration-700 fill-mode-both fade-in slide-in-from-bottom-6"
            />
            <Link
              href={localizePath(locale, sitePaths.catalog)}
              className="mt-8 inline-flex h-12 animate-in items-center gap-2 rounded-full bg-[#46c8c8] px-6 text-sm font-bold text-[#0b2230] transition-[gap,background-color] delay-200 duration-700 fill-mode-both outline-none fade-in hover:gap-3 hover:bg-[#5fd4d4] focus-visible:ring-[3px] focus-visible:ring-white/60"
            >
              {t.aboutUs.cta}
              <ArrowRightIcon aria-hidden className="size-4" />
            </Link>
          </div>
          <HeroWave />
        </div>
      </section>

      {/* Story */}
      <section className="container-page py-16 lg:py-24">
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-14">
          <div className="reveal relative aspect-[4/3] overflow-hidden rounded-[1.75rem] border border-border bg-muted shadow-lg">
            <Image
              src="/images/factory/bottling-line.jpg"
              alt={t.about.imageAlt}
              fill
              sizes="(min-width: 1280px) 590px, (min-width: 1024px) 48vw, 100vw"
              className="object-cover"
            />
          </div>
          <div className="reveal">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">{t.about.title}</h2>
            <p className="mt-5 text-lg leading-relaxed text-foreground/85">{intro}</p>
            {paragraphs.map((paragraph) => (
              <p key={paragraph} className="mt-4 leading-relaxed text-muted-foreground">
                {paragraph}
              </p>
            ))}
          </div>
        </div>
      </section>

      {/* Figures */}
      <section className="container-page">
        <dl className="reveal grid grid-cols-2 gap-y-8 rounded-[1.75rem] border border-border bg-card px-6 py-10 shadow-card lg:grid-cols-4 lg:divide-x lg:divide-border">
          {t.about.stats.map((stat) => (
            <div key={stat.label} className="flex flex-col items-center px-4 text-center">
              <dt className="order-2 mt-2 text-sm text-muted-foreground">{stat.label}</dt>
              <dd className="font-heading text-4xl font-bold text-primary tabular-nums sm:text-5xl">{stat.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Process timeline */}
      <section className="container-page py-16 lg:py-24">
        <SectionHeading number={2} eyebrow={t.about.processEyebrow} title={t.about.processTitle} />
        <ol className="relative mt-14 grid gap-10 sm:grid-cols-2 lg:grid-cols-5 lg:gap-6">
          <span aria-hidden className="absolute top-7 right-[10%] left-[10%] hidden h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent lg:block" />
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

      {/* Values */}
      <section className="container-page py-16 lg:py-20">
        <h2 className="reveal text-3xl font-bold tracking-tight sm:text-4xl">{t.aboutUs.valuesTitle}</h2>
        <ul className="mt-10 grid gap-4 md:grid-cols-3">
          {t.aboutUs.values.map((value, index) => {
            const Icon = VALUE_ICONS[index] ?? HeartIcon;
            return (
              <li
                key={value.title}
                style={{ "--i": index } as React.CSSProperties}
                className="group reveal relative overflow-hidden rounded-[1.5rem] border border-border bg-card p-7 pb-16 shadow-card transition-[translate,box-shadow,border-color] duration-500 hover:-translate-y-1 hover:border-primary/40 hover:shadow-lg"
              >
                <div className="flex items-center gap-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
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
    </>
  );
}
