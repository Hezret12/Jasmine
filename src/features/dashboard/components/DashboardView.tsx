"use client";

import { AwardIcon, FileClockIcon, InboxIcon } from "lucide-react";

import { formatDate, formatNumber } from "@/lib/format";
import { PageHeader } from "@/components/admin/PageHeader";
import { StatCard, StatCardSkeleton } from "@/components/admin/StatCard";
import { ErrorState } from "@/components/shared/ErrorState";
import { Card } from "@/components/ui/card";
import { GENERAL_APPLICATION_LABEL } from "@/features/careers/components/applicationColumns";
import { CertificateValidityBadge } from "@/features/certificates/components/CertificateValidityBadge";
import { certificateEditHref } from "@/features/certificates/components/certificateColumns";
import { AttentionList } from "@/features/dashboard/components/widgets";
import { useDashboardOverview } from "@/features/dashboard/hooks";

export function DashboardView() {
  const { data, error, refetch } = useDashboardOverview();
  const certificates = data && [...data.certificates.expired, ...data.certificates.expiring];

  return (
    <div className="grid gap-6">
      <PageHeader title="Dashboard" description="What needs your attention on the JASMÍN website." />

      {error ? (
        <Card>
          <ErrorState description="We couldn't load the dashboard." onRetry={refetch} />
        </Card>
      ) : (
        <>
          <section aria-label="Needs attention" className="grid gap-4 sm:grid-cols-3">
            {!data || !certificates ? (
              [0, 1, 2].map((key) => <StatCardSkeleton key={key} />)
            ) : (
              <>
                <StatCard label="New applications" icon={InboxIcon} value={formatNumber(data.newApplications.total)} />
                <StatCard label="Drafts" icon={FileClockIcon} value={formatNumber(data.drafts.length)} />
                <StatCard label="Certificates to renew" icon={AwardIcon} value={formatNumber(certificates.length)} />
              </>
            )}
          </section>

          <div className="grid items-start gap-6 xl:grid-cols-2">
            <AttentionList
              title="New applications"
              description="Candidates waiting for a first look"
              emptyText="No new applications."
              viewAllHref="/admin/applications"
              items={data?.newApplications.items.map((application) => ({
                id: application.id,
                href: "/admin/applications",
                title: application.name,
                detail: `${application.vacancyTitle ?? GENERAL_APPLICATION_LABEL} · ${formatDate(application.createdAt, "dateTime")}`,
              }))}
            />
            <AttentionList
              title="Certificates to renew"
              description="Expired certificates are hidden from the site"
              emptyText="Every published certificate is valid."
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
              title="Drafts"
              description="Not visible on the site until published"
              emptyText="No drafts."
              items={data?.drafts.map((draft) => ({ id: draft.href, href: draft.href, title: draft.title, detail: draft.section }))}
            />
          </div>
        </>
      )}
    </div>
  );
}
