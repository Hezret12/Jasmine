import Link from "next/link";
import { ArrowRightIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useAdminI18n } from "@/components/admin/AdminI18nProvider";

export interface AttentionItem {
  id: string;
  href: string;
  title: string;
  detail: string;
  badge?: React.ReactNode;
}

interface AttentionListProps {
  title: string;
  description: string;
  /** Shown while there is nothing to act on. */
  emptyText: string;
  /** `undefined` while loading. */
  items?: AttentionItem[];
  viewAllHref?: string;
  className?: string;
}

/** A dashboard card listing items that wait for an editor, each linking to where it is handled. */
export function AttentionList({ title, description, emptyText, items, viewAllHref, className }: AttentionListProps) {
  const { t } = useAdminI18n();
  return (
    <Card className={cn("min-w-0 overflow-hidden", className)}>
      <CardHeader className="border-b">
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
        {viewAllHref && (
          <CardAction>
            <Button asChild variant="ghost" size="sm">
              <Link href={viewAllHref}>
                {t.shell.actions.viewAll}
                <ArrowRightIcon />
              </Link>
            </Button>
          </CardAction>
        )}
      </CardHeader>
      {!items ? (
        <div className="grid gap-4 p-5">
          {[0, 1, 2].map((key) => (
            <Skeleton key={key} className="h-10 w-full" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <p className="px-5 py-10 text-center text-sm text-muted-foreground">{emptyText}</p>
      ) : (
        <ul className="divide-y">
          {items.map((item) => (
            <li key={item.id}>
              <Link
                href={item.href}
                className="flex items-center gap-3 px-5 py-3 transition-colors outline-none hover:bg-accent/60 focus-visible:bg-accent/60 sm:px-6"
              >
                <span className="grid min-w-0 flex-1 leading-tight">
                  <span className="truncate text-sm font-medium">{item.title}</span>
                  <span className="truncate text-xs text-muted-foreground">{item.detail}</span>
                </span>
                {item.badge}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
