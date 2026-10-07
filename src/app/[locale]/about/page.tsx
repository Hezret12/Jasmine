import type { Metadata } from "next";
import Image from "next/image";
import { FlaskConicalIcon, LeafIcon, PackageIcon, ShieldCheckIcon } from "lucide-react";

import { sitePaths } from "@/config/site";
import { getLocaleContext, type LocaleParams } from "@/i18n";
import { breadcrumbJsonLd, buildPageMetadata } from "@/lib/seo";
import { JsonLd } from "@/components/shared/JsonLd";
import { IconCard } from "@/components/site/IconCard";
import { PageHero } from "@/components/site/PageHero";
import { FactoryGallery } from "@/components/site/sections";

const PROCESS_ICONS = [LeafIcon, FlaskConicalIcon, PackageIcon, ShieldCheckIcon];

export async function generateMetadata({ params }: { params: LocaleParams }): Promise<Metadata> {
  const { locale, t } = await getLocaleContext(params);
  return buildPageMetadata({ locale, path: sitePaths.about, ...t.meta.pages.about });
}

export default async function AboutPage({ params }: { params: LocaleParams }) {
  const { locale, t } = await getLocaleContext(params);
  const [intro, ...paragraphs] = t.about.paragraphs;

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd(locale, [
          { name: t.nav.home, path: sitePaths.home },
          { name: t.nav.about, path: sitePaths.about },
        ])}
      />

      <PageHero eyebrow={t.about.eyebrow} title={t.about.title} description={t.about.lead} />

      <section className="container-page py-10">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div className="reveal overflow-hidden rounded-[2.5rem] border border-border">
            <Image
              src="/images/products/gara-lemon.jpg"
              alt={t.about.imageAlt}
              width={1600}
              height={1600}
              priority
              sizes="(min-width: 1024px) 608px, 100vw"
              className="aspect-[4/3] w-full object-cover"
            />
          </div>
          <div className="reveal space-y-4 text-foreground/80">
            <p className="text-lg leading-relaxed">{intro}</p>
            {paragraphs.map((paragraph) => (
              <p key={paragraph} className="leading-relaxed">
                {paragraph}
              </p>
            ))}
          </div>
        </div>
      </section>

      <section className="mt-10 bg-secondary/30 py-16">
        <dl className="container-page grid grid-cols-2 gap-8 lg:grid-cols-4">
          {t.about.stats.map((stat, index) => (
            <div key={stat.label} style={{ "--i": index } as React.CSSProperties} className="reveal flex flex-col text-center">
              <dt className="order-2 mt-2 text-sm text-muted-foreground">{stat.label}</dt>
              <dd className="font-heading text-4xl font-semibold text-primary sm:text-5xl">{stat.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="container-page py-20">
        <h2 className="reveal max-w-2xl text-4xl font-semibold tracking-tight sm:text-5xl">{t.about.processTitle}</h2>
        <ol className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {t.about.process.map((step, index) => (
            <IconCard key={step.title} icon={PROCESS_ICONS[index]} index={index} numbered {...step} />
          ))}
        </ol>
      </section>

      <FactoryGallery t={t.gallery} />
    </>
  );
}
