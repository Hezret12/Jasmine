"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { cn } from "@/lib/utils";
import { adminNavigation, filterNavigation, isNavItemActive, type NavItem } from "@/config/navigation";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useAdminUser } from "@/components/admin/AdminUserProvider";
import { useAdminI18n } from "@/components/admin/AdminI18nProvider";

interface SidebarNavProps {
  collapsed?: boolean;
  onNavigate?: () => void;
}

function NavLink({ item, active, collapsed, onNavigate }: { item: NavItem; active: boolean; collapsed: boolean; onNavigate?: () => void }) {
  const Icon = item.icon;
  const title = useAdminI18n().t.shell.nav[item.key];

  const link = (
    <Link
      href={item.href}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      className={cn(
        "group/nav relative flex h-9 items-center gap-3 rounded-md px-2.5 text-sm font-medium text-sidebar-foreground transition-colors outline-none",
        "hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-[3px] focus-visible:ring-sidebar-ring/40",
        active && "bg-sidebar-accent text-sidebar-accent-foreground",
        collapsed && "justify-center px-0",
      )}
    >
      {active && <span aria-hidden className="absolute inset-y-2 -left-3 w-[3px] rounded-r-full bg-sidebar-primary" />}
      <Icon className={cn("size-[18px] shrink-0 text-muted-foreground group-hover/nav:text-foreground", active && "text-sidebar-primary group-hover/nav:text-sidebar-primary")} />
      {!collapsed && <span className="truncate">{title}</span>}
      {!collapsed && item.badge && (
        <span className="ml-auto rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-semibold text-primary tabular-nums">
          {item.badge}
        </span>
      )}
      {collapsed && item.badge && <span aria-hidden className="absolute top-1.5 right-1.5 size-2 rounded-full bg-primary" />}
    </Link>
  );

  if (!collapsed) return link;

  return (
    <Tooltip>
      <TooltipTrigger asChild>{link}</TooltipTrigger>
      <TooltipContent side="right">
        {title}
        {item.badge && <span className="ml-1.5 opacity-70">({item.badge})</span>}
      </TooltipContent>
    </Tooltip>
  );
}

/** Navigation list rendered from `config/navigation.ts`, shared by the sidebar and the mobile drawer. */
export function SidebarNav({ collapsed = false, onNavigate }: SidebarNavProps) {
  const pathname = usePathname();
  const user = useAdminUser();
  const { t } = useAdminI18n();
  // Hides links the role can't use; the pages themselves enforce it on the server.
  const groups = filterNavigation(adminNavigation, (permission) => permission !== "users.manage" || user?.role === "admin");

  return (
    <nav aria-label={t.shell.nav.label} className="flex flex-col gap-5">
      {groups.map((group, index) => (
        <div key={group.label ?? index} className="flex flex-col gap-1">
          {group.label &&
            (collapsed ? (
              <div aria-hidden className="mx-auto mb-1 h-px w-5 bg-sidebar-border" />
            ) : (
              <p className="px-2.5 pb-1 text-[11px] font-semibold tracking-wider text-muted-foreground/80 uppercase">
                {t.shell.nav.groups[group.label]}
              </p>
            ))}
          {group.items.map((item) => (
            <NavLink
              key={item.href}
              item={item}
              active={isNavItemActive(pathname, item.href)}
              collapsed={collapsed}
              onNavigate={onNavigate}
            />
          ))}
        </div>
      ))}
    </nav>
  );
}
