"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import { DownloadIcon, SearchXIcon, ShoppingCartIcon } from "lucide-react";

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
import { ordersApi } from "@/features/orders/api";
import { ORDER_STATUS_OPTIONS, PAYMENT_STATUS_OPTIONS } from "@/features/orders/constants";
import { OrderDetailsSheet } from "@/features/orders/components/OrderDetailsSheet";
import { getOrderColumns } from "@/features/orders/components/orderColumns";
import { useOrders } from "@/features/orders/hooks";
import type { Order, OrderFilters, OrderStatus } from "@/features/orders/types";

const INITIAL_FILTERS: OrderFilters = { status: "all", paymentStatus: "all" };

export function OrdersListView() {
  const table = useTableState({ initialFilters: INITIAL_FILTERS });
  const { data, isLoading, error, refetch } = useOrders(table.params);
  const [selected, setSelected] = useState<Order | null>(null);
  const [toCancel, setToCancel] = useState<Order | null>(null);

  const columns = useMemo(() => {
    const changeStatus = async (order: Order, status: OrderStatus) => {
      await toast
        .promise(ordersApi.updateStatus(order.id, status), {
          loading: `Updating ${order.number}…`,
          success: `${order.number} marked as ${status}`,
          error: "Couldn't update the order",
        })
        .unwrap();
      refetch();
    };
    return getOrderColumns({ onView: setSelected, onStatusChange: changeStatus, onCancel: setToCancel });
  }, [refetch]);

  return (
    <div className="grid gap-6">
      <PageHeader
        title="Orders"
        description="Track, fulfil and manage every order from distributors and retail partners."
        actions={
          <Button variant="outline" onClick={() => toast.success("Export started", { description: "We'll email you the CSV shortly." })}>
            <DownloadIcon />
            Export
          </Button>
        }
      />

      <Card className="overflow-hidden">
        <TableToolbar
          search={<SearchInput value={table.search} onChange={table.setSearch} placeholder="Search order or customer…" />}
          filters={
            <>
              <FilterSelect
                label="Status"
                allLabel="All statuses"
                value={table.filters.status}
                onChange={(value) => table.setFilter("status", value)}
                options={ORDER_STATUS_OPTIONS}
              />
              <FilterSelect
                label="Payment"
                allLabel="All payments"
                value={table.filters.paymentStatus}
                onChange={(value) => table.setFilter("paymentStatus", value)}
                options={PAYMENT_STATUS_OPTIONS}
              />
            </>
          }
          hasActiveFilters={table.hasActiveFilters}
          onReset={table.resetFilters}
        />

        {error ? (
          <ErrorState description="We couldn't load orders. Please try again." onRetry={refetch} />
        ) : (
          <DataTable
            columns={columns}
            data={data?.items}
            getRowId={(order) => order.id}
            isLoading={isLoading}
            loadingRows={table.pageSize}
            sort={table.sort}
            onSortChange={table.setSort}
            emptyState={
              table.hasActiveFilters ? (
                <EmptyState
                  icon={SearchXIcon}
                  title="No orders match your filters"
                  description="Try a different search term or clear the filters."
                  action={
                    <Button variant="outline" onClick={table.resetFilters}>
                      Clear filters
                    </Button>
                  }
                />
              ) : (
                <EmptyState icon={ShoppingCartIcon} title="No orders yet" description="Orders will appear here as soon as customers check out." />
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

      <OrderDetailsSheet order={selected} onOpenChange={(open) => !open && setSelected(null)} />

      <ConfirmDialog
        open={!!toCancel}
        onOpenChange={(open) => !open && setToCancel(null)}
        variant="destructive"
        title={`Cancel ${toCancel?.number ?? "order"}?`}
        description="The customer will be notified and any payment will be refunded to the original method."
        confirmLabel="Cancel order"
        cancelLabel="Keep order"
        onConfirm={async () => {
          if (!toCancel) return;
          await ordersApi.updateStatus(toCancel.id, "cancelled");
          toast.success(`${toCancel.number} cancelled`, { description: "A refund has been issued." });
          refetch();
        }}
      />
    </div>
  );
}
