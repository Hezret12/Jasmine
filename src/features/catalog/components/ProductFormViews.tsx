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
import { FlavorNotFoundError, FlavorSlugTakenError, catalogApi } from "@/features/catalog/api";
import { ProductForm } from "@/features/catalog/components/ProductForm";
import { useFlavor } from "@/features/catalog/hooks";
import { nutritionFormValues, sizeFormValues, type FlavorFormValues } from "@/features/catalog/schemas";

const LIST_HREF = "/admin/products";

/** Shows the right toast for a failed save. */
function reportSaveError(error: unknown, fallback: string) {
  if (error instanceof FlavorSlugTakenError) {
    toast.error("This product ID is already in use", { description: "Change the Product ID field and try again." });
  } else {
    toast.error(fallback, { description: "Please try again." });
  }
}

export function ProductNotFound() {
  return (
    <EmptyState
      icon={PackageXIcon}
      title="Product not found"
      description="This product may have been deleted or the link is incorrect."
      action={
        <Button asChild variant="outline">
          <Link href={LIST_HREF}>Back to products</Link>
        </Button>
      }
    />
  );
}

export function ProductCreateView() {
  const router = useRouter();

  const handleSubmit = async (values: FlavorFormValues) => {
    try {
      const flavor = await catalogApi.create(values);
      toast.success(flavor.status === "published" ? "Product published" : "Draft saved", { description: flavor.name });
      router.push(LIST_HREF);
    } catch (error) {
      reportSaveError(error, "Couldn't create the product");
    }
  };

  return (
    <div className="grid gap-6">
      <PageHeader
        backHref={LIST_HREF}
        backLabel="Products"
        title="Add product"
        description="Add a flavour to the public catalog, with its description in every language."
      />
      <ProductForm mode="create" onSubmit={handleSubmit} onCancel={() => router.push(LIST_HREF)} />
    </div>
  );
}

export function ProductEditView({ slug }: { slug: string }) {
  const router = useRouter();
  const { data: flavor, isLoading, error, refetch } = useFlavor(slug);

  const handleSubmit = async (values: FlavorFormValues) => {
    try {
      await catalogApi.update(slug, values);
      toast.success("Changes saved", { description: values.name });
      router.push(LIST_HREF);
    } catch (error) {
      reportSaveError(error, "Couldn't save changes");
    }
  };

  return (
    <div className="grid gap-6">
      <PageHeader backHref={LIST_HREF} backLabel="Products" title="Edit product" description={flavor?.name} />
      {isLoading ? (
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="grid gap-6 lg:col-span-2">
            <Skeleton className="h-40 rounded-2xl" />
            <Skeleton className="h-96 rounded-2xl" />
          </div>
          <Skeleton className="h-96 rounded-2xl" />
        </div>
      ) : error instanceof FlavorNotFoundError ? (
        <ProductNotFound />
      ) : error || !flavor ? (
        <ErrorState onRetry={refetch} />
      ) : (
        <ProductForm
          mode="edit"
          defaultValues={{
            name: flavor.name,
            slug: flavor.slug,
            category: flavor.category,
            status: flavor.status,
            image: flavor.image,
            accent: flavor.accent,
            subtitleRu: flavor.subtitle.ru,
            subtitleTk: flavor.subtitle.tk,
            descriptionRu: flavor.description.ru,
            descriptionTk: flavor.description.tk,
            ingredientsRu: flavor.ingredients.ru,
            ingredientsTk: flavor.ingredients.tk,
            subtitleEn: flavor.subtitle.en,
            descriptionEn: flavor.description.en,
            ingredientsEn: flavor.ingredients.en,
            ...nutritionFormValues(flavor.nutrition),
            sizes: flavor.sizes.map(sizeFormValues),
          }}
          onSubmit={handleSubmit}
          onCancel={() => router.push(LIST_HREF)}
        />
      )}
    </div>
  );
}
