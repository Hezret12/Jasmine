import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRightIcon, FlaskConicalIcon, GraduationCapIcon, ShieldCheckIcon } from "lucide-react";

import { sitePaths } from "@/config/site";
import { localizePath } from "@/i18n/config";
import type { LocaleParams } from "@/i18n";
import { getLocaleContext } from "@/i18n/server";
import { breadcrumbJsonLd, buildPageMetadata } from "@/lib/seo";
import { getVacancies } from "@/features/careers/data";
import { formatNewsDate } from "@/features/news/utils";
import { JsonLd } from "@/components/shared/JsonLd";
import { ApplicationForm } from "@/components/site/ApplicationForm";
import { PageHero } from "@/components/site/PageHero";
import { VacancyFacts } from "@/components/site/VacancyFacts";

export async function generateMetadata({ params }: { params: LocaleParams }): Promise<Metadata> {
  const { locale, t } = await getLocaleContext(params);
  return buildPageMetadata({ locale, path: sitePaths.careers, ...t.meta.pages.careers });
}

const WHY_ICONS = [ShieldCheckIcon, FlaskConicalIcon, GraduationCapIcon];

/** Careers: open positions, why work here, and a general CV form for everyone else. */
export default async function CareersPage({ params }: { params: LocaleParams }) {
  const { locale, t } = await getLocaleContext(params);
  const vacancies = await getVacancies();
  const c = t.careers;

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd(locale, [
          { name: t.nav.home, path: sitePaths.home },
          { name: t.nav.careers, path: sitePaths.careers },
        ])}
      />

      <PageHero eyebrow={c.eyebrow} title={c.title} description={c.subtitle} mirrored />

      {/* Open positions */}
      <section aria-labelledby="open-positions" className="container-page pt-2 pb-20">
        <div className="flex items-center gap-4">
          <h2 id="open-positions" className="font-heading text-2xl font-bold tracking-tight">
            {c.openTitle}
            <span className="ml-2 align-middle text-base font-semibold text-muted-foreground tabular-nums">({vacancies.length})</span>
          </h2>
          <span aria-hidden className="h-px flex-1 bg-border" />
        </div>

        {vacancies.length > 0 ? (
          <ul className="mt-8 grid gap-4 lg:grid-cols-2 lg:gap-5">
            {vacancies.map((vacancy, index) => {
              const href = localizePath(locale, `${sitePaths.careers}/${vacancy.slug}`);
              return (
                <li key={vacancy.slug} style={{ "--i": index } as React.CSSProperties} className="reveal">
                  <article className="group relative flex h-full flex-col rounded-[1.5rem] border border-border bg-card p-6 shadow-card transition-[translate,box-shadow,border-color] duration-500 hover:-translate-y-1 hover:border-primary/40 hover:shadow-xl has-[a:focus-visible]:ring-[3px] has-[a:focus-visible]:ring-ring/40 sm:p-7">
                    <h3 className="font-heading text-xl leading-snug font-bold tracking-tight text-balance">
                      {/* Stretched over the card, so a click anywhere opens the vacancy. */}
                      <Link href={href} className="outline-none after:absolute after:inset-0 after:content-['']">
                        {vacancy.title[locale]}
                      </Link>
                    </h3>
                    <VacancyFacts vacancy={vacancy} locale={locale} labels={c} className="mt-4" />
                    <p className="mt-4 line-clamp-3 text-sm leading-relaxed text-muted-foreground">{vacancy.summary[locale]}</p>
                    <div className="mt-auto flex items-center justify-between gap-4 pt-6 text-sm">
                      <span className="text-muted-foreground">
                        {c.posted}:{" "}
                        <time dateTime={vacancy.publishedAt} className="font-semibold text-foreground/80">
                          {formatNewsDate(vacancy.publishedAt, locale)}
                        </time>
                      </span>
                      <span aria-hidden className="inline-flex items-center gap-1.5 font-bold text-primary transition-[gap] group-hover:gap-2.5">
                        {c.details}
                        <ArrowRightIcon className="size-4" />
                      </span>
                    </div>
                  </article>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="mt-8 rounded-2xl border border-dashed border-border p-10 text-center text-muted-foreground">{c.empty}</p>
        )}
      </section>

      {/* Why work here */}
      <section aria-labelledby="why-us" className="border-y border-border bg-card/60 py-16 lg:py-20">
        <div className="container-page">
          <h2 id="why-us" className="font-heading text-2xl font-bold tracking-tight sm:text-3xl">
            {c.why.title}
          </h2>
          <ul className="mt-8 grid gap-5 sm:grid-cols-3">
            {c.why.items.map((item, index) => {
              const Icon = WHY_ICONS[index % WHY_ICONS.length];
              return (
                <li key={item.title} style={{ "--i": index } as React.CSSProperties} className="reveal rounded-[1.25rem] border border-border bg-background p-6">
                  <span className="grid size-11 place-items-center rounded-xl bg-primary/10 text-primary">
                    <Icon aria-hidden className="size-5" />
                  </span>
                  <h3 className="mt-4 text-lg font-bold">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.text}</p>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* General application */}
      <section id="apply" aria-labelledby="general-apply" className="container-page scroll-mt-24 py-20 lg:py-24">
        <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,32rem)] lg:gap-16">
          <div className="lg:sticky lg:top-28">
            <p className="text-xs font-semibold tracking-[0.2em] text-primary uppercase">{c.eyebrow}</p>
            <h2 id="general-apply" className="mt-4 font-heading text-3xl font-bold tracking-tight text-balance sm:text-4xl">
              {c.general.title}
            </h2>
            <p className="mt-4 max-w-md text-base leading-relaxed text-muted-foreground sm:text-lg">{c.general.text}</p>
          </div>
          <ApplicationForm labels={c.form} locale={locale} vacancySlug={null} title={c.form.generalTitle} />
        </div>
      </section>
    </>
  );
}
