"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import { InboxIcon, SearchXIcon } from "lucide-react";

import { useTableState } from "@/hooks/use-table-state";
import { DataTable } from "@/components/admin/DataTable";
import { EmptyState } from "@/components/admin/EmptyState";
import { PageHeader } from "@/components/admin/PageHeader";
import { TableToolbar } from "@/components/admin/TableToolbar";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { DataPagination } from "@/components/shared/DataPagination";
import { ErrorState } from "@/components/shared/ErrorState";
import { FilterSelect } from "@/components/shared/FilterSelect";
import { SearchInput } from "@/components/shared/SearchInput";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { applicationsApi } from "@/features/careers/api";
import { ApplicationSheet } from "@/features/careers/components/ApplicationSheet";
import { GENERAL_APPLICATION_LABEL, getApplicationColumns } from "@/features/careers/components/applicationColumns";
import { APPLICATION_STATUS_OPTIONS } from "@/features/careers/constants";
import { useApplicationList, useVacancyOptions } from "@/features/careers/hooks";
import type { ApplicationFilters, ApplicationStatus, VacancyApplication } from "@/features/careers/types";

/**
 * Applications inbox: every application sent from the Careers pages, newest first,
 * filtered by status tab, vacancy and search. A row opens the full application.
 */
export function ApplicationListView({ initialVacancy = "all" }: { initialVacancy?: string }) {
  const table = useTableState<ApplicationFilters>({
    initialFilters: { status: "all", vacancy: initialVacancy },
    initialSort: { id: "createdAt", direction: "desc" },
  });
  const { data, isLoading, error, refetch } = useApplicationList(table.params);
  const { data: vacancies } = useVacancyOptions();
  const [open, setOpen] = useState<VacancyApplication | null>(null);
  const [toDelete, setToDelete] = useState<VacancyApplication | null>(null);
  const columns = useMemo(() => getApplicationColumns({ onOpen: setOpen, onDelete: setToDelete }), []);

  const vacancyOptions = useMemo(
    () => [
      ...(vacancies ?? []).map((vacancy) => ({
        value: vacancy.slug,
        label: vacancy.status === "published" ? vacancy.title.ru : `${vacancy.title.ru} (draft)`,
      })),
      { value: "general", label: GENERAL_APPLICATION_LABEL },
    ],
    [vacancies],
  );

  return (
    <div className="grid gap-6">
      <PageHeader
        title="Applications"
        description="Candidates who applied on the Careers page. Open an application to read it and move it through the hiring steps."
      />

      <Card className="overflow-hidden">
        <div className="overflow-x-auto border-b px-4 pt-3">
          <Tabs value={table.filters.status} onValueChange={(value) => table.setFilter("status", value as ApplicationStatus | "all")}>
            <TabsList variant="underline" className="border-b-0">
              <TabsTrigger value="all">All</TabsTrigger>
              {APPLICATION_STATUS_OPTIONS.map((option) => (
                <TabsTrigger key={option.value} value={option.value}>
                  {option.label}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </div>

        <TableToolbar
          search={<SearchInput value={table.search} onChange={table.setSearch} placeholder="Search name, email or phone…" />}
          filters={
            <FilterSelect
              label="Vacancy"
              value={table.filters.vacancy}
              onChange={(value) => table.setFilter("vacancy", value)}
              options={vacancyOptions}
              allLabel="All vacancies"
              className="col-span-2 sm:min-w-56"
            />
          }
          hasActiveFilters={table.hasActiveFilters}
          onReset={table.resetFilters}
        />

        {error ? (
          <ErrorState description="We couldn't load the applications. Please try again." onRetry={refetch} />
        ) : (
          <DataTable
            columns={columns}
            data={data?.items}
            getRowId={(application) => application.id}
            isLoading={isLoading}
            loadingRows={5}
            sort={table.sort}
            onSortChange={table.setSort}
            onRowClick={setOpen}
            emptyState={
              table.hasActiveFilters ? (
                <EmptyState
                  icon={SearchXIcon}
                  title="No applications found"
                  description="No applications match these filters. Try adjusting or clearing them."
                  action={
                    <Button variant="outline" onClick={table.resetFilters}>
                      Clear filters
                    </Button>
                  }
                />
              ) : (
                <EmptyState
                  icon={InboxIcon}
                  title="No applications yet"
                  description="Applications sent from the Careers page of the site will appear here."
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

      <ApplicationSheet
        application={open}
        onOpenChange={(next) => !next && setOpen(null)}
        onChanged={(updated) => {
          setOpen(updated);
          refetch();
        }}
        onDelete={(application) => setToDelete(application)}
      />

      <ConfirmDialog
        open={!!toDelete}
        onOpenChange={(next) => !next && setToDelete(null)}
        variant="destructive"
        title="Delete this application?"
        description={
          <>
            The application from <span className="font-medium text-foreground">{toDelete?.name}</span> and its CV will be removed.
            This can&apos;t be undone.
          </>
        }
        confirmLabel="Delete application"
        onConfirm={async () => {
          if (!toDelete) return;
          try {
            await applicationsApi.remove(toDelete.id);
            toast.success("Application deleted", { description: toDelete.name });
            if (open?.id === toDelete.id) setOpen(null);
            refetch();
          } catch {
            toast.error("Couldn't delete the application", { description: "Please try again." });
          }
        }}
      />
    </div>
  );
}
