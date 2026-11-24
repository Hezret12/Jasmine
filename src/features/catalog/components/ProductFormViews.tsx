"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { PackageXIcon } from "lucide-react";

import { isNotFound, isSlugTaken } from "@/lib/action-result";
import { useAdminI18n, type AdminI18n } from "@/components/admin/AdminI18nProvider";
import { PageHeader } from "@/components/admin/PageHeader";
import { EmptyState } from "@/components/admin/EmptyState";
import { ErrorState } from "@/components/shared/ErrorState";
import { Skeleton } from "@/components/ui/skeleton";
import { catalogApi } from "@/features/catalog/api";
import { ProductForm } from "@/features/catalog/components/ProductForm";
import { useFlavor } from "@/features/catalog/hooks";
import { nutritionFormValues, sizeFormValues, type FlavorFormValues } from "@/features/catalog/schemas";

/** Shows the right toast for a failed save. */
function reportSaveError({ t }: AdminI18n, error: unknown, fallback: string) {
  if (isSlugTaken(error)) {
    toast.error(t.catalog.views.idTaken, { description: t.catalog.views.idTakenText });
  } else {
    toast.error(fallback, { description: error instanceof Error && error.message ? error.message : t.shell.toasts.tryAgain });
  }
}

interface EditorProps {
  onDone: () => void;
  onSaved: () => void;
}

function ProductCreate({ onDone, onSaved }: EditorProps) {
  const i18n = useAdminI18n();
  const { t } = i18n;

  const handleSubmit = async (values: FlavorFormValues) => {
    try {
      const flavor = await catalogApi.create(values);
      toast.success(flavor.status === "published" ? t.shell.saveToasts.published : t.shell.saveToasts.draftSaved, { description: flavor.name });
      onSaved();
      onDone();
    } catch (error) {
      reportSaveError(i18n, error, t.catalog.views.createFailed);
    }
  };

  return <ProductForm mode="create" onSubmit={handleSubmit} onCancel={onDone} />;
}

function ProductEdit({ slug, onDone, onSaved }: EditorProps & { slug: string }) {
  const { data: flavor, isLoading, error, refetch } = useFlavor(slug);
  const i18n = useAdminI18n();
  const { t } = i18n;

  const handleSubmit = async (values: FlavorFormValues) => {
    try {
      await catalogApi.update(slug, values);
      toast.success(t.shell.saveToasts.saved, { description: values.name });
      onSaved();
      onDone();
    } catch (error) {
      reportSaveError(i18n, error, t.catalog.views.saveFailed);
    }
  };

  if (isLoading) {
    return (
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="grid gap-6 lg:col-span-2">
          <Skeleton className="h-40 rounded-2xl" />
          <Skeleton className="h-96 rounded-2xl" />
        </div>
        <Skeleton className="h-96 rounded-2xl" />
      </div>
    );
  }
  if (isNotFound(error)) {
    return <EmptyState icon={PackageXIcon} title={t.catalog.views.notFoundTitle} description={t.catalog.views.notFoundText} />;
  }
  if (error || !flavor) return <ErrorState onRetry={refetch} />;

  return (
    <ProductForm
      mode="edit"
      defaultValues={{
        name: flavor.name,
        slug: flavor.slug,
        category: flavor.category.id,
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
      onCancel={onDone}
    />
  );
}

const LIST_HREF = "/admin/products";

export function ProductCreateView() {
  const router = useRouter();
  const { t } = useAdminI18n();
  return (
    <div className="grid gap-6">
      <PageHeader backHref={LIST_HREF} backLabel={t.catalog.titles.list} title={t.catalog.titles.create} description={t.catalog.views.createText} />
      <ProductCreate onDone={() => router.push(LIST_HREF)} onSaved={() => router.refresh()} />
    </div>
  );
}

export function ProductEditView({ slug }: { slug: string }) {
  const router = useRouter();
  const { t } = useAdminI18n();
  return (
    <div className="grid gap-6">
      <PageHeader backHref={LIST_HREF} backLabel={t.catalog.titles.list} title={t.catalog.titles.edit} />
      <ProductEdit slug={slug} onDone={() => router.push(LIST_HREF)} onSaved={() => router.refresh()} />
    </div>
  );
}
