"use client";

import Link from "next/link";
import { toast } from "sonner";
import { MailIcon, MapPinIcon, PrinterIcon, StoreIcon } from "lucide-react";

import { formatCurrency, formatDate } from "@/lib/format";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { UserAvatar } from "@/components/shared/UserAvatar";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Sheet, SheetBody, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { ORDER_STATUS_CONFIG, PAYMENT_STATUS_CONFIG } from "@/features/orders/constants";
import type { Order } from "@/features/orders/types";

interface OrderDetailsSheetProps {
  order: Order | null;
  onOpenChange: (open: boolean) => void;
}

function SummaryRow({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className="flex items-center justify-between text-sm">
      <span className={strong ? "font-medium" : "text-muted-foreground"}>{label}</span>
      <span className={strong ? "font-semibold tabular-nums" : "tabular-nums"}>{value}</span>
    </div>
  );
}

/** Drawer with the full order breakdown — opened from order tables. */
export function OrderDetailsSheet({ order, onOpenChange }: OrderDetailsSheetProps) {
  return (
    <Sheet open={!!order} onOpenChange={onOpenChange}>
      <SheetContent className="sm:max-w-lg">
        {order && (
          <>
            <SheetHeader>
              <div className="flex flex-wrap items-center gap-2 pr-8">
                <SheetTitle>{order.number}</SheetTitle>
                <StatusBadge status={order.status} config={ORDER_STATUS_CONFIG} />
              </div>
              <SheetDescription>
                Placed {formatDate(order.createdAt, "dateTime")} via {order.channel}
              </SheetDescription>
            </SheetHeader>

            <SheetBody className="grid content-start gap-6">
              <section className="grid gap-3">
                <h3 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">Customer</h3>
                <div className="flex items-center gap-3">
                  <UserAvatar name={order.customerName} className="size-10" />
                  <div className="grid min-w-0 leading-tight">
                    <Link href={`/admin/users/${order.customerId}`} className="truncate font-medium hover:text-primary">
                      {order.customerName}
                    </Link>
                    <span className="truncate text-sm text-muted-foreground">{order.customerEmail}</span>
                  </div>
                </div>
                <div className="grid gap-2 rounded-lg border bg-muted/30 p-3 text-sm">
                  <p className="flex items-start gap-2">
                    <MapPinIcon className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                    {order.shippingAddress}
                  </p>
                  <p className="flex items-center gap-2">
                    <StoreIcon className="size-4 shrink-0 text-muted-foreground" />
                    {order.channel}
                  </p>
                </div>
              </section>

              <section className="grid gap-3">
                <h3 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                  Items ({order.itemsCount})
                </h3>
                <ul className="divide-y rounded-lg border">
                  {order.items.map((item, index) => (
                    <li key={`${item.productId}-${index}`} className="flex items-center justify-between gap-3 p-3">
                      <div className="grid min-w-0 leading-tight">
                        <Link href={`/admin/products/${item.productId}`} className="truncate text-sm font-medium hover:text-primary">
                          {item.name}
                        </Link>
                        <span className="text-xs text-muted-foreground">
                          {item.sku} · {item.quantity} × {formatCurrency(item.unitPrice)}
                        </span>
                      </div>
                      <span className="text-sm font-medium tabular-nums">{formatCurrency(item.quantity * item.unitPrice)}</span>
                    </li>
                  ))}
                </ul>
              </section>

              <section className="grid gap-2">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">Payment</h3>
                  <StatusBadge status={order.paymentStatus} config={PAYMENT_STATUS_CONFIG} dot={false} />
                </div>
                <SummaryRow label="Subtotal" value={formatCurrency(order.subtotal)} />
                <SummaryRow label="Shipping" value={order.shipping === 0 ? "Free" : formatCurrency(order.shipping)} />
                <SummaryRow label="Tax" value={formatCurrency(order.tax)} />
                <Separator className="my-1" />
                <SummaryRow label="Total" value={formatCurrency(order.total)} strong />
              </section>
            </SheetBody>

            <SheetFooter>
              <Button variant="outline" onClick={() => toast.info("Preparing invoice…", { description: "Printing is a UI preview for now." })}>
                <PrinterIcon />
                Print invoice
              </Button>
              <Button onClick={() => toast.success("Email sent", { description: `Order update sent to ${order.customerEmail}.` })}>
                <MailIcon />
                Email customer
              </Button>
            </SheetFooter>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
