"use client";

import { useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { formatCompactNumber, formatCurrency, formatNumber } from "@/lib/format";
import { ChartLegend, ChartTooltip, chartAxisProps, chartGridProps } from "@/components/shared/charts";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { DashboardOverview } from "@/features/dashboard/types";

const INITIAL_SIZE = { width: 600, height: 280 };

export function ChartCardSkeleton({ className }: { className?: string }) {
  return (
    <Card className={className}>
      <CardHeader>
        <Skeleton className="h-5 w-40" />
        <Skeleton className="h-4 w-56" />
      </CardHeader>
      <CardContent>
        <Skeleton className="h-64 w-full" />
      </CardContent>
    </Card>
  );
}

const REVENUE_RANGES = { "12m": 12, "6m": 6, "3m": 3 } as const;

export function RevenueChart({ data, className }: { data: DashboardOverview["revenue"]; className?: string }) {
  const [range, setRange] = useState<keyof typeof REVENUE_RANGES>("12m");
  const visible = data.slice(-REVENUE_RANGES[range]);
  const total = visible.reduce((sum, point) => sum + point.revenue, 0);

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>Revenue overview</CardTitle>
        <CardDescription>
          <span className="font-medium text-foreground tabular-nums">{formatCurrency(total, { maximumFractionDigits: 0 })}</span>{" "}
          in the selected period
        </CardDescription>
        <CardAction>
          <Tabs value={range} onValueChange={(value) => setRange(value as keyof typeof REVENUE_RANGES)}>
            <TabsList className="h-8">
              <TabsTrigger value="12m" className="text-xs">12M</TabsTrigger>
              <TabsTrigger value="6m" className="text-xs">6M</TabsTrigger>
              <TabsTrigger value="3m" className="text-xs">3M</TabsTrigger>
            </TabsList>
          </Tabs>
        </CardAction>
      </CardHeader>
      <CardContent className="grid gap-4 pt-4">
        <ChartLegend
          items={[
            { label: "This year", color: "var(--chart-1)" },
            { label: "Last year", color: "var(--chart-2)" },
          ]}
        />
        <div className="h-64 sm:h-72">
          <ResponsiveContainer width="100%" height="100%" initialDimension={INITIAL_SIZE}>
            <AreaChart data={visible} margin={{ left: -8, right: 8, top: 4 }}>
              <defs>
                <linearGradient id="revenueFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--chart-1)" stopOpacity={0.22} />
                  <stop offset="100%" stopColor="var(--chart-1)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid {...chartGridProps} />
              <XAxis dataKey="month" {...chartAxisProps} />
              <YAxis {...chartAxisProps} width={52} tickFormatter={(value: number) => `$${formatCompactNumber(value)}`} />
              <Tooltip
                content={(props) => (
                  <ChartTooltip
                    {...props}
                    labels={{ revenue: "This year", previous: "Last year" }}
                    valueFormatter={(value) => formatCurrency(value, { maximumFractionDigits: 0 })}
                  />
                )}
              />
              <Area type="monotone" dataKey="previous" stroke="var(--chart-2)" strokeWidth={1.5} strokeDasharray="4 4" fill="none" />
              <Area type="monotone" dataKey="revenue" stroke="var(--chart-1)" strokeWidth={2} fill="url(#revenueFill)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}

export function OrdersChart({ data, className }: { data: DashboardOverview["orders"]; className?: string }) {
  const total = data.reduce((sum, point) => sum + point.orders, 0);

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>Orders overview</CardTitle>
        <CardDescription>
          <span className="font-medium text-foreground tabular-nums">{formatNumber(total)}</span> orders in the last 7 days
        </CardDescription>
      </CardHeader>
      <CardContent className="grid gap-4 pt-4">
        <ChartLegend
          items={[
            { label: "Orders", color: "var(--chart-1)" },
            { label: "Returns", color: "var(--chart-3)" },
          ]}
        />
        <div className="h-64 sm:h-72">
          <ResponsiveContainer width="100%" height="100%" initialDimension={INITIAL_SIZE}>
            <BarChart data={data} margin={{ left: -16, right: 4, top: 4 }} barGap={4}>
              <CartesianGrid {...chartGridProps} />
              <XAxis dataKey="day" {...chartAxisProps} />
              <YAxis {...chartAxisProps} width={44} />
              <Tooltip
                cursor={{ fill: "var(--muted)", opacity: 0.6 }}
                content={(props) => <ChartTooltip {...props} labels={{ orders: "Orders", returns: "Returns" }} valueFormatter={formatNumber} />}
              />
              <Bar dataKey="orders" fill="var(--chart-1)" radius={[4, 4, 0, 0]} maxBarSize={28} />
              <Bar dataKey="returns" fill="var(--chart-3)" radius={[4, 4, 0, 0]} maxBarSize={28} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}

export function UserGrowthChart({ data, className }: { data: DashboardOverview["userGrowth"]; className?: string }) {
  const latest = data[data.length - 1];

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>User growth</CardTitle>
        <CardDescription>
          <span className="font-medium text-foreground tabular-nums">+{formatNumber(latest.newUsers)}</span> new users this month
        </CardDescription>
      </CardHeader>
      <CardContent className="grid gap-4 pt-4">
        <ChartLegend
          items={[
            { label: "Active users", color: "var(--chart-1)" },
            { label: "New sign-ups", color: "var(--chart-4)" },
          ]}
        />
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%" initialDimension={INITIAL_SIZE}>
            <LineChart data={data} margin={{ left: -8, right: 8, top: 4 }}>
              <CartesianGrid {...chartGridProps} />
              <XAxis dataKey="month" {...chartAxisProps} />
              <YAxis {...chartAxisProps} width={44} tickFormatter={(value: number) => formatCompactNumber(value)} />
              <Tooltip
                content={(props) => (
                  <ChartTooltip {...props} labels={{ activeUsers: "Active users", newUsers: "New sign-ups" }} valueFormatter={formatNumber} />
                )}
              />
              <Line type="monotone" dataKey="activeUsers" stroke="var(--chart-1)" strokeWidth={2} dot={false} activeDot={{ r: 4 }} />
              <Line type="monotone" dataKey="newUsers" stroke="var(--chart-4)" strokeWidth={2} dot={false} activeDot={{ r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
