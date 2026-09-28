"use client";

import { toast } from "sonner";
import { CreditCardIcon, DownloadIcon, SparklesIcon } from "lucide-react";

import { formatCompactNumber, formatCurrency, formatDate } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { mockBilling } from "@/features/settings/mockData";

export function BillingSettings() {
  const { plan, usage, paymentMethod, invoices } = mockBilling;

  return (
    <div className="grid gap-6">
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              {plan.name} plan
              <Badge variant="brand">Current</Badge>
            </CardTitle>
            <CardDescription>Renews on {formatDate(plan.renewsOn, "long")}</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-5">
            <p className="text-h1 tabular-nums">
              {formatCurrency(plan.price, { maximumFractionDigits: 0 })}
              <span className="text-base font-normal text-muted-foreground"> / {plan.interval}</span>
            </p>
            <div className="flex flex-wrap gap-2">
              <Button onClick={() => toast.info("Plan changes are a UI preview")}>
                <SparklesIcon />
                Upgrade plan
              </Button>
              <Button variant="outline">Compare plans</Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Usage</CardTitle>
            <CardDescription>Resets at the start of each billing cycle.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-5">
            {usage.map((item) => {
              const percent = (item.used / item.limit) * 100;
              return (
                <div key={item.label} className="grid gap-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium">{item.label}</span>
                    <span className="text-muted-foreground tabular-nums">
                      {formatCompactNumber(item.used)} / {formatCompactNumber(item.limit)}
                    </span>
                  </div>
                  <Progress value={percent} indicatorClassName={percent > 80 ? "bg-warning" : undefined} aria-label={`${item.label} usage`} />
                </div>
              );
            })}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Payment method</CardTitle>
          <CardAction>
            <Button variant="outline" size="sm">
              Update
            </Button>
          </CardAction>
        </CardHeader>
        <CardContent className="flex items-center gap-4">
          <span className="grid h-10 w-14 place-items-center rounded-md border bg-muted/40">
            <CreditCardIcon className="size-5 text-muted-foreground" />
          </span>
          <div className="grid text-sm">
            <span className="font-medium">
              {paymentMethod.brand} ending in {paymentMethod.last4}
            </span>
            <span className="text-muted-foreground">Expires {paymentMethod.expiry}</span>
          </div>
        </CardContent>
      </Card>

      <Card className="overflow-hidden">
        <CardHeader className="border-b">
          <CardTitle>Invoices</CardTitle>
          <CardDescription>Download past invoices for your records.</CardDescription>
        </CardHeader>
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead>Invoice</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Amount</TableHead>
              <TableHead className="w-12">
                <span className="sr-only">Download</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {invoices.map((invoice) => (
              <TableRow key={invoice.id}>
                <TableCell className="font-medium">{invoice.id}</TableCell>
                <TableCell className="text-muted-foreground">{formatDate(invoice.date)}</TableCell>
                <TableCell>
                  <Badge variant="success">Paid</Badge>
                </TableCell>
                <TableCell className="text-right tabular-nums">{formatCurrency(invoice.amount)}</TableCell>
                <TableCell>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label={`Download ${invoice.id}`}
                    onClick={() => toast.success(`${invoice.id} downloaded`)}
                  >
                    <DownloadIcon />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
