"use client";

import Link from "next/link";
import { FileClockIcon, NewspaperIcon, PackageIcon, PenLineIcon, PlusIcon, UsersIcon } from "lucide-react";

import { formatNumber } from "@/lib/format";
import { PageHeader } from "@/components/admin/PageHeader";
import { StatCard, StatCardSkeleton } from "@/components/admin/StatCard";
import { ErrorState } from "@/components/shared/ErrorState";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { currentUser } from "@/features/auth/mockData";
import { ChartCardSkeleton, VisitsChart } from "@/features/dashboard/components/VisitsChart";
import { CatalogOverview, LatestNews, QuickActions, RecentActivity } from "@/features/dashboard/components/widgets";
import { useDashboardOverview } from "@/features/dashboard/hooks";

export function DashboardView() {
  const { data, isLoading, error, refetch } = useDashboardOverview();
  const showSkeleton = isLoading && !data;

  return (
    <div className="grid gap-6">
      <PageHeader
        title={`Welcome back, ${currentUser.name.split(" ")[0]}`}
        description="Everything that is live on the JASMÍN website, at a glance."
        actions={
          <>
            <Button asChild variant="outline">
              <Link href="/admin/products/create">
                <PlusIcon />
                Add product
              </Link>
            </Button>
            <Button asChild>
              <Link href="/admin/news/create">
                <PenLineIcon />
                New article
              </Link>
            </Button>
          </>
        }
      />

      {error ? (
        <Card>
          <ErrorState description="We couldn't load the dashboard." onRetry={refetch} />
        </Card>
      ) : (
        <>
          <section aria-label="Content overview" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {showSkeleton || !data ? (
              [0, 1, 2, 3].map((key) => <StatCardSkeleton key={key} />)
            ) : (
              <>
                <StatCard label="Products in catalog" icon={PackageIcon} value={formatNumber(data.stats.publishedProducts)} />
                <StatCard label="Published news" icon={NewspaperIcon} value={formatNumber(data.stats.publishedNews)} />
                <StatCard label="Drafts" icon={FileClockIcon} value={formatNumber(data.stats.drafts)} />
                <StatCard label="Team members" icon={UsersIcon} value={formatNumber(data.stats.teamMembers)} />
              </>
            )}
          </section>

          <div className="grid gap-6 xl:grid-cols-3">
            {showSkeleton || !data ? <ChartCardSkeleton className="xl:col-span-2" /> : <VisitsChart data={data.visits} className="xl:col-span-2" />}
            <QuickActions />
          </div>

          <div className="grid gap-6 xl:grid-cols-3">
            <LatestNews className="xl:col-span-2" />
            <RecentActivity items={data?.activity} isLoading={showSkeleton} />
          </div>

          <CatalogOverview />
        </>
      )}
    </div>
  );
}
