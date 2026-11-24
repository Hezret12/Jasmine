import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { ArrowDownIcon, ArrowLeftIcon, CheckIcon } from "lucide-react";

import { sitePaths } from "@/config/site";
import { locales, localizePath } from "@/i18n/config";
import { getLocaleContext } from "@/i18n/server";
import { findSlugRedirect } from "@/server/redirects";
import { breadcrumbJsonLd, buildPageMetadata, jobPostingJsonLd } from "@/lib/seo";
import { getVacancies, getVacancy } from "@/features/careers/data";
import { SCHEMA_EMPLOYMENT_TYPE } from "@/features/careers/constants";
import { formatNewsDate } from "@/features/news/utils";
import { JsonLd } from "@/components/shared/JsonLd";
import { ApplicationForm } from "@/components/site/ApplicationForm";
import { PageHero } from "@/components/site/PageHero";
import { VacancyFacts } from "@/components/site/VacancyFacts";

type VacancyParams = Promise<{ locale: string; slug: string }>;

// Open vacancies are prerendered at build time; ones opened later render on first
// request and are cached like the rest. Closed or unknown vacancies are a 404.
export const dynamicParams = true;

export async function generateStaticParams() {
  const vacancies = await getVacancies();
  return locales.flatMap((locale) => vacancies.map((vacancy) => ({ locale, slug: vacancy.slug })));
}

export async function generateMetadata({ params }: { params: VacancyParams }): Promise<Metadata> {
  const { locale, t } = await getLocaleContext(params);
  const vacancy = await getVacancy((await params).slug);
  if (!vacancy) return {};

  return buildPageMetadata({
    locale,
    path: `${sitePaths.careers}/${vacancy.slug}`,
    title: `${vacancy.title[locale]} — ${t.nav.careers}`,
    description: vacancy.summary[locale],
  });
}

/**
 * One vacancy: the hero carries the title, facts and a jump to the form; below,
 * the role (responsibilities, requirements, what we offer) runs next to a sticky
 * application form. On phones the form follows the description.
 */
export default async function VacancyPage({ params }: { params: VacancyParams }) {
  const { locale, t } = await getLocaleContext(params);
  const { slug } = await params;
  const vacancy = await getVacancy(slug);
  if (!vacancy) {
    // A renamed vacancy keeps its old links working.
    const moved = await findSlugRedirect("vacancy", slug);
    if (moved) permanentRedirect(localizePath(locale, `${sitePaths.careers}/${moved}`));
    notFound();
  }

  const c = t.careers;
  const title = vacancy.title[locale];
  const path = `${sitePaths.careers}/${vacancy.slug}`;
  const careersHref = localizePath(locale, sitePaths.careers);
  const sections = [
    { id: "responsibilities", title: c.sections.responsibilities, items: vacancy.responsibilities[locale] },
    { id: "requirements", title: c.sections.requirements, items: vacancy.requirements[locale] },
    { id: "benefits", title: c.sections.benefits, items: vacancy.benefits[locale] },
  ];

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd(locale, [
          { name: t.nav.home, path: sitePaths.home },
          { name: t.nav.careers, path: sitePaths.careers },
          { name: title, path },
        ])}
      />
      <JsonLd
        data={jobPostingJsonLd(locale, {
          slug: vacancy.slug,
          title,
          description: [vacancy.summary[locale], ...sections.map((section) => `${section.title}: ${section.items.join("; ")}`)].join("\n"),
          datePosted: vacancy.publishedAt,
          employmentType: SCHEMA_EMPLOYMENT_TYPE[vacancy.employmentType],
          location: vacancy.location[locale],
        })}
      />

      <PageHero eyebrow={vacancy.department[locale]} title={title} description={vacancy.summary[locale]}>
        <VacancyFacts vacancy={vacancy} locale={locale} labels={c} />
        <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
          <a
            href="#apply"
            className="group inline-flex h-12 items-center gap-2 rounded-full bg-[var(--hero-cta)] px-6 text-sm font-bold text-[var(--hero-cta-ink)] shadow-lg shadow-primary/20 transition-colors outline-none hover:bg-[var(--hero-cta-hover)] focus-visible:ring-[3px] focus-visible:ring-[var(--hero-ring)]"
          >
            {c.apply}
            <ArrowDownIcon aria-hidden className="size-4 transition-transform group-hover:translate-y-0.5" />
          </a>
          <span className="text-sm text-[var(--hero-soft)]">
            {c.posted}:{" "}
            <time dateTime={vacancy.publishedAt} className="font-semibold">
              {formatNewsDate(vacancy.publishedAt, locale)}
            </time>
          </span>
        </div>
      </PageHero>

      <div className="container-page pt-4 pb-24">
        <div className="grid items-start gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] lg:gap-16">
          <div className="grid gap-10">
            {sections.map((section) => (
              <section key={section.id} aria-labelledby={section.id}>
                <h2 id={section.id} className="font-heading text-xl font-bold tracking-tight sm:text-2xl">
                  {section.title}
                </h2>
                <ul className="mt-5 grid gap-3">
                  {section.items.map((item) => (
                    <li key={item} className="flex items-start gap-3 text-[17px] leading-relaxed text-foreground/90">
                      <span className="mt-1 grid size-5 shrink-0 place-items-center rounded-full bg-primary/12 text-primary">
                        <CheckIcon aria-hidden className="size-3.5" />
                      </span>
                      {item}
                    </li>
                  ))}
                </ul>
              </section>
            ))}

            <Link
              href={careersHref}
              className="group inline-flex w-fit items-center gap-2 border-t border-border pt-6 text-sm font-semibold text-primary outline-none hover:underline focus-visible:ring-[3px] focus-visible:ring-ring/40"
            >
              <ArrowLeftIcon aria-hidden className="size-4 transition-transform group-hover:-translate-x-0.5" />
              {c.back}
            </Link>
          </div>

          <div id="apply" className="scroll-mt-24 lg:sticky lg:top-24">
            <ApplicationForm labels={c.form} locale={locale} vacancySlug={vacancy.slug} title={c.form.title} />
          </div>
        </div>
      </div>
    </>
  );
}
