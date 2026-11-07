"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { PackageIcon, PlusIcon, SearchXIcon } from "lucide-react";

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
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FLAVOR_CATEGORY_OPTIONS } from "@/features/catalog/constants";
import { DeleteProductDialog } from "@/features/catalog/components/DeleteProductDialog";
import { getProductColumns } from "@/features/catalog/components/productColumns";
import { useFlavors } from "@/features/catalog/hooks";
import type { Flavor, FlavorFilters } from "@/features/catalog/types";

const INITIAL_FILTERS: FlavorFilters = { status: "all", category: "all" };
const CREATE_HREF = "/admin/products/create";

function CreateButton() {
  return (
    <Button asChild>
      <Link href={CREATE_HREF}>
        <PlusIcon />
        Add product
      </Link>
    </Button>
  );
}

export function ProductsListView() {
  const table = useTableState({ initialFilters: INITIAL_FILTERS });
  const { data, isLoading, error, refetch } = useFlavors(table.params);
  const [toDelete, setToDelete] = useState<Flavor | null>(null);
  const columns = useMemo(() => getProductColumns({ onDelete: setToDelete }), []);

  return (
    <div className="grid gap-6">
      <PageHeader
        title="Products"
        description="The JASMÍN flavours shown in the public catalog, with their texts in Russian, Turkmen and English."
        actions={<CreateButton />}
      />

      <Card className="overflow-hidden">
        {/* Status quick filter */}
        <div className="overflow-x-auto border-b px-4 pt-3">
          <Tabs value={table.filters.status} onValueChange={(value) => table.setFilter("status", value as PublishStatus | "all")}>
            <TabsList variant="underline" className="border-b-0">
              <TabsTrigger value="all">All products</TabsTrigger>
              {PUBLISH_STATUS_OPTIONS.map((option) => (
                <TabsTrigger key={option.value} value={option.value}>
                  {option.label}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </div>

        <TableToolbar
          search={<SearchInput value={table.search} onChange={table.setSearch} placeholder="Search products…" />}
          filters={
            <FilterSelect
              label="Category"
              allLabel="All categories"
              value={table.filters.category}
              onChange={(value) => table.setFilter("category", value)}
              options={FLAVOR_CATEGORY_OPTIONS}
            />
          }
          hasActiveFilters={table.hasActiveFilters}
          onReset={table.resetFilters}
        />

        {error ? (
          <ErrorState description="We couldn't load the products. Please try again." onRetry={refetch} />
        ) : (
          <DataTable
            columns={columns}
            data={data?.items}
            getRowId={(flavor) => flavor.slug}
            isLoading={isLoading}
            loadingRows={7}
            sort={table.sort}
            onSortChange={table.setSort}
            emptyState={
              table.hasActiveFilters ? (
                <EmptyState
                  icon={SearchXIcon}
                  title="No products found"
                  description="No products match these filters. Try adjusting or clearing them."
                  action={
                    <Button variant="outline" onClick={table.resetFilters}>
                      Clear filters
                    </Button>
                  }
                />
              ) : (
                <EmptyState
                  icon={PackageIcon}
                  title="The catalog is empty"
                  description="Add the first flavour to show it on the site."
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

      <DeleteProductDialog flavor={toDelete} onOpenChange={(open) => !open && setToDelete(null)} onDeleted={refetch} />
    </div>
  );
}
