import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRightIcon, InboxIcon, LayoutDashboardIcon } from "lucide-react";

import { sitePaths } from "@/config/site";
import { localizePath } from "@/i18n/config";
import type { LocaleParams } from "@/i18n";
import { getLocaleContext } from "@/i18n/server";
import { isStaffRole } from "@/server/auth/permissions";
import { getCurrentUser } from "@/server/auth";
import { SignOutButton } from "@/features/auth/components/SignOutButton";
import { PageHero } from "@/components/site/PageHero";

export async function generateMetadata({ params }: { params: LocaleParams }): Promise<Metadata> {
  const { t } = await getLocaleContext(params);
  return { title: t.account.metaTitle, robots: { index: false, follow: false } };
}

/** The signed-in visitor's own page. Rendered per request: it shows personal data. */
export default async function AccountPage({ params }: { params: LocaleParams }) {
  const { locale, t } = await getLocaleContext(params);
  const user = await getCurrentUser();
  if (!user) redirect(`/login?lang=${locale}&next=${encodeURIComponent(localizePath(locale, "/account"))}`);

  const a = t.account;

  return (
    <>
      <PageHero eyebrow={a.eyebrow} title={`${a.greeting} ${user.name}`} description={a.subtitle} />

      <div className="container-page grid gap-6 pb-24 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">
        <section aria-labelledby="account-details" className="grid content-start gap-5 rounded-[1.5rem] border border-border bg-card p-6 shadow-card sm:p-7">
          <h2 id="account-details" className="text-lg font-bold">
            {a.detailsTitle}
          </h2>
          <dl className="grid gap-4 text-sm">
            <div className="grid gap-1">
              <dt className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">{a.name}</dt>
              <dd className="font-medium">{user.name}</dd>
            </div>
            <div className="grid gap-1">
              <dt className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">{a.email}</dt>
              <dd className="font-medium break-all">{user.email}</dd>
            </div>
          </dl>
          <div className="flex flex-wrap gap-3 border-t border-border pt-5">
            {isStaffRole(user.role) && (
              <Link
                href="/admin/dashboard"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground transition-shadow outline-none hover:shadow-lg focus-visible:ring-[3px] focus-visible:ring-ring/40"
              >
                <LayoutDashboardIcon aria-hidden className="size-4" />
                {a.adminCta}
              </Link>
            )}
            <SignOutButton label={a.signOut} pendingLabel={a.signingOut} redirectTo={localizePath(locale)} />
          </div>
        </section>

        <section aria-labelledby="account-applications" className="grid content-start gap-5 rounded-[1.5rem] border border-border bg-card p-6 shadow-card sm:p-7">
          <h2 id="account-applications" className="text-lg font-bold">
            {a.applicationsTitle}
          </h2>
          <div className="grid justify-items-center gap-4 rounded-xl border border-dashed border-border px-6 py-10 text-center">
            <span className="grid size-12 place-items-center rounded-xl bg-primary/10 text-primary">
              <InboxIcon aria-hidden className="size-5" />
            </span>
            <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">{a.applicationsEmpty}</p>
            <Link href={localizePath(locale, sitePaths.careers)} className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline">
              {a.applicationsCta}
              <ArrowRightIcon aria-hidden className="size-4" />
            </Link>
          </div>
        </section>
      </div>
    </>
  );
}
