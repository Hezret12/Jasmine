"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRightIcon, PackageIcon, RotateCcwIcon, ShoppingBagIcon, UserPlusIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import { formatCompactNumber, formatCurrency, formatDate, formatNumber } from "@/lib/format";
import { DataTable } from "@/components/admin/DataTable";
import { EmptyState } from "@/components/admin/EmptyState";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import type { ActivityType, DashboardOverview } from "@/features/dashboard/types";
import { OrderDetailsSheet } from "@/features/orders/components/OrderDetailsSheet";
import { getOrderColumns } from "@/features/orders/components/orderColumns";
import { useRecentOrders } from "@/features/orders/hooks";
import type { Order } from "@/features/orders/types";
import { ProductThumb } from "@/features/products/components/ProductBadges";

const ACTIVITY_META: Record<ActivityType, { icon: React.ElementType; className: string }> = {
  order: { icon: ShoppingBagIcon, className: "bg-primary/10 text-primary" },
  product: { icon: PackageIcon, className: "bg-info/12 text-info" },
  user: { icon: UserPlusIcon, className: "bg-success/12 text-success" },
  refund: { icon: RotateCcwIcon, className: "bg-destructive/10 text-destructive" },
};

export function RecentActivity({ items, isLoading, className }: { items?: DashboardOverview["activity"]; isLoading: boolean; className?: string }) {
  return (
    <Card className={className}>
      <CardHeader className="border-b">
        <CardTitle>Recent activity</CardTitle>
        <CardDescription>What&apos;s happening across your workspace</CardDescription>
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
                  {item.meta && <span className="shrink-0 text-sm font-medium tabular-nums">{item.meta}</span>}
                </li>
              );
            })}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}

export function RecentOrders({ className }: { className?: string }) {
  const { data, isLoading } = useRecentOrders(6);
  const [selected, setSelected] = useState<Order | null>(null);
  const columns = useMemo(() => getOrderColumns({ onView: setSelected, compact: true }), []);

  return (
    <Card className={cn("overflow-hidden", className)}>
      <CardHeader className="border-b">
        <CardTitle>Recent orders</CardTitle>
        <CardDescription>Latest orders from distributors and retail partners</CardDescription>
        <CardAction>
          <Button asChild variant="ghost" size="sm">
            <Link href="/admin/orders">
              View all
              <ArrowRightIcon />
            </Link>
          </Button>
        </CardAction>
      </CardHeader>
      <DataTable
        columns={columns}
        data={data}
        getRowId={(order) => order.id}
        isLoading={isLoading}
        loadingRows={6}
        emptyState={<EmptyState icon={ShoppingBagIcon} title="No orders yet" description="New orders will show up here." />}
      />
      <OrderDetailsSheet order={selected} onOpenChange={(open) => !open && setSelected(null)} />
    </Card>
  );
}

export function TopProducts({ items, isLoading, className }: { items?: DashboardOverview["topProducts"]; isLoading: boolean; className?: string }) {
  const maxRevenue = Math.max(...(items ?? []).map((item) => item.revenue), 1);

  return (
    <Card className={className}>
      <CardHeader className="border-b">
        <CardTitle>Top products</CardTitle>
        <CardDescription>By revenue this month</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-4">
        {isLoading || !items
          ? [0, 1, 2, 3, 4].map((key) => <Skeleton key={key} className="h-10 w-full" />)
          : items.map((item) => (
              <Link key={item.id} href={`/admin/products/${item.id}`} className="group grid gap-2 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring/40">
                <div className="flex items-center gap-3">
                  <ProductThumb category={item.category} image={item.image} className="size-9" />
                  <div className="grid min-w-0 flex-1 leading-tight">
                    <span className="truncate text-sm font-medium group-hover:text-primary">{item.name}</span>
                    <span className="text-xs text-muted-foreground">{formatNumber(item.unitsSold)} sold</span>
                  </div>
                  <span className="text-sm font-medium tabular-nums">{formatCurrency(item.revenue, { notation: "compact", maximumFractionDigits: 1 })}</span>
                </div>
                <div className="h-1 overflow-hidden rounded-full bg-muted">
                  <div className="h-full rounded-full bg-primary/70" style={{ width: `${(item.revenue / maxRevenue) * 100}%` }} />
                </div>
              </Link>
            ))}
        {!isLoading && items && (
          <p className="text-xs text-muted-foreground">
            Total {formatCurrency(items.reduce((sum, item) => sum + item.revenue, 0), { maximumFractionDigits: 0 })} from top 5
          </p>
        )}
      </CardContent>
    </Card>
  );
}
