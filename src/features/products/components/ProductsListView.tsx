"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { PackageIcon, PlusIcon, SearchXIcon, UploadIcon } from "lucide-react";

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
import { INVENTORY_STATUS_OPTIONS, PRODUCT_CATEGORY_OPTIONS, PRODUCT_STATUS_OPTIONS } from "@/features/products/constants";
import { DeleteProductDialog } from "@/features/products/components/DeleteProductDialog";
import { getProductColumns } from "@/features/products/components/productColumns";
import { useProducts } from "@/features/products/hooks";
import type { Product, ProductFilters, ProductStatus } from "@/features/products/types";

const INITIAL_FILTERS: ProductFilters = { category: "all", status: "all", inventoryStatus: "all" };

export function ProductsListView() {
  const table = useTableState({ initialFilters: INITIAL_FILTERS, initialSort: { id: "updatedAt", direction: "desc" } });
  const { data, isLoading, error, refetch } = useProducts(table.params);
  const [toDelete, setToDelete] = useState<Product | null>(null);

  const columns = useMemo(
    () =>
      getProductColumns({
        onDelete: setToDelete,
        onDuplicate: (product) => toast.success("Product duplicated", { description: `“${product.name} (copy)” saved as draft.` }),
      }),
    [],
  );

  return (
    <div className="grid gap-6">
      <PageHeader
        title="Products"
        description="Manage the JASMÍN line-up, pricing and stock for every pack format."
        actions={
          <>
            <Button variant="outline" onClick={() => toast.info("Import is coming soon", { description: "CSV import will be available with the API." })}>
              <UploadIcon />
              Import
            </Button>
            <Button asChild>
              <Link href="/admin/products/create">
                <PlusIcon />
                Add product
              </Link>
            </Button>
          </>
        }
      />

      <Card className="overflow-hidden">
        {/* Status quick filter */}
        <div className="overflow-x-auto border-b px-4 pt-3">
          <Tabs value={table.filters.status} onValueChange={(value) => table.setFilter("status", value as ProductStatus | "all")}>
            <TabsList variant="underline" className="border-b-0">
              <TabsTrigger value="all">All products</TabsTrigger>
              {PRODUCT_STATUS_OPTIONS.map((option) => (
                <TabsTrigger key={option.value} value={option.value}>
                  {option.label}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </div>

        <TableToolbar
          search={<SearchInput value={table.search} onChange={table.setSearch} placeholder="Search name or SKU…" />}
          filters={
            <>
              <FilterSelect
                label="Category"
                allLabel="All categories"
                value={table.filters.category}
                onChange={(value) => table.setFilter("category", value)}
                options={PRODUCT_CATEGORY_OPTIONS}
              />
              <FilterSelect
                label="Stock"
                allLabel="Any stock"
                value={table.filters.inventoryStatus}
                onChange={(value) => table.setFilter("inventoryStatus", value)}
                options={INVENTORY_STATUS_OPTIONS}
              />
            </>
          }
          hasActiveFilters={table.hasActiveFilters}
          onReset={table.resetFilters}
        />

        {error ? (
          <ErrorState description="We couldn't load products. Please try again." onRetry={refetch} />
        ) : (
          <DataTable
            columns={columns}
            data={data?.items}
            getRowId={(product) => product.id}
            isLoading={isLoading}
            loadingRows={table.pageSize}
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
                  title="Your catalog is empty"
                  description="Add your first product to start selling."
                  action={
                    <Button asChild>
                      <Link href="/admin/products/create">
                        <PlusIcon />
                        Add product
                      </Link>
                    </Button>
                  }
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

      <DeleteProductDialog product={toDelete} onOpenChange={(open) => !open && setToDelete(null)} onDeleted={refetch} />
    </div>
  );
}
