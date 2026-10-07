import type { Metadata } from "next";
import Image from "next/image";
import { AwardIcon, HandHeartIcon, HeartHandshakeIcon } from "lucide-react";

import { sitePaths } from "@/config/site";
import { getLocaleContext, type LocaleParams } from "@/i18n";
import { breadcrumbJsonLd, buildPageMetadata } from "@/lib/seo";
import { JsonLd } from "@/components/shared/JsonLd";
import { IconCard } from "@/components/site/IconCard";
import { PageHero } from "@/components/site/PageHero";
import { ContactCta } from "@/components/site/sections";

const VALUE_ICONS = [HeartHandshakeIcon, AwardIcon, HandHeartIcon];

export async function generateMetadata({ params }: { params: LocaleParams }): Promise<Metadata> {
  const { locale, t } = await getLocaleContext(params);
  return buildPageMetadata({ locale, path: sitePaths.aboutUs, ...t.meta.pages.aboutUs });
}

export default async function AboutUsPage({ params }: { params: LocaleParams }) {
  const { locale, t } = await getLocaleContext(params);
  const [intro, ...paragraphs] = t.aboutUs.paragraphs;

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd(locale, [
          { name: t.nav.home, path: sitePaths.home },
          { name: t.nav.aboutUs, path: sitePaths.aboutUs },
        ])}
      />

      <PageHero eyebrow={t.aboutUs.eyebrow} title={t.aboutUs.title} description={t.aboutUs.lead} mirrored />

      <section className="container-page py-10">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div className="reveal space-y-4 text-foreground/80">
            <p className="text-lg leading-relaxed">{intro}</p>
            {paragraphs.map((paragraph) => (
              <p key={paragraph} className="leading-relaxed">
                {paragraph}
              </p>
            ))}
          </div>
          <div className="reveal overflow-hidden rounded-[2.5rem] border border-border">
            <Image
              src="/images/products/green.jpg"
              alt={t.aboutUs.imageAlt}
              width={1600}
              height={1600}
              priority
              sizes="(min-width: 1024px) 608px, 100vw"
              className="aspect-[4/3] w-full object-cover"
            />
          </div>
        </div>
      </section>

      <section className="container-page py-16">
        <h2 className="reveal text-4xl font-semibold tracking-tight sm:text-5xl">{t.aboutUs.valuesTitle}</h2>
        <ul className="mt-10 grid gap-5 md:grid-cols-3">
          {t.aboutUs.values.map((value, index) => (
            <IconCard key={value.title} icon={VALUE_ICONS[index]} index={index} size="lg" {...value} />
          ))}
        </ul>
      </section>

      <ContactCta locale={locale} t={t} />
    </>
  );
}
