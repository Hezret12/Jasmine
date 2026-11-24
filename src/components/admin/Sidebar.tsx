"use client";

import Link from "next/link";
import { ExternalLinkIcon, PanelLeftCloseIcon, PanelLeftOpenIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import { Logo } from "@/components/shared/Logo";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { SidebarNav } from "@/components/admin/SidebarNav";
import { useSidebar } from "@/components/admin/SidebarProvider";
import { useAdminI18n } from "@/components/admin/AdminI18nProvider";

function HelpCard() {
  const { t } = useAdminI18n();
  return (
    <div className="rounded-xl border bg-background p-3">
      <p className="text-sm font-medium">{t.shell.sidebar.websiteTitle}</p>
      <p className="mt-0.5 text-xs text-muted-foreground">{t.shell.sidebar.websiteText}</p>
      <Button asChild variant="outline" size="sm" className="mt-3 w-full">
        <Link href="/" target="_blank">
          <ExternalLinkIcon />
          {t.shell.sidebar.openWebsite}
        </Link>
      </Button>
    </div>
  );
}

/** Desktop / tablet sidebar (hidden below md). */
export function Sidebar() {
  const { collapsed, toggleCollapsed } = useSidebar();
  const { t } = useAdminI18n();

  return (
    <aside
      data-collapsed={collapsed}
      className={cn(
        "sticky top-0 hidden h-dvh shrink-0 flex-col border-r bg-sidebar transition-[width] duration-200 ease-out md:flex",
        collapsed ? "w-[68px]" : "w-64",
      )}
    >
      <div className={cn("flex h-16 items-center border-b px-4", collapsed && "justify-center px-0")}>
        <Logo href="/admin/dashboard" iconOnly={collapsed} />
      </div>

      <div className={cn("flex-1 overflow-y-auto px-3 py-5", collapsed && "px-2.5")}>
        <SidebarNav collapsed={collapsed} />
      </div>

      <div className={cn("grid gap-3 border-t p-3", collapsed && "justify-center")}>
        {!collapsed && <HelpCard />}
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size={collapsed ? "icon" : "sm"}
              onClick={toggleCollapsed}
              className={cn("text-muted-foreground", !collapsed && "justify-start")}
              aria-label={collapsed ? t.shell.sidebar.expand : t.shell.sidebar.collapse}
            >
              {collapsed ? <PanelLeftOpenIcon /> : <PanelLeftCloseIcon />}
              {!collapsed && t.shell.sidebar.collapseShort}
            </Button>
          </TooltipTrigger>
          {collapsed && <TooltipContent side="right">{t.shell.sidebar.expand}</TooltipContent>}
        </Tooltip>
      </div>
    </aside>
  );
}

/** Mobile navigation drawer (below md). */
export function MobileSidebar() {
  const { mobileOpen, setMobileOpen } = useSidebar();
  const { t } = useAdminI18n();

  return (
    <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
      <SheetContent side="left" className="w-72 bg-sidebar p-0">
        <SheetTitle className="sr-only">{t.shell.header.navigation}</SheetTitle>
        <SheetDescription className="sr-only">{t.shell.nav.label}</SheetDescription>
        <div className="flex h-16 items-center border-b px-4">
          <Logo href="/admin/dashboard" />
        </div>
        <div className="flex-1 overflow-y-auto px-3 py-5">
          <SidebarNav onNavigate={() => setMobileOpen(false)} />
        </div>
        <div className="border-t p-3">
          <HelpCard />
        </div>
      </SheetContent>
    </Sheet>
  );
}
