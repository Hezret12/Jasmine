"use client";

import { useState } from "react";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import { formatCompactNumber, formatNumber } from "@/lib/format";
import { ChartLegend, ChartTooltip, chartAxisProps, chartGridProps } from "@/components/shared/charts";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { DashboardOverview } from "@/features/dashboard/types";

const INITIAL_SIZE = { width: 600, height: 280 };
const RANGES = { "12m": 12, "6m": 6, "3m": 3 } as const;
type Range = keyof typeof RANGES;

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

/** Monthly visits to the public site against the same period a year earlier. */
export function VisitsChart({ data, className }: { data: DashboardOverview["visits"]; className?: string }) {
  const [range, setRange] = useState<Range>("12m");
  const visible = data.slice(-RANGES[range]);
  const total = visible.reduce((sum, point) => sum + point.visits, 0);

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>Website visits</CardTitle>
        <CardDescription>
          <span className="font-medium text-foreground tabular-nums">{formatNumber(total)}</span> visits in the selected period
        </CardDescription>
        <CardAction>
          <Tabs value={range} onValueChange={(value) => setRange(value as Range)}>
            <TabsList className="h-8">
              {(Object.keys(RANGES) as Range[]).map((value) => (
                <TabsTrigger key={value} value={value} className="text-xs uppercase">
                  {value}
                </TabsTrigger>
              ))}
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
                <linearGradient id="visitsFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--chart-1)" stopOpacity={0.22} />
                  <stop offset="100%" stopColor="var(--chart-1)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid {...chartGridProps} />
              <XAxis dataKey="month" {...chartAxisProps} />
              <YAxis {...chartAxisProps} width={52} tickFormatter={(value: number) => formatCompactNumber(value)} />
              <Tooltip
                content={(props) => (
                  <ChartTooltip {...props} labels={{ visits: "This year", previous: "Last year" }} valueFormatter={formatNumber} />
                )}
              />
              <Area type="monotone" dataKey="previous" stroke="var(--chart-2)" strokeWidth={1.5} strokeDasharray="4 4" fill="none" />
              <Area type="monotone" dataKey="visits" stroke="var(--chart-1)" strokeWidth={2} fill="url(#visitsFill)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
