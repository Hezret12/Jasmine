"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { CheckIcon, LanguagesIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import { localeConfig, locales } from "@/i18n/config";
import { setAdminLocale } from "@/i18n/admin/actions";
import { useAdminI18n } from "@/components/admin/AdminI18nProvider";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Spinner } from "@/components/ui/spinner";

/** RU / TK / EN for the admin. The choice is saved in a cookie and the page re-renders in place. */
export function AdminLocaleSwitcher() {
  const { locale, t } = useAdminI18n();
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  const choose = (next: string) => {
    if (next === locale) return;
    startTransition(async () => {
      await setAdminLocale(next);
      router.refresh();
    });
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          className="h-8 gap-1.5 rounded-full px-3 font-semibold"
          aria-label={`${t.shell.language.change} (${localeConfig[locale].name})`}
        >
          {pending ? <Spinner /> : <LanguagesIcon />}
          <span className="text-xs tracking-wider">{localeConfig[locale].label}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-44">
        <DropdownMenuLabel className="text-xs font-normal text-muted-foreground">{t.shell.language.label}</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {locales.map((item) => (
          <DropdownMenuItem key={item} lang={item} onSelect={() => choose(item)} className={cn(item === locale && "font-semibold")}>
            <span className="w-7 text-xs text-muted-foreground">{localeConfig[item].label}</span>
            {localeConfig[item].name}
            {item === locale && <CheckIcon className="ml-auto" />}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
