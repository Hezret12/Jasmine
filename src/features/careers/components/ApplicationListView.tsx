"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import { InboxIcon, SearchXIcon } from "lucide-react";

import { useTableState } from "@/hooks/use-table-state";
import { inLocale } from "@/lib/localized";
import { useAdminI18n } from "@/components/admin/AdminI18nProvider";
import { DataTable } from "@/components/admin/DataTable";
import { EmptyState } from "@/components/admin/EmptyState";
import { PageHeader } from "@/components/admin/PageHeader";
import { TableToolbar } from "@/components/admin/TableToolbar";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { ErrorState } from "@/components/shared/ErrorState";
import { FilterSelect } from "@/components/shared/FilterSelect";
import { SearchInput } from "@/components/shared/SearchInput";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { applicationsApi } from "@/features/careers/api";
import { ApplicationSheet } from "@/features/careers/components/ApplicationSheet";
import { getApplicationColumns } from "@/features/careers/components/applicationColumns";
import { applicationStatusOptions } from "@/features/careers/constants";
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
  const list = useApplicationList(table.query);
  const { data: vacancies } = useVacancyOptions();
  const [open, setOpen] = useState<VacancyApplication | null>(null);
  const [toDelete, setToDelete] = useState<VacancyApplication | null>(null);
  const i18n = useAdminI18n();
  const { locale, t, fmt, rich } = i18n;
  const l = t.careers.applications;
  const columns = useMemo(() => getApplicationColumns({ onOpen: setOpen, onDelete: setToDelete, i18n }), [i18n]);

  const vacancyOptions = useMemo(
    () => [
      ...(vacancies ?? []).map((vacancy) => ({
        value: vacancy.slug,
        label: vacancy.status === "published" ? inLocale(vacancy.title, locale) : fmt(l.draftSuffix, { title: inLocale(vacancy.title, locale) }),
      })),
      { value: "general", label: t.careers.general },
    ],
    [vacancies, locale, t, fmt, l.draftSuffix],
  );

  return (
    <div className="flex flex-col gap-6 md:min-h-0 md:flex-1">
      <PageHeader
        title={t.careers.titles.applications}
        description={l.description}
      />

      <Card className="overflow-hidden md:min-h-0 md:flex-1">
        <div className="overflow-x-auto border-b px-4 pt-3">
          <Tabs value={table.filters.status} onValueChange={(value) => table.setFilter("status", value as ApplicationStatus | "all")}>
            <TabsList variant="underline" className="border-b-0">
              <TabsTrigger value="all">{l.allTab}</TabsTrigger>
              {applicationStatusOptions(t.careers).map((option) => (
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
            <FilterSelect
              label={l.vacancyFilter}
              value={table.filters.vacancy}
              onChange={(value) => table.setFilter("vacancy", value)}
              options={vacancyOptions}
              allLabel={l.allVacancies}
              className="col-span-2 sm:min-w-56"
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
            getRowId={(application) => application.id}
            isLoading={list.isLoading}
            hasMore={list.hasMore}
            isLoadingMore={list.isLoadingMore}
            onLoadMore={list.loadMore}
            total={list.total}
            loadingRows={5}
            sort={table.sort}
            onSortChange={table.setSort}
            onRowClick={setOpen}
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
                  icon={InboxIcon}
                  title={l.emptyTitle}
                  description={l.emptyText}
                />
              )
            }
          />
        )}
      </Card>

      <ApplicationSheet
        application={open}
        onOpenChange={(next) => !next && setOpen(null)}
        onChanged={(updated) => {
          setOpen(updated);
          list.reload();
        }}
        onDelete={(application) => setToDelete(application)}
      />

      <ConfirmDialog
        open={!!toDelete}
        onOpenChange={(next) => !next && setToDelete(null)}
        variant="destructive"
        title={t.careers.removeApplication.title}
        description={rich(t.careers.removeApplication.text, { name: <span className="font-medium text-foreground">{toDelete?.name}</span> })}
        confirmLabel={t.careers.removeApplication.confirm}
        onConfirm={async () => {
          if (!toDelete) return;
          try {
            await applicationsApi.remove(toDelete.id);
            toast.success(t.careers.removeApplication.deleted, { description: toDelete.name });
            if (open?.id === toDelete.id) setOpen(null);
            list.reload();
          } catch {
            toast.error(t.careers.removeApplication.failed, { description: t.shell.toasts.tryAgain });
          }
        }}
      />
    </div>
  );
}
