"use client";

import { AwardIcon, FileClockIcon, InboxIcon } from "lucide-react";

import { useAdminI18n } from "@/components/admin/AdminI18nProvider";
import { PageHeader } from "@/components/admin/PageHeader";
import { StatCard, StatCardSkeleton } from "@/components/admin/StatCard";
import { ErrorState } from "@/components/shared/ErrorState";
import { Card } from "@/components/ui/card";
import { CertificateValidityBadge } from "@/features/certificates/components/CertificateValidityBadge";
import { certificateEditHref } from "@/features/certificates/components/certificateColumns";
import { AttentionList } from "@/features/dashboard/components/widgets";
import { useDashboardOverview } from "@/features/dashboard/hooks";

export function DashboardView() {
  const { data, error, refetch } = useDashboardOverview();
  const { t, formatDate, formatNumber } = useAdminI18n();
  const d = t.dashboard;
  const certificates = data && [...data.certificates.expired, ...data.certificates.expiring];

  return (
    <div className="grid gap-6">
      <PageHeader title={d.title} description={d.description} />

      {error ? (
        <Card>
          <ErrorState description={d.loadError} onRetry={refetch} />
        </Card>
      ) : (
        <>
          <section aria-label={d.description} className="grid gap-4 sm:grid-cols-3">
            {!data || !certificates ? (
              [0, 1, 2].map((key) => <StatCardSkeleton key={key} />)
            ) : (
              <>
                <StatCard label={d.stats.newApplications} icon={InboxIcon} value={formatNumber(data.newApplications.total)} />
                <StatCard label={d.stats.drafts} icon={FileClockIcon} value={formatNumber(data.drafts.length)} />
                <StatCard label={d.stats.certificates} icon={AwardIcon} value={formatNumber(certificates.length)} />
              </>
            )}
          </section>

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
                detail: certificate.name.ru,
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
        </>
      )}
    </div>
  );
}
