"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { BriefcaseIcon, PlusIcon, SearchXIcon } from "lucide-react";

import { PUBLISH_STATUSES, type PublishStatus } from "@/lib/publish-status";
import { useAdminI18n } from "@/components/admin/AdminI18nProvider";
import { useTableState } from "@/hooks/use-table-state";
import { DataTable } from "@/components/admin/DataTable";
import { EmptyState } from "@/components/admin/EmptyState";
import { PageHeader } from "@/components/admin/PageHeader";
import { TableToolbar } from "@/components/admin/TableToolbar";
import { ErrorState } from "@/components/shared/ErrorState";
import { SearchInput } from "@/components/shared/SearchInput";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { VacancyWithCount } from "@/features/careers/api";
import { DeleteVacancyDialog } from "@/features/careers/components/DeleteVacancyDialog";
import { getVacancyColumns } from "@/features/careers/components/vacancyColumns";
import { useVacancyList } from "@/features/careers/hooks";
import type { VacancyFilters } from "@/features/careers/types";

const INITIAL_FILTERS: VacancyFilters = { status: "all" };
const CREATE_HREF = "/admin/vacancies/create";

function CreateButton() {
  const { t } = useAdminI18n();
  return (
    <Button asChild>
      <Link href={CREATE_HREF}>
        <PlusIcon />
        {t.careers.vacancies.add}
      </Link>
    </Button>
  );
}

export function VacancyListView() {
  const table = useTableState({ initialFilters: INITIAL_FILTERS, initialSort: { id: "publishedAt", direction: "desc" } });
  const list = useVacancyList(table.query);
  const [toDelete, setToDelete] = useState<VacancyWithCount | null>(null);
  const i18n = useAdminI18n();
  const { t } = i18n;
  const l = t.careers.vacancies;
  const columns = useMemo(() => getVacancyColumns({ onDelete: setToDelete, i18n }), [i18n]);

  return (
    <div className="flex flex-col gap-6 md:min-h-0 md:flex-1">
      <PageHeader
        title={t.careers.titles.vacancies}
        description={l.description}
        actions={<CreateButton />}
      />

      <Card className="overflow-hidden md:min-h-0 md:flex-1">
        <div className="overflow-x-auto border-b px-4 pt-3">
          <Tabs value={table.filters.status} onValueChange={(value) => table.setFilter("status", value as PublishStatus | "all")}>
            <TabsList variant="underline" className="border-b-0">
              <TabsTrigger value="all">{l.allTab}</TabsTrigger>
              {PUBLISH_STATUSES.map((status) => (
                <TabsTrigger key={status} value={status}>
                  {status === "published" ? t.careers.vacancyStatus.open : t.careers.vacancyStatus.closed}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </div>

        <TableToolbar
          search={<SearchInput value={table.search} onChange={table.setSearch} placeholder={l.search} />}
          hasActiveFilters={table.hasActiveFilters}
          onReset={table.resetFilters}
        />

        {list.error ? (
          <ErrorState description={l.loadError} onRetry={list.reload} />
        ) : (
          <DataTable
            columns={columns}
            data={list.items}
            getRowId={(vacancy) => vacancy.slug}
            isLoading={list.isLoading}
            hasMore={list.hasMore}
            isLoadingMore={list.isLoadingMore}
            onLoadMore={list.loadMore}
            total={list.total}
            loadingRows={4}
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
                  icon={BriefcaseIcon}
                  title={l.emptyTitle}
                  description={l.emptyText}
                  action={<CreateButton />}
                />
              )
            }
          />
        )}
      </Card>

      <DeleteVacancyDialog vacancy={toDelete} onOpenChange={(open) => !open && setToDelete(null)} onDeleted={list.reload} />
    </div>
  );
}
