"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { PackageIcon, PlusIcon, SearchXIcon } from "lucide-react";

import { publishStatusOptions, type PublishStatus } from "@/lib/publish-status";
import { useAdminI18n } from "@/components/admin/AdminI18nProvider";
import { useTableState } from "@/hooks/use-table-state";
import { inLocale } from "@/lib/localized";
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
import { useCategoryOptions } from "@/features/categories/hooks";
import { DeleteProductDialog } from "@/features/catalog/components/DeleteProductDialog";
import { getProductColumns } from "@/features/catalog/components/productColumns";
import { useFlavors } from "@/features/catalog/hooks";
import type { Flavor, FlavorFilters } from "@/features/catalog/types";

const INITIAL_FILTERS: FlavorFilters = { status: "all", category: "all" };
const CREATE_HREF = "/admin/products/create";

function CreateButton() {
  const { t } = useAdminI18n();
  return (
    <Button asChild>
      <Link href={CREATE_HREF}>
        <PlusIcon />
        {t.catalog.list.add}
      </Link>
    </Button>
  );
}

export function ProductsListView() {
  const table = useTableState({ initialFilters: INITIAL_FILTERS });
  const list = useFlavors(table.query);
  const [toDelete, setToDelete] = useState<Flavor | null>(null);
  const i18n = useAdminI18n();
  const { locale, t } = i18n;
  const l = t.catalog.list;
  const columns = useMemo(() => getProductColumns({ onDelete: setToDelete, i18n }), [i18n]);
  const { data: categories } = useCategoryOptions();
  const categoryOptions = (categories ?? []).map((category) => ({ value: category.id, label: inLocale(category.name, locale) }));

  return (
    <div className="flex flex-col gap-6 md:min-h-0 md:flex-1">
      <PageHeader
        title={t.catalog.titles.list}
        description={l.description}
        actions={<CreateButton />}
      />

      <Card className="overflow-hidden md:min-h-0 md:flex-1">
        {/* Status quick filter */}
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
            <FilterSelect
              label={l.categoryFilter}
              allLabel={l.allCategories}
              value={table.filters.category}
              onChange={(value) => table.setFilter("category", value)}
              options={categoryOptions}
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
            getRowId={(flavor) => flavor.slug}
            isLoading={list.isLoading}
            hasMore={list.hasMore}
            isLoadingMore={list.isLoadingMore}
            onLoadMore={list.loadMore}
            total={list.total}
            loadingRows={7}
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
                  icon={PackageIcon}
                  title={l.emptyTitle}
                  description={l.emptyText}
                  action={<CreateButton />}
                />
              )
            }
          />
        )}

      </Card>

      <DeleteProductDialog flavor={toDelete} onOpenChange={(open) => !open && setToDelete(null)} onDeleted={list.reload} />
    </div>
  );
}
