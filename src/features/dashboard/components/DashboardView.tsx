"use client";

import Link from "next/link";
import { ArrowRightIcon, InboxIcon, NewspaperIcon, PackageIcon, UserCheckIcon } from "lucide-react";

import { useAdminI18n } from "@/components/admin/AdminI18nProvider";
import { PageHeader } from "@/components/admin/PageHeader";
import { StatCard, StatCardSkeleton } from "@/components/admin/StatCard";
import { ErrorState } from "@/components/shared/ErrorState";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { CertificateValidityBadge } from "@/features/certificates/components/CertificateValidityBadge";
import { certificateEditHref } from "@/features/certificates/components/certificateColumns";
import { APPLICATION_STATUSES } from "@/features/careers/types";
import { BarList, ChartCard, ChartSkeleton, StackedBars, TrendChart } from "@/features/dashboard/components/charts";
import { AttentionList } from "@/features/dashboard/components/widgets";
import { useDashboardOverview } from "@/features/dashboard/hooks";
import { inLocale } from "@/lib/localized";

/** Percentage change, or `undefined` when there is nothing to compare with. */
function changeOf(current: number, previous: number) {
  return previous === 0 ? undefined : ((current - previous) / previous) * 100;
}

export function DashboardView() {
  const { data, error, refetch } = useDashboardOverview();
  const { t, formatDate, formatNumber } = useAdminI18n();
  const d = t.dashboard;
  const analytics = data?.analytics;
  const certificates = data && [...data.certificates.expired, ...data.certificates.expiring];
  const totalApplications = analytics ? Object.values(analytics.byStatus).reduce((sum, value) => sum + value, 0) : 0;
  const content = (section: "product" | "news") => analytics?.content.find((row) => row.section === section);

  if (error) {
    return (
      <div className="grid gap-6">
        <PageHeader title={d.title} description={d.description} />
        <Card>
          <ErrorState description={d.loadError} onRetry={refetch} />
        </Card>
      </div>
    );
  }

  return (
    <div className="grid gap-6">
      <PageHeader title={d.title} description={d.description} />

      <section aria-label={d.description} className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        {!data || !analytics ? (
          [0, 1, 2, 3].map((key) => <StatCardSkeleton key={key} />)
        ) : (
          <>
            <StatCard
              label={d.stats.applications}
              icon={InboxIcon}
              value={formatNumber(analytics.last30)}
              change={changeOf(analytics.last30, analytics.previous30)}
              changeLabel={d.stats.change}
            />
            <StatCard label={d.stats.awaiting} icon={UserCheckIcon} value={formatNumber(data.newApplications.total)} />
            <StatCard label={d.stats.products} icon={PackageIcon} value={formatNumber(content("product")?.published ?? 0)} />
            <StatCard label={d.stats.news} icon={NewspaperIcon} value={formatNumber(content("news")?.published ?? 0)} />
          </>
        )}
      </section>

      <div className="grid items-start gap-6 xl:grid-cols-3">
        <ChartCard
          className="xl:col-span-2"
          title={d.trend.title}
          description={d.trend.text}
          action={
            <Button asChild variant="ghost" size="sm">
              <Link href="/admin/applications">
                {t.shell.actions.viewAll}
                <ArrowRightIcon />
              </Link>
            </Button>
          }
        >
          {analytics ? <TrendChart data={analytics.daily} label={d.trend.count} dateLabel={d.trend.date} emptyText={d.trend.empty} /> : <ChartSkeleton />}
        </ChartCard>

        <ChartCard title={d.status.title} description={d.status.text}>
          {analytics ? (
            <BarList
              total={totalApplications}
              emptyText={d.status.empty}
              items={APPLICATION_STATUSES.map((status) => ({ key: status, label: t.careers.statuses[status], value: analytics.byStatus[status] }))}
            />
          ) : (
            <ChartSkeleton />
          )}
        </ChartCard>
      </div>

      <div className="grid items-start gap-6 xl:grid-cols-2">
        <ChartCard title={d.vacancies.title} description={d.vacancies.text}>
          {analytics ? (
            <BarList
              emptyText={d.vacancies.empty}
              items={analytics.byVacancy.map((row, index) => ({ key: `${index}-${row.title}`, label: row.title ?? d.applications.general, value: row.count }))}
            />
          ) : (
            <ChartSkeleton className="h-48" />
          )}
        </ChartCard>

        <ChartCard title={d.content.title} description={d.content.text}>
          {analytics ? (
            <StackedBars
              labels={{ published: d.content.published, draft: d.content.draft }}
              rows={analytics.content.map((row) => ({ key: row.section, label: d.drafts.sections[row.section], published: row.published, draft: row.draft }))}
            />
          ) : (
            <ChartSkeleton className="h-48" />
          )}
        </ChartCard>
      </div>

      <div className="grid items-start gap-6 xl:grid-cols-2">
        <AttentionList
          title={d.applications.title}
          description={d.applications.text}
          emptyText={d.applications.empty}
          viewAllHref="/admin/applications"
          items={data?.newApplications.items.map((application) => ({
            id: application.id,
            href: "/admin/applications",
            title: application.name,
            detail: `${application.vacancyTitle ?? d.applications.general} · ${formatDate(application.createdAt, "dateTime")}`,
          }))}
        />
        <AttentionList
          title={d.certificates.title}
          description={d.certificates.text}
          emptyText={d.certificates.empty}
          viewAllHref="/admin/certificates"
          items={certificates?.map((certificate) => ({
            id: certificate.id,
            href: certificateEditHref(certificate),
            title: certificate.code,
            detail: inLocale(certificate.name, "ru"),
            badge: <CertificateValidityBadge certificate={certificate} />,
          }))}
        />
        <AttentionList
          className="xl:col-span-2"
          title={d.drafts.title}
          description={d.drafts.text}
          emptyText={d.drafts.empty}
          items={data?.drafts.map((draft) => ({ id: draft.href, href: draft.href, title: draft.title, detail: d.drafts.sections[draft.section] }))}
        />
      </div>
    </div>
  );
}
