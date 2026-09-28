import { CheckCircle2Icon, EyeIcon, TruckIcon, XCircleIcon } from "lucide-react";

import { formatCurrency, formatDate } from "@/lib/format";
import type { DataTableColumn } from "@/components/admin/DataTable";
import { RowActions } from "@/components/admin/RowActions";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { ORDER_STATUS_CONFIG, PAYMENT_STATUS_CONFIG } from "@/features/orders/constants";
import type { Order, OrderStatus } from "@/features/orders/types";

interface Options {
  onView: (order: Order) => void;
  onStatusChange?: (order: Order, status: OrderStatus) => void;
  onCancel?: (order: Order) => void;
  /** Compact variant for dashboard widgets. */
  compact?: boolean;
}

export function getOrderColumns({ onView, onStatusChange, onCancel, compact = false }: Options): DataTableColumn<Order>[] {
  const columns: (DataTableColumn<Order> | false)[] = [
    {
      id: "number",
      header: "Order",
      sortable: !compact,
      mobile: "primary",
      cell: (order) => (
        <button
          type="button"
          onClick={() => onView(order)}
          className="grid rounded text-left leading-tight outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
        >
          <span className="font-medium text-foreground hover:text-primary">{order.number}</span>
          <span className="text-xs text-muted-foreground md:hidden">{order.customerName}</span>
        </button>
      ),
    },
    {
      id: "customerName",
      header: "Customer",
      sortable: !compact,
      className: "hidden md:table-cell",
      mobile: "hidden",
      cell: (order) => (
        <div className="grid leading-tight">
          <span className="font-medium">{order.customerName}</span>
          {!compact && <span className="text-xs text-muted-foreground">{order.customerEmail}</span>}
        </div>
      ),
    },
    {
      id: "createdAt",
      header: "Date",
      sortable: !compact,
      className: compact ? "hidden lg:table-cell" : undefined,
      cell: (order) => <span className="text-muted-foreground">{formatDate(order.createdAt, compact ? "short" : "dateTime")}</span>,
    },
    !compact && {
      id: "channel",
      header: "Channel",
      className: "hidden xl:table-cell",
      cell: (order) => <span className="text-muted-foreground">{order.channel}</span>,
    },
    { id: "status", header: "Status", sortable: !compact, cell: (order) => <StatusBadge status={order.status} config={ORDER_STATUS_CONFIG} /> },
    !compact && {
      id: "paymentStatus",
      header: "Payment",
      className: "hidden lg:table-cell",
      cell: (order) => <StatusBadge status={order.paymentStatus} config={PAYMENT_STATUS_CONFIG} dot={false} />,
    },
    {
      id: "total",
      header: "Amount",
      sortable: !compact,
      className: "text-right",
      cell: (order) => <span className="font-medium tabular-nums">{formatCurrency(order.total)}</span>,
    },
    {
      id: "actions",
      header: <span className="sr-only">Actions</span>,
      mobile: "actions",
      className: "w-12 text-right",
      cell: (order) => (
        <RowActions
          label={`Actions for ${order.number}`}
          actions={[
            { label: "View details", icon: EyeIcon, onSelect: () => onView(order) },
            ...(onStatusChange
              ? [
                  {
                    label: "Mark as shipped",
                    icon: TruckIcon,
                    disabled: !["pending", "processing"].includes(order.status),
                    onSelect: () => onStatusChange(order, "shipped"),
                  },
                  {
                    label: "Mark as delivered",
                    icon: CheckCircle2Icon,
                    disabled: order.status !== "shipped",
                    onSelect: () => onStatusChange(order, "delivered"),
                  },
                ]
              : []),
            ...(onCancel
              ? [
                  {
                    label: "Cancel order",
                    icon: XCircleIcon,
                    destructive: true,
                    separated: true,
                    disabled: !["pending", "processing"].includes(order.status),
                    onSelect: () => onCancel(order),
                  },
                ]
              : []),
          ]}
        />
      ),
    },
  ];

  return columns.filter((column): column is DataTableColumn<Order> => Boolean(column));
}
