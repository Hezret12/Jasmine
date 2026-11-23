"use client";

import { MenuIcon } from "lucide-react";

import { ThemeToggle } from "@/components/shared/ThemeToggle";
import { Button } from "@/components/ui/button";
import { Breadcrumbs } from "@/components/admin/Breadcrumbs";
import { UserMenu } from "@/components/admin/UserMenu";
import { useSidebar } from "@/components/admin/SidebarProvider";

/** Top bar of the admin area: mobile menu, breadcrumbs, theme and account menu. */
export function Header() {
  const { setMobileOpen } = useSidebar();

  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center gap-3 border-b bg-background/90 px-4 backdrop-blur supports-[backdrop-filter]:bg-background/75 sm:px-6">
      <Button
        variant="ghost"
        size="icon"
        className="-ml-1.5 md:hidden"
        onClick={() => setMobileOpen(true)}
        aria-label="Open navigation"
      >
        <MenuIcon />
      </Button>

      <Breadcrumbs />

      <div className="ml-auto flex items-center gap-1 sm:gap-2">
        <ThemeToggle />
        <div aria-hidden className="mx-1 hidden h-6 w-px bg-border sm:block" />
        <UserMenu />
      </div>
    </header>
  );
}
