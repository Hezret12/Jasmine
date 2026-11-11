"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { BriefcaseIcon, PlusIcon, SearchXIcon } from "lucide-react";

import { PUBLISH_STATUS_OPTIONS, type PublishStatus } from "@/lib/publish-status";
import { useTableState } from "@/hooks/use-table-state";
import { DataTable } from "@/components/admin/DataTable";
import { EmptyState } from "@/components/admin/EmptyState";
import { PageHeader } from "@/components/admin/PageHeader";
import { TableToolbar } from "@/components/admin/TableToolbar";
import { DataPagination } from "@/components/shared/DataPagination";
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
  return (
    <Button asChild>
      <Link href={CREATE_HREF}>
        <PlusIcon />
        New vacancy
      </Link>
    </Button>
  );
}

export function VacancyListView() {
  const table = useTableState({ initialFilters: INITIAL_FILTERS, initialSort: { id: "publishedAt", direction: "desc" } });
  const { data, isLoading, error, refetch } = useVacancyList(table.params);
  const [toDelete, setToDelete] = useState<VacancyWithCount | null>(null);
  const columns = useMemo(() => getVacancyColumns({ onDelete: setToDelete }), []);

  return (
    <div className="grid gap-6">
      <PageHeader
        title="Vacancies"
        description="Open positions published on the Careers page of the site, in Russian, Turkmen and English."
        actions={<CreateButton />}
      />

      <Card className="overflow-hidden">
        <div className="overflow-x-auto border-b px-4 pt-3">
          <Tabs value={table.filters.status} onValueChange={(value) => table.setFilter("status", value as PublishStatus | "all")}>
            <TabsList variant="underline" className="border-b-0">
              <TabsTrigger value="all">All vacancies</TabsTrigger>
              {PUBLISH_STATUS_OPTIONS.map((option) => (
                <TabsTrigger key={option.value} value={option.value}>
                  {option.value === "published" ? "Open" : "Draft / closed"}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </div>

        <TableToolbar
          search={<SearchInput value={table.search} onChange={table.setSearch} placeholder="Search position, department, city or URL…" />}
          hasActiveFilters={table.hasActiveFilters}
          onReset={table.resetFilters}
        />

        {error ? (
          <ErrorState description="We couldn't load the vacancies. Please try again." onRetry={refetch} />
        ) : (
          <DataTable
            columns={columns}
            data={data?.items}
            getRowId={(vacancy) => vacancy.slug}
            isLoading={isLoading}
            loadingRows={4}
            sort={table.sort}
            onSortChange={table.setSort}
            emptyState={
              table.hasActiveFilters ? (
                <EmptyState
                  icon={SearchXIcon}
                  title="No vacancies found"
                  description="No vacancies match this search or status. Try adjusting or clearing the filters."
                  action={
                    <Button variant="outline" onClick={table.resetFilters}>
                      Clear filters
                    </Button>
                  }
                />
              ) : (
                <EmptyState
                  icon={BriefcaseIcon}
                  title="No vacancies yet"
                  description="Open your first position — it appears on the Careers page and candidates can apply online."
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

      <DeleteVacancyDialog vacancy={toDelete} onOpenChange={(open) => !open && setToDelete(null)} onDeleted={refetch} />
    </div>
  );
}
