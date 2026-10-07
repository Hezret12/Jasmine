"use client";

import { useState } from "react";
import { toast } from "sonner";
import { DollarSignIcon, DownloadIcon, PackageIcon, ShoppingCartIcon, UsersIcon } from "lucide-react";

import { formatCurrency, formatNumber } from "@/lib/format";
import { PageHeader } from "@/components/admin/PageHeader";
import { StatCard, StatCardSkeleton } from "@/components/admin/StatCard";
import { ErrorState } from "@/components/shared/ErrorState";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { currentUser } from "@/features/auth/mockData";
import { ChartCardSkeleton, OrdersChart, RevenueChart, UserGrowthChart } from "@/features/dashboard/components/charts";
import { RecentActivity, RecentOrders, TopProducts } from "@/features/dashboard/components/widgets";
import { useDashboardOverview } from "@/features/dashboard/hooks";

const RANGES = [
  { value: "7d", label: "Last 7 days" },
  { value: "30d", label: "Last 30 days" },
  { value: "90d", label: "Last 90 days" },
  { value: "12m", label: "Last 12 months" },
];

export function DashboardView() {
  const [range, setRange] = useState("30d");
  const { data, isLoading, error, refetch } = useDashboardOverview(range);
  const showSkeleton = isLoading && !data;

  return (
    <div className="grid gap-6">
      <PageHeader
        title={`Welcome back, ${currentUser.name.split(" ")[0]}`}
        description="Here's how JASMÍN sales are performing."
        actions={
          <>
            <Select value={range} onValueChange={setRange}>
              <SelectTrigger className="w-40" aria-label="Date range">
                <SelectValue />
              </SelectTrigger>
              <SelectContent align="end">
                {RANGES.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button onClick={() => toast.success("Report is being generated", { description: "You'll get an email when it's ready." })}>
              <DownloadIcon />
              <span className="hidden sm:inline">Download report</span>
              <span className="sm:hidden">Report</span>
            </Button>
          </>
        }
      />

      {error ? (
        <Card>
          <ErrorState description="We couldn't load your dashboard metrics." onRetry={refetch} />
        </Card>
      ) : (
        <>
          <section aria-label="Key metrics" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {showSkeleton || !data ? (
              [0, 1, 2, 3].map((key) => <StatCardSkeleton key={key} />)
            ) : (
              <>
                <StatCard label="Total revenue" icon={DollarSignIcon} value={formatCurrency(data.stats.revenue.value, { maximumFractionDigits: 0 })} change={data.stats.revenue.change} />
                <StatCard label="Total orders" icon={ShoppingCartIcon} value={formatNumber(data.stats.totalOrders.value)} change={data.stats.totalOrders.change} />
                <StatCard label="Total users" icon={UsersIcon} value={formatNumber(data.stats.totalUsers.value)} change={data.stats.totalUsers.change} />
                <StatCard label="Total products" icon={PackageIcon} value={formatNumber(data.stats.totalProducts.value)} change={data.stats.totalProducts.change} />
              </>
            )}
          </section>

          <div className="grid gap-6 xl:grid-cols-3">
            {showSkeleton || !data ? (
              <>
                <ChartCardSkeleton className="xl:col-span-2" />
                <ChartCardSkeleton />
              </>
            ) : (
              <>
                <RevenueChart data={data.revenue} className="xl:col-span-2" />
                <OrdersChart data={data.orders} />
              </>
            )}
          </div>

          <div className="grid gap-6 xl:grid-cols-3">
            <RecentOrders className="xl:col-span-2" />
            <RecentActivity items={data?.activity} isLoading={showSkeleton} />
          </div>

          <div className="grid gap-6 xl:grid-cols-3">
            {showSkeleton || !data ? (
              <ChartCardSkeleton className="xl:col-span-2" />
            ) : (
              <UserGrowthChart data={data.userGrowth} className="xl:col-span-2" />
            )}
            <TopProducts items={data?.topProducts} isLoading={showSkeleton} />
          </div>
        </>
      )}
    </div>
  );
}
