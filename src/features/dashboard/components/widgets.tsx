"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ArrowRightIcon,
  ExternalLinkIcon,
  FilePenLineIcon,
  NewspaperIcon,
  PackageIcon,
  PackagePlusIcon,
  PenLineIcon,
  UserPlusIcon,
  type LucideIcon,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { formatDate } from "@/lib/format";
import { EmptyState } from "@/components/admin/EmptyState";
import { PublishStatusBadge } from "@/components/shared/PublishStatusBadge";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { getFlavorCategoryLabel } from "@/features/catalog/constants";
import { productEditHref } from "@/features/catalog/components/productColumns";
import { useFlavors } from "@/features/catalog/hooks";
import type { ActivityType, DashboardOverview } from "@/features/dashboard/types";
import { NewsIdentity, newsEditHref } from "@/features/news/components/newsColumns";
import { useNewsList } from "@/features/news/hooks";

/* -------------------------------------------------------------------------- */

const QUICK_ACTIONS: { title: string; description: string; href: string; icon: LucideIcon; external?: boolean }[] = [
  { title: "Write an article", description: "Publish news in Russian, Turkmen and English", href: "/admin/news/create", icon: PenLineIcon },
  { title: "Add a product", description: "Add a flavour to the catalog", href: "/admin/products/create", icon: PackagePlusIcon },
  { title: "Edit site content", description: "Change any text on the website", href: "/admin/content", icon: FilePenLineIcon },
  { title: "Open the website", description: "See what visitors see", href: "/", icon: ExternalLinkIcon, external: true },
];

export function QuickActions({ className }: { className?: string }) {
  return (
    <Card className={className}>
      <CardHeader className="border-b">
        <CardTitle>Quick actions</CardTitle>
        <CardDescription>The things you do most often</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-2 py-3">
        {QUICK_ACTIONS.map(({ title, description, href, icon: Icon, external }) => (
          <Link
            key={href}
            href={href}
            target={external ? "_blank" : undefined}
            className="group flex items-center gap-3 rounded-xl p-2.5 transition-colors outline-none hover:bg-accent focus-visible:ring-[3px] focus-visible:ring-ring/40"
          >
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
              <Icon className="size-5" />
            </span>
            <span className="grid min-w-0 flex-1 leading-tight">
              <span className="text-sm font-medium">{title}</span>
              <span className="truncate text-xs text-muted-foreground">{description}</span>
            </span>
            <ArrowRightIcon className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-foreground" />
          </Link>
        ))}
      </CardContent>
    </Card>
  );
}

/* -------------------------------------------------------------------------- */

const LATEST_NEWS_PARAMS = { page: 1, pageSize: 5 };

