"use client";

import { MenuIcon, SearchIcon } from "lucide-react";

import { ThemeToggle } from "@/components/shared/ThemeToggle";
import { Button } from "@/components/ui/button";
import { Breadcrumbs } from "@/components/admin/Breadcrumbs";
import { NotificationsMenu } from "@/components/admin/NotificationsMenu";
import { UserMenu } from "@/components/admin/UserMenu";
import { useSidebar } from "@/components/admin/SidebarProvider";

/** Top bar of the admin area: mobile menu, breadcrumbs, global search, notifications and account. */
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
        {/* Global search — UI only. Opens a command palette once search is implemented. */}
        <button
          type="button"
          className="hidden h-9 w-64 items-center gap-2 rounded-md border bg-muted/40 px-3 text-sm text-muted-foreground transition-colors hover:bg-muted focus-visible:ring-[3px] focus-visible:ring-ring/40 focus-visible:outline-none lg:flex"
        >
          <SearchIcon className="size-4" />
          <span>Search anything…</span>
          <kbd className="ml-auto rounded border bg-background px-1.5 font-mono text-[10px] font-medium">Ctrl K</kbd>
        </button>
        <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Search">
          <SearchIcon />
        </Button>
        <ThemeToggle />
        <NotificationsMenu />
        <div aria-hidden className="mx-1 hidden h-6 w-px bg-border sm:block" />
        <UserMenu />
      </div>
    </header>
  );
}
