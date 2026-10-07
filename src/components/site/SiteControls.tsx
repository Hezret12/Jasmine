"use client";

import { usePathname } from "next/navigation";
import { GlobeIcon, MoonIcon, PaletteIcon, SnowflakeIcon, SunIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import { localeConfig, locales, switchLocalePath, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n";
import { useBackgroundMode } from "@/hooks/use-background-mode";
import { useTheme } from "@/hooks/use-theme";

const pillClass =
  "inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full border border-border bg-card/60 px-3 text-xs font-semibold tracking-widest whitespace-nowrap uppercase backdrop-blur-md transition-colors outline-none hover:border-primary/60 hover:bg-card focus-visible:ring-[3px] focus-visible:ring-ring/40";

/**
 * Links to the same page in the other language.
 *
 * A plain `<a>` on purpose: the language is part of the document shell (`<html lang>`),
 * which is rendered on the server together with the inline theme script. A full page
 * load keeps that shell server-rendered; a client-side transition would rebuild it in
 * the browser and drop the visitor's theme.
 */
export function LocaleSwitcher({ locale, label }: { locale: Locale; label: string }) {
  const pathname = usePathname();
  const next = locales.find((item) => item !== locale) ?? locale;

  return (
    <a href={switchLocalePath(pathname, next)} hrefLang={next} aria-label={`${label}: ${localeConfig[next].name}`} className={pillClass}>
      <GlobeIcon aria-hidden className="size-3.5 text-primary" />
      {localeConfig[locale].label}
      <span aria-hidden className="text-muted-foreground">
        / {localeConfig[next].label}
      </span>
    </a>
  );
}

interface ControlProps {
  labels: Dictionary["controls"];
  className?: string;
  /** Classes for the text label, e.g. to collapse the pill to its icon on narrow headers. */
  labelClassName?: string;
}

/** Switches the page backdrop between the animated ice canvas and the flat theme colour. */
export function BackgroundToggle({ labels, className, labelClassName }: ControlProps) {
  const { toggleMode } = useBackgroundMode();

  // Icon and label swap purely via the `bg-glass` class on <html>, so there is no hydration flicker.
  return (
    <button type="button" onClick={toggleMode} aria-label={labels.toggleBackground} className={cn(pillClass, className)}>
      <span aria-hidden className="relative grid size-4 place-items-center text-primary">
        <PaletteIcon className="absolute size-4 transition-transform duration-500 bg-glass:scale-0 bg-glass:rotate-90" />
        <SnowflakeIcon className="absolute size-4 scale-0 -rotate-90 transition-transform duration-500 bg-glass:scale-100 bg-glass:rotate-0" />
      </span>
      <span className={labelClassName}>
        <span className="bg-glass:hidden">{labels.backgroundColor}</span>
        <span className="hidden bg-glass:inline">{labels.backgroundGlass}</span>
      </span>
    </button>
  );
}

/** Light ("chilled") / dark ("steeped") theme switch with a circular reveal from the button. */
export function SiteThemeToggle({ labels, className, labelClassName }: ControlProps) {
  const { toggleTheme } = useTheme();

  return (
    <button
      type="button"
      aria-label={labels.toggleTheme}
      className={cn(pillClass, className)}
      onClick={(event) => {
        const rect = event.currentTarget.getBoundingClientRect();
        toggleTheme({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 });
      }}
    >
      <span aria-hidden className="relative grid size-4 place-items-center text-primary">
        <SunIcon className="absolute size-4 transition-transform duration-500 dark:scale-0 dark:-rotate-90" />
        <MoonIcon className="absolute size-4 scale-0 rotate-90 transition-transform duration-500 dark:scale-100 dark:rotate-0" />
      </span>
      <span className={labelClassName}>
        <span className="dark:hidden">{labels.themeLight}</span>
        <span className="hidden dark:inline">{labels.themeDark}</span>
      </span>
    </button>
  );
}
