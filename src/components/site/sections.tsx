/**
 * Content sections shared by several public pages. Each one is a server
 * component that receives the current dictionary slice, so all copy stays in
 * `src/i18n/dictionaries`.
 */
import Image from "next/image";
import { BuildingIcon, MapPinIcon, PhoneIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import { toTelHref } from "@/lib/format";
import { siteConfig, sitePaths } from "@/config/site";
import { localizePath, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n";
import type { Distributor } from "@/features/distributors/types";
import { ArrowLink } from "@/components/site/ArrowLink";
import { BubbleField } from "@/components/site/BubbleField";
import { SectionHeading } from "@/components/site/SectionHeading";

/** Full-bleed photo band with rising bubbles. */
export function RefreshBanner({ t }: { t: Dictionary["refresh"] }) {
  return (
    <section className="relative isolate overflow-hidden">
      <Image src="/images/brand/refresh.jpg" alt={t.imageAlt} fill sizes="100vw" className="-z-10 object-cover" />
      <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-t from-black/70 via-black/35 to-black/45" />
      <BubbleField density={50} />
      <div className="reveal relative mx-auto max-w-5xl px-5 py-28 text-center sm:py-36">
        <p className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-4 py-1.5 text-xs font-semibold tracking-widest text-white uppercase backdrop-blur-md">
          <span aria-hidden className="size-1.5 animate-pulse rounded-full bg-white" />
          {t.eyebrow}
        </p>
        <h2 className="mt-6 text-4xl leading-tight font-semibold tracking-tight text-balance text-white drop-shadow-lg sm:text-5xl lg:text-6xl">
          {t.title}
        </h2>
        <p className="mx-auto mt-5 max-w-2xl text-lg leading-relaxed text-white/85">{t.text}</p>
      </div>
    </section>
  );
}

const FRESH_TILES = [
  { src: "/images/brand/citrus-mint.jpg", className: "aspect-[3/4] lg:col-span-2 lg:row-span-2 lg:aspect-auto" },
  { src: "/images/brand/refresh.jpg", className: "aspect-[3/4] lg:col-span-2 lg:aspect-auto" },
  { src: "/images/products/green-lemon.jpg", className: "aspect-[4/5] lg:aspect-auto" },
  { src: "/images/products/forest.jpg", className: "aspect-[4/5] lg:aspect-auto" },
];

/** Photo mosaic with tasting notes underneath. */
export function FreshGallery({ t }: { t: Dictionary["fresh"] }) {
  return (
    <section className="container-page py-20">
      <SectionHeading eyebrow={t.eyebrow} title={t.title} description={t.subtitle} />

      <ul className="mt-12 grid grid-cols-2 gap-4 lg:h-[560px] lg:grid-cols-4 lg:grid-rows-2">
        {FRESH_TILES.map((tile, index) => (
          <li
            key={tile.src}
            style={{ "--i": index } as React.CSSProperties}
            className={cn("group reveal relative overflow-hidden rounded-3xl border border-border", tile.className)}
          >
            <figure className="size-full">
              <Image
                src={tile.src}
                alt=""
                fill
                sizes="(min-width: 1024px) 50vw, 50vw"
                className="object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />
              <figcaption className="absolute bottom-0 left-0 p-5 text-sm font-semibold text-white drop-shadow">
                {t.captions[index]}
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>

      <ul className="mt-12 grid gap-5 md:grid-cols-3">
        {t.tasting.map((note, index) => (
          <li
            key={note.title}
            style={{ "--i": index } as React.CSSProperties}
            className="reveal rounded-3xl border border-border bg-card p-7"
          >
            <h3 className="text-xl font-semibold">{note.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{note.description}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

const FACTORY_TILES = [
  { src: "/images/factory/complex.jpg", className: "lg:col-span-2 lg:row-span-2" },
  { src: "/images/factory/bottling-line.jpg", className: "" },
  { src: "/images/factory/warehouse.jpg", className: "" },
  { src: "/images/factory/laboratory.jpg", className: "lg:col-span-2" },
];

/** Production facility photo grid. */
export function FactoryGallery({ t }: { t: Dictionary["gallery"] }) {
  return (
    <section className="container-page py-20">
      <SectionHeading eyebrow={t.eyebrow} title={t.title} description={t.subtitle} />

      <ul className="mt-12 grid auto-rows-[200px] gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {FACTORY_TILES.map((tile, index) => (
          <li
            key={tile.src}
            style={{ "--i": index } as React.CSSProperties}
            className={cn("group reveal relative overflow-hidden rounded-3xl border border-border", tile.className)}
          >
            <figure className="size-full">
              <Image
                src={tile.src}
                alt={t.captions[index]}
                fill
                sizes="(min-width: 1024px) 50vw, (min-width: 640px) 50vw, 100vw"
                className="object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-80" />
              <figcaption className="absolute bottom-0 left-0 p-5">
                <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-semibold tracking-widest text-white uppercase backdrop-blur-md">
                  {t.captions[index]}
                </span>
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </section>
  );
}

interface LocationsSectionProps {
  locale: Locale;
  t: Dictionary;
  distributors: Distributor[];
}

/** Factory address plus the official distributor in every region. */
export function LocationsSection({ locale, t, distributors }: LocationsSectionProps) {
  const { factoryPhone } = siteConfig.contact;

  return (
    <section className="bg-secondary/30 py-20">
      <div className="container-page">
        <SectionHeading eyebrow={t.factory.eyebrow} title={t.factory.title} description={t.factory.subtitle} />

        <div className="reveal mt-10 flex flex-col gap-4 rounded-3xl border border-primary/30 bg-primary/5 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-4">
            <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-primary text-primary-foreground">
              <BuildingIcon aria-hidden className="size-6" />
            </span>
            <div>
              <p className="text-xs font-semibold tracking-widest text-primary uppercase">{t.factory.addressLabel}</p>
              <p className="mt-1 font-heading text-2xl font-semibold">{t.factory.city}</p>
              <address className="text-sm text-muted-foreground not-italic">{t.factory.address}</address>
            </div>
          </div>
          <a
            href={toTelHref(factoryPhone)}
            className="inline-flex items-center gap-2 self-start rounded-full border border-border bg-card px-5 py-2.5 text-sm font-semibold transition-colors hover:border-primary/60 sm:self-auto"
          >
            <PhoneIcon aria-hidden className="size-4 text-primary" />
            {factoryPhone}
          </a>
        </div>

        <SectionHeading
          eyebrow={t.distributors.eyebrow}
          title={t.distributors.title}
          description={t.distributors.subtitle}
          className="mt-16"
        />

        <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {distributors.map((distributor, index) => (
            <li
              key={distributor.id}
              style={{ "--i": index % 3 } as React.CSSProperties}
              className="reveal flex flex-col rounded-3xl border border-border bg-card p-6 transition-[translate,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-xl"
            >
              <p className="inline-flex items-center gap-1.5 self-start rounded-full bg-primary/10 px-3 py-1 text-[10px] font-semibold tracking-widest text-primary uppercase">
                <MapPinIcon aria-hidden className="size-3" />
                {distributor.region[locale]}
              </p>
              <h3 className="mt-4 text-xl font-semibold">{distributor.name}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{distributor.city[locale]}</p>
              <address className="mt-3 flex-1 text-sm leading-relaxed text-foreground/80 not-italic">
                {distributor.address[locale]}
              </address>
              <a href={toTelHref(distributor.phone)} className="mt-4 inline-flex items-center gap-2 self-start text-sm font-semibold text-primary hover:underline">
                <PhoneIcon aria-hidden className="size-4" />
                {distributor.phone}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** Brand-coloured closing band that points to the contacts page. */
export function ContactCta({ locale, t }: { locale: Locale; t: Dictionary }) {
  return (
    <section className="relative overflow-hidden bg-primary text-primary-foreground">
      <div aria-hidden className="absolute -top-20 -right-20 size-80 animate-drift rounded-full bg-white/10 blur-3xl" />
      <div className="reveal container-page relative flex flex-col items-start justify-between gap-8 py-20 lg:flex-row lg:items-center">
        <div className="max-w-xl">
          <h2 className="text-4xl font-semibold tracking-tight sm:text-5xl">{t.contacts.title}</h2>
          <p className="mt-4 text-lg text-primary-foreground/85">{t.contacts.subtitle}</p>
        </div>
        <ArrowLink href={localizePath(locale, sitePaths.contacts)} variant="inverted">
          {t.nav.contacts}
        </ArrowLink>
      </div>
    </section>
  );
}
