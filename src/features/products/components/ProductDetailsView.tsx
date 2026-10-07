"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { ArchiveIcon, CopyIcon, MoreHorizontalIcon, PencilIcon, StarIcon, Trash2Icon } from "lucide-react";

import { formatCurrency, formatDate, formatNumber } from "@/lib/format";
import { PageHeader } from "@/components/admin/PageHeader";
import { StatCard } from "@/components/admin/StatCard";
import { ChartTooltip, chartAxisProps, chartGridProps } from "@/components/shared/charts";
import { ErrorState } from "@/components/shared/ErrorState";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { ProductNotFoundError } from "@/features/products/api";
import { getCategoryLabel } from "@/features/products/constants";
import { DeleteProductDialog } from "@/features/products/components/DeleteProductDialog";
import { ProductStatusBadge, ProductThumb, StockIndicator } from "@/features/products/components/ProductBadges";
import { ProductNotFound } from "@/features/products/components/ProductFormViews";
import { useProduct } from "@/features/products/hooks";
import { mockProductSalesTrend } from "@/features/products/mockData";
import type { Product } from "@/features/products/types";

function SalesChart({ product }: { product: Product }) {
  const monthlyPeak = Math.max(8, Math.round(product.unitsSold / 4));
  const data = mockProductSalesTrend.map((point) => ({ month: point.month, units: Math.round(point.units * monthlyPeak) }));

  return (
    <Card>
      <CardHeader>
        <CardTitle>Units sold</CardTitle>
        <CardDescription>Last 6 months</CardDescription>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="h-56">
          <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 480, height: 224 }}>
            <AreaChart data={data} margin={{ left: -16, right: 8, top: 8 }}>
              <defs>
                <linearGradient id="unitsFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--chart-1)" stopOpacity={0.25} />
                  <stop offset="100%" stopColor="var(--chart-1)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid {...chartGridProps} />
              <XAxis dataKey="month" {...chartAxisProps} />
              <YAxis {...chartAxisProps} width={48} />
              <Tooltip content={(props) => <ChartTooltip {...props} labels={{ units: "Units" }} valueFormatter={formatNumber} />} />
              <Area type="monotone" dataKey="units" stroke="var(--chart-1)" strokeWidth={2} fill="url(#unitsFill)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}

function DetailRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 py-2.5 text-sm">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="text-right font-medium">{children}</dd>
    </div>
  );
}

export function ProductDetailsView({ id }: { id: string }) {
  const router = useRouter();
  const { data: product, isLoading, error, refetch } = useProduct(id);
  const [confirmDelete, setConfirmDelete] = useState(false);

  if (isLoading) {
    return (
      <div className="grid gap-6">
        <PageHeader backHref="/admin/products" backLabel="Products" title={<Skeleton className="h-8 w-64" />} />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[0, 1, 2, 3].map((key) => (
            <Skeleton key={key} className="h-32 rounded-xl" />
          ))}
        </div>
        <div className="grid gap-6 lg:grid-cols-3">
          <Skeleton className="h-80 rounded-xl lg:col-span-2" />
          <Skeleton className="h-80 rounded-xl" />
        </div>
      </div>
    );
  }

  if (error instanceof ProductNotFoundError) return <ProductNotFound />;
  if (error || !product) return <ErrorState onRetry={refetch} />;

  const margin = product.cost ? ((product.price - product.cost) / product.price) * 100 : null;
  const stockPercent = Math.min(100, (product.stock / Math.max(product.lowStockThreshold * 10, 1)) * 100);

  return (
    <div className="grid gap-6">
      <PageHeader
        backHref="/admin/products"
        backLabel="Products"
        title={product.name}
        meta={
          <>
            <ProductStatusBadge status={product.status} />
            {product.featured && (
              <Badge variant="brand">
                <StarIcon />
                Featured
              </Badge>
            )}
          </>
        }
        description={`${product.sku} · ${getCategoryLabel(product.category)}`}
        actions={
          <>
            <Button asChild>
              <Link href={`/admin/products/${product.id}/edit`}>
                <PencilIcon />
                Edit product
              </Link>
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="icon" aria-label="More actions">
                  <MoreHorizontalIcon />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuItem onSelect={() => toast.success("Product duplicated", { description: "Saved as a draft copy." })}>
                  <CopyIcon />
                  Duplicate
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={() => toast.success("Product archived", { description: "Hidden from the storefront." })}>
                  <ArchiveIcon />
                  Archive
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem variant="destructive" onSelect={() => setConfirmDelete(true)}>
                  <Trash2Icon />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Price" value={formatCurrency(product.price)} />
        <StatCard label="Units sold" value={formatNumber(product.unitsSold)} change={12.4} changeLabel="vs last 30 days" />
        <StatCard label="Revenue" value={formatCurrency(product.unitsSold * product.price, { maximumFractionDigits: 0 })} change={9.1} changeLabel="vs last 30 days" />
        <StatCard label="Margin" value={margin === null ? "—" : `${margin.toFixed(1)}%`} />
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-3">
        <div className="grid gap-6 lg:col-span-2">
          <Card>
            <CardContent className="flex flex-col gap-5 sm:flex-row">
              <ProductThumb category={product.category} image={product.image} className="size-28 rounded-xl sm:size-32" />
              <div className="grid content-start gap-2">
                <h2 className="text-h3">Description</h2>
                <p className="text-sm leading-relaxed text-muted-foreground">{product.description || "No description yet."}</p>
              </div>
            </CardContent>
          </Card>
          <SalesChart product={product} />
        </div>

        <div className="grid gap-6">
          <Card>
            <CardHeader className="border-b">
              <CardTitle>Inventory</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4">
              <StockIndicator product={product} />
              <Progress
                value={stockPercent}
                aria-label="Stock level"
                indicatorClassName={
                  product.inventoryStatus === "in_stock"
                    ? "bg-success"
                    : product.inventoryStatus === "low_stock"
                      ? "bg-warning"
                      : "bg-destructive"
                }
              />
              <p className="text-xs text-muted-foreground">
                Alert when stock reaches {formatNumber(product.lowStockThreshold)} units ·{" "}
                {product.trackInventory ? "Tracking enabled" : "Not tracked"}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="border-b">
              <CardTitle>Details</CardTitle>
            </CardHeader>
            <CardContent className="py-2">
              <dl className="divide-y">
                <DetailRow label="SKU">
                  <span className="font-mono text-xs">{product.sku}</span>
                </DetailRow>
                <DetailRow label="Category">{getCategoryLabel(product.category)}</DetailRow>
                <DetailRow label="Compare-at price">
                  {product.compareAtPrice ? formatCurrency(product.compareAtPrice) : "—"}
                </DetailRow>
                <DetailRow label="Cost per item">{product.cost ? formatCurrency(product.cost) : "—"}</DetailRow>
                <DetailRow label="Created">{formatDate(product.createdAt)}</DetailRow>
                <DetailRow label="Last updated">{formatDate(product.updatedAt, "dateTime")}</DetailRow>
              </dl>
            </CardContent>
          </Card>
        </div>
      </div>

      <DeleteProductDialog
        product={confirmDelete ? product : null}
        onOpenChange={setConfirmDelete}
        onDeleted={() => router.push("/admin/products")}
      />
    </div>
  );
}