export function LatestNews({ className }: { className?: string }) {
  const { data, isLoading } = useNewsList(LATEST_NEWS_PARAMS);

  return (
    <Card className={cn("overflow-hidden", className)}>
      <CardHeader className="border-b">
        <CardTitle>Latest news</CardTitle>
        <CardDescription>Most recent articles, including drafts</CardDescription>
        <CardAction>
          <Button asChild variant="ghost" size="sm">
            <Link href="/admin/news">
              View all
              <ArrowRightIcon />
            </Link>
          </Button>
        </CardAction>
      </CardHeader>
      {isLoading || !data ? (
        <div className="grid gap-4 p-5">
          {[0, 1, 2, 3].map((key) => (
            <Skeleton key={key} className="h-11 w-full" />
          ))}
        </div>
      ) : data.items.length === 0 ? (
        <EmptyState icon={NewspaperIcon} title="No news yet" description="Published articles will show up here." />
      ) : (
        <ul className="divide-y">
          {data.items.map((article) => (
            <li key={article.slug}>
              <Link
                href={newsEditHref(article)}
                className="flex items-center gap-4 px-5 py-3 transition-colors outline-none hover:bg-accent/60 focus-visible:bg-accent/60 sm:px-6"
              >
                <div className="min-w-0 flex-1">
                  <NewsIdentity article={article} />
                </div>
                <span className="hidden shrink-0 text-sm text-muted-foreground sm:block">{formatDate(article.publishedAt)}</span>
                <PublishStatusBadge status={article.status} />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

/* -------------------------------------------------------------------------- */

const CATALOG_PARAMS = { page: 1, pageSize: 100 };

export function CatalogOverview({ className }: { className?: string }) {
  const { data, isLoading } = useFlavors(CATALOG_PARAMS);

  return (
    <Card className={className}>
      <CardHeader className="border-b">
        <CardTitle>Catalog</CardTitle>
        <CardDescription>Flavours in the order they appear on the site</CardDescription>
        <CardAction>
          <Button asChild variant="ghost" size="sm">
            <Link href="/admin/products">
              Manage
              <ArrowRightIcon />
            </Link>
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent>
        {isLoading || !data ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[0, 1, 2, 3].map((key) => (
              <Skeleton key={key} className="h-20 w-full rounded-xl" />
            ))}
          </div>
        ) : data.items.length === 0 ? (
          <EmptyState icon={PackageIcon} title="The catalog is empty" description="Add the first flavour to show it on the site." />
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {data.items.map((flavor) => (
              <li key={flavor.slug}>
                <Link
                  href={productEditHref(flavor)}
                  className="group flex items-center gap-3 rounded-xl border p-2.5 transition-[border-color,box-shadow] outline-none hover:border-primary/40 hover:shadow-sm focus-visible:ring-[3px] focus-visible:ring-ring/40"
                >
                  <span className="relative block size-14 shrink-0 overflow-hidden rounded-lg bg-muted">
                    <Image src={flavor.image} alt="" fill sizes="56px" className="object-cover transition-transform duration-500 group-hover:scale-110" />
                  </span>
                  <span className="grid min-w-0 gap-1 leading-tight">
                    <span className="truncate text-sm font-medium group-hover:text-primary">{flavor.name}</span>
                    <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <span aria-hidden className="size-2 rounded-full" style={{ backgroundColor: flavor.accent }} />
                      {getFlavorCategoryLabel(flavor.category)}
                      {flavor.status === "draft" && <span className="font-medium text-foreground/70">· Draft</span>}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}

/* -------------------------------------------------------------------------- */

const ACTIVITY_META: Record<ActivityType, { icon: LucideIcon; className: string }> = {
  news: { icon: NewspaperIcon, className: "bg-primary/10 text-primary" },
  product: { icon: PackageIcon, className: "bg-info/12 text-info" },
  content: { icon: FilePenLineIcon, className: "bg-warning/20 text-warning-foreground" },
  user: { icon: UserPlusIcon, className: "bg-success/12 text-success" },
};

export function RecentActivity({ items, isLoading, className }: { items?: DashboardOverview["activity"]; isLoading: boolean; className?: string }) {
  return (
    <Card className={className}>
      <CardHeader className="border-b">
        <CardTitle>Recent activity</CardTitle>
        <CardDescription>Latest changes made by the team</CardDescription>
      </CardHeader>
      <CardContent className="py-2">
        {isLoading || !items ? (
          <div className="grid gap-5 py-3">
            {[0, 1, 2, 3, 4].map((key) => (
              <div key={key} className="flex gap-3">
                <Skeleton className="size-8 rounded-full" />
                <div className="grid flex-1 gap-2">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-3 w-24" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <ul className="divide-y">
            {items.map((item) => {
              const { icon: Icon, className: tone } = ACTIVITY_META[item.type];
              return (
                <li key={item.id} className="flex gap-3 py-3">
                  <span className={cn("grid size-8 shrink-0 place-items-center rounded-full", tone)}>
                    <Icon className="size-4" />
                  </span>
                  <div className="grid min-w-0 flex-1 gap-0.5">
                    <p className="text-sm leading-snug">
                      <span className="font-medium">{item.actor}</span> <span className="text-muted-foreground">{item.message}</span>
                    </p>
                    <p className="text-xs text-muted-foreground">{formatDate(item.date, "dateTime")}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
