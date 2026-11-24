"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { AwardIcon, PlusIcon, SearchXIcon } from "lucide-react";

import { publishStatusOptions, type PublishStatus } from "@/lib/publish-status";
import { useAdminI18n } from "@/components/admin/AdminI18nProvider";
import { useTableState } from "@/hooks/use-table-state";
import { DataTable } from "@/components/admin/DataTable";
import { EmptyState } from "@/components/admin/EmptyState";
import { PageHeader } from "@/components/admin/PageHeader";
import { TableToolbar } from "@/components/admin/TableToolbar";
import { ErrorState } from "@/components/shared/ErrorState";
import { FilterSelect } from "@/components/shared/FilterSelect";
import { SearchInput } from "@/components/shared/SearchInput";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getCertificateColumns } from "@/features/certificates/components/certificateColumns";
import { DeleteCertificateDialog } from "@/features/certificates/components/DeleteCertificateDialog";
import { validityOptions } from "@/features/certificates/constants";
import { useCertificates } from "@/features/certificates/hooks";
import type { Certificate, CertificateFilters, CertificateValidity } from "@/features/certificates/types";

const INITIAL_FILTERS: CertificateFilters = { status: "all", validity: "all" };
const CREATE_HREF = "/admin/certificates/create";

function CreateButton() {
  const { t } = useAdminI18n();
  return (
    <Button asChild>
      <Link href={CREATE_HREF}>
        <PlusIcon />
        {t.certificates.list.add}
      </Link>
    </Button>
  );
}

export function CertificatesListView() {
  const table = useTableState({ initialFilters: INITIAL_FILTERS, initialSort: { id: "code", direction: "asc" } });
  const list = useCertificates(table.query);
  const [toDelete, setToDelete] = useState<Certificate | null>(null);
  const i18n = useAdminI18n();
  const { t } = i18n;
  const l = t.certificates.list;
  const columns = useMemo(() => getCertificateColumns({ onDelete: setToDelete, i18n }), [i18n]);

  return (
    <div className="flex flex-col gap-6 md:min-h-0 md:flex-1">
      <PageHeader
        title={t.certificates.titles.list}
        description={l.description}
        actions={<CreateButton />}
      />

      <Card className="overflow-hidden md:min-h-0 md:flex-1">
        <div className="overflow-x-auto border-b px-4 pt-3">
          <Tabs value={table.filters.status} onValueChange={(value) => table.setFilter("status", value as PublishStatus | "all")}>
            <TabsList variant="underline" className="border-b-0">
              <TabsTrigger value="all">{l.allTab}</TabsTrigger>
              {publishStatusOptions(t.shell.status).map((option) => (
                <TabsTrigger key={option.value} value={option.value}>
                  {option.label}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </div>

        <TableToolbar
          search={<SearchInput value={table.search} onChange={table.setSearch} placeholder={l.search} />}
          filters={
            <FilterSelect<CertificateValidity>
              label={l.validityFilter}
              value={table.filters.validity}
              onChange={(value) => table.setFilter("validity", value)}
              options={validityOptions(t.certificates.validity)}
              allLabel={l.anyValidity}
            />
          }
          hasActiveFilters={table.hasActiveFilters}
          onReset={table.resetFilters}
        />

        {list.error ? (
          <ErrorState description={l.loadError} onRetry={list.reload} />
        ) : (
          <DataTable
            columns={columns}
            data={list.items}
            getRowId={(certificate) => certificate.id}
            isLoading={list.isLoading}
            hasMore={list.hasMore}
            isLoadingMore={list.isLoadingMore}
            onLoadMore={list.loadMore}
            total={list.total}
            loadingRows={5}
            sort={table.sort}
            onSortChange={table.setSort}
            emptyState={
              table.hasActiveFilters ? (
                <EmptyState
                  icon={SearchXIcon}
                  title={l.emptyFilteredTitle}
                  description={l.emptyFilteredText}
                  action={
                    <Button variant="outline" onClick={table.resetFilters}>
                      {t.shell.actions.clearFilters}
                    </Button>
                  }
                />
              ) : (
                <EmptyState
                  icon={AwardIcon}
                  title={l.emptyTitle}
                  description={l.emptyText}
                  action={<CreateButton />}
                />
              )
            }
          />
        )}
      </Card>

      <DeleteCertificateDialog
        certificate={toDelete}
        onOpenChange={(open) => !open && setToDelete(null)}
        onDeleted={list.reload}
      />
    </div>
  );
}
