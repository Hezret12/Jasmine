"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { MenuIcon, UserRoundIcon, XIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import { loginPath, mainNavigation, sitePaths } from "@/config/site";
import { localizePath, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n";
import { Logo } from "@/components/shared/Logo";
import { controlGroupClass, LocaleSwitcher, SiteThemeToggle } from "@/components/site/SiteControls";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

function subscribeToScroll(onChange: () => void) {
  window.addEventListener("scroll", onChange, { passive: true });
  return () => window.removeEventListener("scroll", onChange);
}

interface SiteHeaderProps {
  locale: Locale;
  nav: Dictionary["nav"];
  controls: Dictionary["controls"];
}

export function SiteHeader({ locale, nav, controls }: SiteHeaderProps) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const scrolled = useSyncExternalStore(subscribeToScroll, () => window.scrollY > 20, () => false);
  // The home banner is brand navy in both themes: while the transparent bar sits over it,
  // scope the dark tokens to the header so the logo, links and controls read white.
  const overDarkHero = pathname === localizePath(locale) && !scrolled && !menuOpen;

  const links = mainNavigation.map((page) => {
    const href = localizePath(locale, sitePaths[page]);
    // The home link is only active on the home page itself; other links also cover their sub-pages.
    const active = page === "home" ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);
    return { page, href, active, label: nav[page] };
  });

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 border-b border-transparent text-foreground transition-[background-color,border-color,box-shadow] duration-500",
        (scrolled || menuOpen) && "glass border-border/50 shadow-sm",
        overDarkHero && "dark",
      )}
    >
      <div className="container-page flex items-center justify-between gap-3 py-3">
        <Logo href={localizePath(locale)} className="shrink-0 whitespace-nowrap" />

        <nav aria-label={nav.main} className="hidden items-center gap-0.5 lg:flex">
          {links.map((link) => (
            <Link
              key={link.page}
              href={link.href}
              aria-current={link.active ? "page" : undefined}
              className={cn(
                "rounded-full px-3 py-2 text-[13px] font-semibold tracking-[0.08em] whitespace-nowrap uppercase transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring/40",
                link.active ? "text-primary" : "text-foreground/70 hover:text-foreground",
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          {/* Three languages do not fit beside the logo on phones; there the switcher lives in the menu. */}
          <LocaleSwitcher locale={locale} label={controls.switchLanguage} className="max-sm:hidden" />
          {/* Theme toggle + sign-in; on phones both move into the menu so the bar never overflows. */}
          <div className={cn(controlGroupClass, "max-sm:hidden")}>
            <SiteThemeToggle labels={controls} />
            <span aria-hidden className="h-4 w-px bg-border" />
            <Tooltip>
              <TooltipTrigger asChild>
                <Link
                  href={`${loginPath}?lang=${locale}`}
                  aria-label={nav.login}
                  className="grid size-8 place-items-center rounded-full text-primary transition-colors outline-none hover:bg-accent focus-visible:ring-[3px] focus-visible:ring-ring/40"
                >
                  <UserRoundIcon aria-hidden className="size-[18px]" />
                </Link>
              </TooltipTrigger>
              <TooltipContent side="bottom">{nav.login}</TooltipContent>
            </Tooltip>
          </div>
          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
            aria-label={menuOpen ? nav.closeMenu : nav.openMenu}
            className="grid size-10 place-items-center rounded-full border border-border bg-card/80 shadow-xs backdrop-blur-md transition-colors outline-none hover:text-primary focus-visible:ring-[3px] focus-visible:ring-ring/40 lg:hidden"
          >
            {menuOpen ? <XIcon className="size-5" /> : <MenuIcon className="size-5" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav
          id="mobile-navigation"
          aria-label={nav.main}
          className="container-page flex animate-in flex-col border-t border-border/50 py-4 duration-300 fade-in slide-in-from-top-2 lg:hidden"
        >
          {links.map((link) => (
            <Link
              key={link.page}
              href={link.href}
              onClick={() => setMenuOpen(false)}
              aria-current={link.active ? "page" : undefined}
              className={cn(
                "rounded-lg px-3 py-3 text-sm font-medium tracking-wider uppercase transition-colors",
                link.active ? "bg-primary/10 text-primary" : "text-foreground/80 hover:bg-card/60",
              )}
            >
              {link.label}
            </Link>
          ))}
          <LocaleSwitcher
            locale={locale}
            label={controls.switchLanguage}
            className="mt-3 h-11 w-full sm:hidden [&>*]:h-9 [&>*]:flex-1"
          />
          <div className="mt-3 flex gap-2 border-t border-border/50 pt-4 sm:hidden">
            <SiteThemeToggle labels={controls} variant="full" />
            <Link
              href={`${loginPath}?lang=${locale}`}
              onClick={() => setMenuOpen(false)}
              className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors outline-none hover:bg-primary/90 focus-visible:ring-[3px] focus-visible:ring-ring/40"
            >
              <UserRoundIcon aria-hidden className="size-[18px]" />
              {nav.login}
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
