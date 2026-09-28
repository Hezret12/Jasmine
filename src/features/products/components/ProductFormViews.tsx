"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { PackageXIcon } from "lucide-react";

import { EmptyState } from "@/components/admin/EmptyState";
import { PageHeader } from "@/components/admin/PageHeader";
import { ErrorState } from "@/components/shared/ErrorState";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ProductNotFoundError, productsApi } from "@/features/products/api";
import { ProductForm } from "@/features/products/components/ProductForm";
import { useProduct } from "@/features/products/hooks";
import type { ProductFormValues } from "@/features/products/schemas";

export function ProductNotFound() {
  return (
    <EmptyState
      icon={PackageXIcon}
      title="Product not found"
      description="This product may have been deleted or the link is incorrect."
      action={
        <Button asChild variant="outline">
          <Link href="/admin/products">Back to products</Link>
        </Button>
      }
    />
  );
}

export function ProductCreateView() {
  const router = useRouter();

  const handleSubmit = async (values: ProductFormValues) => {
    try {
      const product = await productsApi.create(values);
      toast.success("Product created", { description: `${product.name} was added to your catalog.` });
      router.push(`/admin/products/${product.id}`);
    } catch {
      toast.error("Couldn't create product", { description: "Please try again." });
    }
  };

  return (
    <div className="grid gap-6">
      <PageHeader backHref="/admin/products" backLabel="Products" title="Add product" description="Create a new product for your catalog." />
      <ProductForm mode="create" onSubmit={handleSubmit} onCancel={() => router.push("/admin/products")} />
    </div>
  );
}

export function ProductEditView({ id }: { id: string }) {
  const router = useRouter();
  const { data: product, isLoading, error, refetch } = useProduct(id);

  const handleSubmit = async (values: ProductFormValues) => {
    try {
      await productsApi.update(id, values);
      toast.success("Changes saved", { description: `${values.name} was updated.` });
      router.push(`/admin/products/${id}`);
    } catch {
      toast.error("Couldn't save changes", { description: "Please try again." });
    }
  };

  return (
    <div className="grid gap-6">
      <PageHeader
        backHref={`/admin/products/${id}`}
        backLabel="Product details"
        title="Edit product"
        description={product ? product.name : undefined}
      />
      {isLoading ? (
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="grid gap-6 lg:col-span-2">
            <Skeleton className="h-64 rounded-xl" />
            <Skeleton className="h-48 rounded-xl" />
          </div>
          <Skeleton className="h-64 rounded-xl" />
        </div>
      ) : error instanceof ProductNotFoundError ? (
        <ProductNotFound />
      ) : error || !product ? (
        <ErrorState onRetry={refetch} />
      ) : (
        <ProductForm
          mode="edit"
          defaultValues={{
            name: product.name,
            sku: product.sku,
            description: product.description,
            category: product.category,
            status: product.status,
            price: product.price,
            compareAtPrice: product.compareAtPrice ?? undefined,
            cost: product.cost ?? undefined,
            stock: product.stock,
            lowStockThreshold: product.lowStockThreshold,
            trackInventory: product.trackInventory,
            featured: product.featured,
          }}
          onSubmit={handleSubmit}
          onCancel={() => router.push(`/admin/products/${id}`)}
        />
      )}
    </div>
  );
}
