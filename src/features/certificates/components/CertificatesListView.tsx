"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { AwardIcon, EyeOffIcon, PlusIcon, SearchXIcon, TriangleAlertIcon } from "lucide-react";

import { formatDate } from "@/lib/format";
import { PUBLISH_STATUS_OPTIONS, type PublishStatus } from "@/lib/publish-status";
import { useTableState } from "@/hooks/use-table-state";
import { DataTable } from "@/components/admin/DataTable";
import { EmptyState } from "@/components/admin/EmptyState";
import { PageHeader } from "@/components/admin/PageHeader";
import { TableToolbar } from "@/components/admin/TableToolbar";
import { DataPagination } from "@/components/shared/DataPagination";
import { ErrorState } from "@/components/shared/ErrorState";
import { FilterSelect } from "@/components/shared/FilterSelect";
import { SearchInput } from "@/components/shared/SearchInput";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { certificateEditHref, getCertificateColumns } from "@/features/certificates/components/certificateColumns";
import { DeleteCertificateDialog } from "@/features/certificates/components/DeleteCertificateDialog";
import { CERTIFICATE_VALIDITY_OPTIONS } from "@/features/certificates/constants";
import { useCertificateAlerts, useCertificates } from "@/features/certificates/hooks";
import type { Certificate, CertificateFilters, CertificateValidity } from "@/features/certificates/types";
import { daysUntil } from "@/features/certificates/utils";

const INITIAL_FILTERS: CertificateFilters = { status: "all", validity: "all" };
const CREATE_HREF = "/admin/certificates/create";

function CreateButton() {
  return (
    <Button asChild>
      <Link href={CREATE_HREF}>
        <PlusIcon />
        New certificate
      </Link>
    </Button>
  );
}

/** Published certificates that need an editor: renew before expiry, or replace an expired one. */
function CertificateAlerts({ refreshKey }: { refreshKey: number }) {
  const { data } = useCertificateAlerts(refreshKey);
  if (!data || (data.expiring.length === 0 && data.expired.length === 0)) return null;

  const link = (certificate: Certificate) => (
    <Link href={certificateEditHref(certificate)} className="font-medium underline underline-offset-2">
      {certificate.code} · {certificate.number}
    </Link>
  );

  return (
    <div className="grid gap-3">
      {data.expiring.length > 0 && (
        <Alert variant="warning">
          <TriangleAlertIcon />
          <AlertTitle>{data.expiring.length === 1 ? "A certificate expires soon" : `${data.expiring.length} certificates expire soon`}</AlertTitle>
          <AlertDescription>
            <ul className="grid gap-0.5">
              {data.expiring.map((certificate) => (
                <li key={certificate.id}>
                  {link(certificate)} — expires {formatDate(certificate.expiresAt!)} (in {daysUntil(certificate.expiresAt!)} days). Upload the
                  renewed certificate before then.
                </li>
              ))}
            </ul>
          </AlertDescription>
        </Alert>
      )}
      {data.expired.length > 0 && (
        <Alert variant="info">
          <EyeOffIcon />
          <AlertTitle>{data.expired.length === 1 ? "1 expired certificate is hidden from the site" : `${data.expired.length} expired certificates are hidden from the site`}</AlertTitle>
          <AlertDescription>
            <ul className="grid gap-0.5">
              {data.expired.map((certificate) => (
                <li key={certificate.id}>
                  {link(certificate)} — expired {formatDate(certificate.expiresAt!)}. Keep it for your records or delete it.
                </li>
              ))}
            </ul>
          </AlertDescription>
        </Alert>
      )}
    </div>
  );
}

export function CertificatesListView() {
  const table = useTableState({ initialFilters: INITIAL_FILTERS, initialSort: { id: "code", direction: "asc" } });
  const { data, isLoading, error, refetch } = useCertificates(table.params);
  const [toDelete, setToDelete] = useState<Certificate | null>(null);
  const [alertsKey, setAlertsKey] = useState(0);
  const columns = useMemo(() => getCertificateColumns({ onDelete: setToDelete }), []);

  return (
    <div className="grid gap-6">
      <PageHeader
        title="Certificates"
        description="Quality and safety certificates shown on the Home and About pages. Visitors can open each document."
        actions={<CreateButton />}
      />

      <CertificateAlerts refreshKey={alertsKey} />

      <Card className="overflow-hidden">
        <div className="overflow-x-auto border-b px-4 pt-3">
          <Tabs value={table.filters.status} onValueChange={(value) => table.setFilter("status", value as PublishStatus | "all")}>
            <TabsList variant="underline" className="border-b-0">
              <TabsTrigger value="all">All certificates</TabsTrigger>
              {PUBLISH_STATUS_OPTIONS.map((option) => (
                <TabsTrigger key={option.value} value={option.value}>
                  {option.label}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </div>

        <TableToolbar
          search={<SearchInput value={table.search} onChange={table.setSearch} placeholder="Search standard, number or issuer…" />}
          filters={
            <FilterSelect<CertificateValidity>
              label="Validity"
              value={table.filters.validity}
              onChange={(value) => table.setFilter("validity", value)}
              options={CERTIFICATE_VALIDITY_OPTIONS}
              allLabel="Any"
            />
          }
          hasActiveFilters={table.hasActiveFilters}
          onReset={table.resetFilters}
        />

        {error ? (
          <ErrorState description="We couldn't load the certificates. Please try again." onRetry={refetch} />
        ) : (
          <DataTable
            columns={columns}
            data={data?.items}
            getRowId={(certificate) => certificate.id}
            isLoading={isLoading}
            loadingRows={5}
            sort={table.sort}
            onSortChange={table.setSort}
            emptyState={
              table.hasActiveFilters ? (
                <EmptyState
                  icon={SearchXIcon}
                  title="No certificates found"
                  description="No certificates match this search or filter. Try adjusting or clearing the filters."
                  action={
                    <Button variant="outline" onClick={table.resetFilters}>
                      Clear filters
                    </Button>
                  }
                />
              ) : (
                <EmptyState
                  icon={AwardIcon}
                  title="No certificates yet"
                  description="Upload your first certificate to show it on the site."
                  action={<CreateButton />}
                />
              )
            }
          />
        )}

        {data && data.total > 0 && (
          <div className="border-t px-4 py-3">
            <DataPagination
              page={data.page}
              pageSize={table.pageSize}
              total={data.total}
              onPageChange={table.setPage}
              onPageSizeChange={table.setPageSize}
            />
          </div>
        )}
      </Card>

      <DeleteCertificateDialog
        certificate={toDelete}
        onOpenChange={(open) => !open && setToDelete(null)}
        onDeleted={() => {
          refetch();
          setAlertsKey((key) => key + 1);
        }}
      />
    </div>
  );
}
