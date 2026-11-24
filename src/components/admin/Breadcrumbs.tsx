"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRightIcon } from "lucide-react";

import { NAV_SEGMENTS, type NavSegment } from "@/config/navigation";
import { useAdminI18n } from "@/components/admin/AdminI18nProvider";

const isNavSegment = (segment: string): segment is NavSegment => (NAV_SEGMENTS as readonly string[]).includes(segment);

/** Builds breadcrumbs from the URL. Unknown segments (ids) are shown as "Details", without a link. */
export function Breadcrumbs() {
  const pathname = usePathname();
  const { t } = useAdminI18n();
  const segments = pathname.split("/").filter(Boolean).slice(1); // drop "admin"

  const crumbs = segments.map((segment, index) => ({
    href: `/admin/${segments.slice(0, index + 1).join("/")}`,
    label: isNavSegment(segment) ? t.shell.nav[segment] : t.shell.nav.details,
    hasPage: isNavSegment(segment),
  }));

  if (crumbs.length === 0) return null;

  return (
    <nav aria-label={t.shell.nav.breadcrumb} className="min-w-0">
      <ol className="flex items-center gap-1.5 text-sm">
        {crumbs.map((crumb, index) => {
          const last = index === crumbs.length - 1;
          return (
            <li key={crumb.href} className="flex min-w-0 items-center gap-1.5">
              {index > 0 && <ChevronRightIcon aria-hidden className="size-3.5 shrink-0 text-muted-foreground/60" />}
              {last ? (
                <span aria-current="page" className="truncate font-medium">
                  {crumb.label}
                </span>
              ) : !crumb.hasPage ? (
                <span className="truncate text-muted-foreground">{crumb.label}</span>
              ) : (
                <Link href={crumb.href} className="truncate text-muted-foreground transition-colors hover:text-foreground">
                  {crumb.label}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
