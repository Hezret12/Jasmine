/**
 * Content sections shared by several public pages. Each one is a server
 * component that receives the current dictionary slice, so all copy stays in
 * `src/i18n/dictionaries`.
 */
import Image from "next/image";
import { BuildingIcon, MapPinIcon, PhoneIcon, StoreIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import { toTelHref } from "@/lib/format";
import { getSiteContacts } from "@/features/settings/data";
import { getSiteImages } from "@/features/site-images/data";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n";
import type { Certificate } from "@/features/certificates/types";
import type { Distributor } from "@/features/distributors/types";
import { ArrowLink } from "@/components/site/ArrowLink";
import { CertificateShowcase } from "@/components/site/CertificateShowcase";
import { WaveLines } from "@/components/site/decor";
import { SectionHeading } from "@/components/site/SectionHeading";

/** Gallery tiles; the photos are chosen in the admin (Site content → Site images). */
const FACTORY_TILES = [
  { slot: "gallery1", className: "lg:col-span-2 lg:row-span-2" },
  { slot: "gallery2", className: "" },
  { slot: "gallery3", className: "" },
  { slot: "gallery4", className: "lg:col-span-2" },
] as const;

/** Production facility photo grid. */
export async function FactoryGallery({ t }: { t: Dictionary["gallery"] }) {
  const images = await getSiteImages();
  return (
    <section className="container-page py-16 lg:py-20">
      <SectionHeading eyebrow={t.eyebrow} title={t.title} description={t.subtitle} />

      <ul className="mt-12 grid auto-rows-[220px] gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {FACTORY_TILES.map((tile, index) => (
          <li
            key={tile.slot}
            style={{ "--i": index } as React.CSSProperties}
            className={cn("group reveal relative overflow-hidden rounded-[1.5rem] border border-border bg-muted shadow-card", tile.className)}
          >
            <figure className="lux-curtain relative size-full">
              <Image
                src={images[tile.slot]}
                alt={t.captions[index]}
                fill
                sizes="(min-width: 1024px) 50vw, (min-width: 640px) 50vw, 100vw"
                className="object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-80" />
              <figcaption className="absolute bottom-0 left-0 p-5">
                <span className="rounded-full border border-white/20 bg-black/35 px-3 py-1 text-[11px] font-bold tracking-[0.14em] text-white uppercase backdrop-blur-md">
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

/** Anchor of the certificates section, for links from other pages. */
export const CERTIFICATES_ANCHOR = "certificates";

interface CertificatesSectionProps {
  certificates: Certificate[];
  locale: Locale;
  t: Dictionary["certificates"];
  number?: number;
  /** Preview mode (home page): show only this many, with a link to the full list at `moreHref`. */
  limit?: number;
  moreHref?: string;
  className?: string;
}

/** Quality certificates managed in the admin; each card opens the document itself. Hidden when there are none. */
export function CertificatesSection({ certificates, locale, t, number, limit, moreHref, className }: CertificatesSectionProps) {
  if (certificates.length === 0) return null;
  const shown = limit ? certificates.slice(0, limit) : certificates;

  return (
    <section id={CERTIFICATES_ANCHOR} className={cn("container-page scroll-mt-24 py-16 lg:py-20", className)}>
      <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
        <SectionHeading number={number} eyebrow={t.eyebrow} title={t.title} description={t.subtitle} />
        {moreHref && shown.length < certificates.length && (
          <ArrowLink href={moreHref} variant="outline" className="shrink-0">
            {t.showAll} ({certificates.length})
          </ArrowLink>
        )}
      </div>
      <CertificateShowcase certificates={shown} locale={locale} labels={t} />
    </section>
  );
}

interface LocationsSectionProps {
  locale: Locale;
  t: Dictionary;
  distributors: Distributor[];
}

/** Factory address plus the official distributor in every region. */
export async function LocationsSection({ locale, t, distributors }: LocationsSectionProps) {
  const { factoryPhone } = await getSiteContacts();

  return (
    <section className="container-page py-16 lg:py-20">
      <SectionHeading eyebrow={t.factory.eyebrow} title={t.factory.title} description={t.factory.subtitle} />

      <div className="reveal relative isolate mt-10 flex flex-col gap-6 overflow-hidden rounded-[1.75rem] bg-gradient-to-r from-navy to-[#0f3a48] p-7 pb-14 text-white shadow-lg sm:flex-row sm:items-center sm:justify-between sm:p-9 sm:pb-14">
        <div className="flex items-start gap-4">
          <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-aqua text-navy">
            <BuildingIcon aria-hidden className="size-6" />
          </span>
          <div>
            <p className="text-xs font-bold tracking-[0.16em] text-aqua uppercase">{t.factory.addressLabel}</p>
            <p className="mt-1 font-heading text-2xl font-bold">{t.factory.city}</p>
            <address className="text-sm text-white/75 not-italic">{t.factory.address}</address>
          </div>
        </div>
        <a
          href={toTelHref(factoryPhone)}
          className="inline-flex h-11 items-center gap-2 self-start rounded-full border border-white/30 px-5 text-sm font-bold whitespace-nowrap transition-colors outline-none hover:bg-white/10 focus-visible:ring-[3px] focus-visible:ring-white/60 sm:self-auto"
        >
          <PhoneIcon aria-hidden className="size-4 text-aqua" />
          {factoryPhone}
        </a>
        <WaveLines className="text-aqua" />
      </div>

      <SectionHeading
        eyebrow={t.distributors.eyebrow}
        title={t.distributors.title}
        description={t.distributors.subtitle}
        className="mt-20"
      />

      <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {distributors.map((distributor, index) => (
          <li
            key={distributor.id}
            style={{ "--i": index % 3 } as React.CSSProperties}
            className="reveal relative flex flex-col overflow-hidden rounded-[1.5rem] border border-border bg-card p-6 pb-14 shadow-card transition-[translate,box-shadow,border-color] duration-500 hover:-translate-y-1 hover:border-primary/40 hover:shadow-lg"
          >
            <div className="flex items-start justify-between gap-3">
              <p className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-[10px] font-bold tracking-[0.14em] text-primary uppercase">
                <MapPinIcon aria-hidden className="size-3" />
                {distributor.region[locale]}
              </p>
              <StoreIcon aria-hidden className="size-5 text-muted-foreground" />
            </div>
            <h3 className="mt-4 text-lg font-bold">{distributor.name}</h3>
            <p className="mt-0.5 text-sm text-muted-foreground">{distributor.city[locale]}</p>
            <address className="mt-3 flex-1 text-sm leading-relaxed text-foreground/80 not-italic">{distributor.address[locale]}</address>
            <a
              href={toTelHref(distributor.phone)}
              className="mt-4 inline-flex items-center gap-2 self-start rounded-sm text-sm font-bold text-primary outline-none hover:underline focus-visible:ring-[3px] focus-visible:ring-ring/40"
            >
              <PhoneIcon aria-hidden className="size-4" />
              {distributor.phone}
            </a>
            <WaveLines />
          </li>
        ))}
      </ul>
    </section>
  );
}
