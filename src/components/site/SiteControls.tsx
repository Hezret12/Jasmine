"use client";

import { usePathname } from "next/navigation";
import { MoonIcon, PaletteIcon, SnowflakeIcon, SunIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import { localeConfig, locales, switchLocalePath, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n";
import { useBackgroundMode } from "@/hooks/use-background-mode";
import { useTheme } from "@/hooks/use-theme";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

/** Shared frame for header control groups: one soft pill holding several controls. */
export const controlGroupClass =
  "inline-flex h-10 shrink-0 items-center gap-0.5 rounded-full border border-border bg-card/80 p-1 shadow-xs backdrop-blur-md";

const focusRing = "outline-none focus-visible:ring-[3px] focus-visible:ring-ring/40";

/**
 * Segmented language switch: every language is visible, the current one is
 * highlighted, the others link to the same page in that language.
 *
 * Plain `<a>` links on purpose: the language is part of the document shell
 * (`<html lang>`), which is rendered on the server together with the inline
 * theme script. A full page load keeps that shell server-rendered; a client-side
 * transition would rebuild it in the browser and drop the visitor's theme.
 */
export function LocaleSwitcher({ locale, label, className }: { locale: Locale; label: string; className?: string }) {
  const pathname = usePathname();

  return (
    <nav aria-label={label} className={cn(controlGroupClass, className)}>
      {locales.map((item) => {
        const { label: code, name } = localeConfig[item];
        const segment = "grid h-8 min-w-9 place-items-center rounded-full px-2.5 text-xs font-bold tracking-wider transition-colors";
        return item === locale ? (
          <span key={item} aria-current="true" title={name} className={cn(segment, "bg-primary text-primary-foreground shadow-sm")}>
            {code}
          </span>
        ) : (
          <a
            key={item}
            href={switchLocalePath(pathname, item)}
            hrefLang={item}
            lang={item}
            aria-label={name}
            className={cn(segment, focusRing, "text-muted-foreground hover:bg-accent hover:text-foreground")}
          >
            {code}
          </a>
        );
      })}
    </nav>
  );
}

interface ControlProps {
  labels: Dictionary["controls"];
  /** `icon` — compact round button with a tooltip (header); `full` — icon + text (mobile menu). */
  variant?: "icon" | "full";
  className?: string;
}

interface ToggleButtonProps {
  label: string;
  /** Current state, shown next to the icon in the `full` variant and in the tooltip. */
  state: React.ReactNode;
  icon: React.ReactNode;
  variant: "icon" | "full";
  className?: string;
  onClick: (event: React.MouseEvent<HTMLButtonElement>) => void;
}

function ToggleButton({ label, state, icon, variant, className, onClick }: ToggleButtonProps) {
  if (variant === "full") {
    return (
      <button
        type="button"
        aria-label={label}
        onClick={onClick}
        className={cn(
          "inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-xl border border-border bg-card px-4 text-sm font-medium transition-colors hover:border-primary/50",
          focusRing,
          className,
        )}
      >
        {icon}
        {state}
      </button>
    );
  }

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type="button"
          aria-label={label}
          onClick={onClick}
          className={cn(
            "grid size-8 place-items-center rounded-full text-foreground/70 transition-colors hover:bg-accent hover:text-primary",
            focusRing,
            className,
          )}
        >
          {icon}
        </button>
      </TooltipTrigger>
      <TooltipContent side="bottom">
        {label} · {state}
      </TooltipContent>
    </Tooltip>
  );
}

/** Switches the page backdrop between the animated ice canvas and the flat theme colour. */
export function BackgroundToggle({ labels, variant = "icon", className }: ControlProps) {
  const { toggleMode } = useBackgroundMode();

  // Icon and label swap purely via the `bg-glass` class on <html>, so there is no hydration flicker.
  return (
    <ToggleButton
      label={labels.toggleBackground}
      variant={variant}
      className={className}
      onClick={toggleMode}
      icon={
        <span aria-hidden className="relative grid size-[18px] place-items-center text-primary">
          <PaletteIcon className="absolute size-[18px] transition-transform duration-500 bg-glass:scale-0 bg-glass:rotate-90" />
          <SnowflakeIcon className="absolute size-[18px] scale-0 -rotate-90 transition-transform duration-500 bg-glass:scale-100 bg-glass:rotate-0" />
        </span>
      }
      state={
        <>
          <span className="bg-glass:hidden">{labels.backgroundColor}</span>
          <span className="hidden bg-glass:inline">{labels.backgroundGlass}</span>
        </>
      }
    />
  );
}

/** Light ("chilled") / dark ("steeped") theme switch with a circular reveal from the button. */
export function SiteThemeToggle({ labels, variant = "icon", className }: ControlProps) {
  const { toggleTheme } = useTheme();

  return (
    <ToggleButton
      label={labels.toggleTheme}
      variant={variant}
      className={className}
      onClick={(event) => {
        const rect = event.currentTarget.getBoundingClientRect();
        toggleTheme({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 });
      }}
      icon={
        <span aria-hidden className="relative grid size-[18px] place-items-center text-primary">
          <SunIcon className="absolute size-[18px] transition-transform duration-500 dark:scale-0 dark:-rotate-90" />
          <MoonIcon className="absolute size-[18px] scale-0 rotate-90 transition-transform duration-500 dark:scale-100 dark:rotate-0" />
        </span>
      }
      state={
        <>
          <span className="dark:hidden">{labels.themeLight}</span>
          <span className="hidden dark:inline">{labels.themeDark}</span>
        </>
      }
    />
  );
}
