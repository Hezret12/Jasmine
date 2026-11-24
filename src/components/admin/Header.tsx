"use client";

import { MenuIcon } from "lucide-react";

import { ThemeToggle } from "@/components/shared/ThemeToggle";
import { Button } from "@/components/ui/button";
import { Breadcrumbs } from "@/components/admin/Breadcrumbs";
import { UserMenu } from "@/components/admin/UserMenu";
import { useSidebar } from "@/components/admin/SidebarProvider";
import { AdminLocaleSwitcher } from "@/components/admin/AdminLocaleSwitcher";
import { useAdminI18n } from "@/components/admin/AdminI18nProvider";

/** Top bar of the admin area: mobile menu, breadcrumbs, theme and account menu. */
export function Header() {
  const { setMobileOpen } = useSidebar();
  const { t } = useAdminI18n();

  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center gap-3 border-b bg-background/90 px-4 backdrop-blur supports-[backdrop-filter]:bg-background/75 sm:px-6">
      <Button
        variant="ghost"
        size="icon"
        className="-ml-1.5 md:hidden"
        onClick={() => setMobileOpen(true)}
        aria-label={t.shell.header.openNavigation}
      >
        <MenuIcon />
      </Button>

      <Breadcrumbs />

      {/* Language and theme share one pill; the account button matches its height and shape. */}
      <div className="ml-auto flex items-center gap-2 sm:gap-3">
        <div className="flex h-10 items-center gap-0.5 rounded-full border bg-muted/40 p-1">
          <AdminLocaleSwitcher />
          <div aria-hidden className="mx-0.5 h-5 w-px bg-border" />
          <ThemeToggle label={t.shell.header.toggleTheme} className="size-8 rounded-full" />
        </div>
        <UserMenu />
      </div>
    </header>
  );
}
