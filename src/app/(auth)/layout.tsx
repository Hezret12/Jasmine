import type { Metadata, Viewport } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeftIcon, CheckIcon, ShieldCheckIcon } from "lucide-react";

import { siteConfig } from "@/config/site";
import { localizePath } from "@/i18n/config";
import { baseMetadata, baseViewport } from "@/lib/seo";
import { getAuthContext } from "@/features/auth/locale";
import { Logo } from "@/components/shared/Logo";
import { RootDocument } from "@/components/shared/RootDocument";
import { ThemeToggle } from "@/components/shared/ThemeToggle";
import { HeroWave } from "@/components/site/decor";
import { LocaleSwitcher } from "@/components/site/SiteControls";

export const metadata: Metadata = { ...baseMetadata, robots: { index: false, follow: false } };

export const viewport: Viewport = baseViewport;

/**
 * Shell for the sign-in screens, in the visitor's language (resolved by
 * `src/proxy.ts`): the form on a calm card to the left, a brand panel to the
 * right (factory photo under a navy veil, the site's water ribbons). The brand
 * panel stays dark in both themes; it is hidden below `lg`.
 */
export default async function AuthLayout({ children }: { children: React.ReactNode }) {
  const { locale, t } = await getAuthContext();
  const auth = t.auth;
  const siteHref = localizePath(locale);

  return (
    <RootDocument lang={locale}>
      <div className="grid min-h-dvh bg-background lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        {/* Form side */}
        <div className="relative isolate flex flex-col overflow-hidden px-5 py-6 sm:px-10">
          <div aria-hidden className="absolute -top-40 -left-40 -z-10 size-[28rem] rounded-full bg-primary/10 blur-3xl" />
          <div aria-hidden className="absolute -right-32 -bottom-40 -z-10 size-[24rem] rounded-full bg-[#46c8c8]/10 blur-3xl" />

          <header className="flex items-center justify-between gap-3">
            <Logo href={siteHref} />
            <div className="flex items-center gap-1">
              <Link
                href={siteHref}
                className="group inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-sm font-medium text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/40"
              >
                <ArrowLeftIcon aria-hidden className="size-4 transition-transform group-hover:-translate-x-0.5" />
                <span className="max-md:hidden">{auth.backToSite}</span>
                <span className="md:hidden">{auth.backToSiteShort}</span>
              </Link>
              <ThemeToggle className="rounded-full" />
            </div>
          </header>

          <main className="flex flex-1 flex-col items-center justify-center gap-5 py-10">
            <div className="w-full max-w-[26rem] animate-rise rounded-[1.75rem] border border-border bg-card p-7 shadow-xl [--d:80] sm:p-9">
              {children}
            </div>
            <LocaleSwitcher locale={locale} label={t.controls.switchLanguage} mode="query" />
          </main>

          <p className="text-center text-xs text-muted-foreground">
            © {new Date().getFullYear()} {siteConfig.name}. {t.footer.rights}
          </p>
        </div>

        {/* Brand side */}
        <aside className="relative isolate hidden overflow-hidden bg-[#0b2230] text-white lg:flex lg:flex-col lg:justify-between lg:p-12 lg:pb-28 xl:p-16 xl:pb-32">
          <Image
            src="/images/factory/bottling-line.jpg"
            alt=""
            fill
            priority
            sizes="55vw"
            className="-z-10 animate-hero-image object-cover"
          />
          <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-t from-[#0b2230] via-[#0b2230]/80 to-[#0b2230]/35" />
          <div aria-hidden className="absolute -top-32 -right-32 -z-10 size-96 rounded-full bg-[#46c8c8]/20 blur-3xl" />

          <p className="inline-flex w-fit animate-rise items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-[11px] font-semibold tracking-[0.16em] text-[#5fd4d4] uppercase backdrop-blur-md [--d:150]">
            <ShieldCheckIcon aria-hidden className="size-3.5" />
            {siteConfig.brand} · {auth.badge}
          </p>

          <div className="grid max-w-lg gap-7">
            <h2 className="animate-rise text-4xl leading-[1.1] font-bold tracking-tight text-balance [--d:250] xl:text-5xl">
              {auth.headlineLead} <span className="text-[#5fd4d4]">{auth.headlineAccent}</span>
            </h2>
            <ul className="grid gap-3.5">
              {auth.highlights.map((item, index) => (
                <li
                  key={item}
                  style={{ "--d": 380 + index * 110 } as React.CSSProperties}
                  className="flex animate-rise items-center gap-3 text-[15px] text-white/85"
                >
                  <span className="grid size-6 shrink-0 place-items-center rounded-full bg-[#46c8c8]/20 text-[#5fd4d4] ring-1 ring-[#46c8c8]/30">
                    <CheckIcon aria-hidden className="size-3.5" />
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <HeroWave />
        </aside>
      </div>
    </RootDocument>
  );
}
