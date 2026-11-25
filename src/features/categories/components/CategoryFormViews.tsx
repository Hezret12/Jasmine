"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { TagIcon } from "lucide-react";

import { isNotFound } from "@/lib/action-result";
import { inLocale } from "@/lib/localized";
import { useAdminI18n } from "@/components/admin/AdminI18nProvider";
import { EmptyState } from "@/components/admin/EmptyState";
import { PageHeader } from "@/components/admin/PageHeader";
import { ErrorState } from "@/components/shared/ErrorState";
import { Skeleton } from "@/components/ui/skeleton";
import { categoriesApi } from "@/features/categories/api";
import { CategoryForm } from "@/features/categories/components/CategoryForm";
import { useCategory } from "@/features/categories/hooks";
import type { CategoryFormValues } from "@/features/categories/schemas";

const LIST_HREF = "/admin/categories";
const errorText = (error: unknown, fallback: string) => (error instanceof Error && error.message ? error.message : fallback);

export function CategoryCreateView() {
  const router = useRouter();
  const { locale, t } = useAdminI18n();
  const v = t.categories.views;

  const handleSubmit = async (values: CategoryFormValues) => {
    try {
      const category = await categoriesApi.create(values);
      toast.success(v.created, { description: inLocale(category.name, locale) });
      router.push(LIST_HREF);
    } catch (error) {
      toast.error(v.createFailed, { description: errorText(error, t.shell.toasts.tryAgain) });
    }
  };

  return (
    <div className="mx-auto grid w-full max-w-4xl gap-6">
      <PageHeader backHref={LIST_HREF} backLabel={t.categories.titles.list} title={t.categories.titles.create} description={v.createText} />
      <CategoryForm mode="create" onSubmit={handleSubmit} onCancel={() => router.push(LIST_HREF)} />
    </div>
  );
}

export function CategoryEditView({ id }: { id: string }) {
  const router = useRouter();
  const { locale, t } = useAdminI18n();
  const v = t.categories.views;
  const { data: category, isLoading, error, refetch } = useCategory(id);

  const handleSubmit = async (values: CategoryFormValues) => {
    try {
      const saved = await categoriesApi.update(id, values);
      toast.success(t.shell.saveToasts.saved, { description: inLocale(saved.name, locale) });
      router.push(LIST_HREF);
    } catch (error) {
      toast.error(v.saveFailed, { description: errorText(error, t.shell.toasts.tryAgain) });
    }
  };

  return (
    <div className="mx-auto grid w-full max-w-4xl gap-6">
      <PageHeader backHref={LIST_HREF} backLabel={t.categories.titles.list} title={t.categories.titles.edit} description={(category ? inLocale(category.name, locale) : undefined)} />
      {isLoading ? (
        <div className="grid gap-6">
          <Skeleton className="h-40 rounded-2xl" />
          <Skeleton className="h-40 rounded-2xl" />
        </div>
      ) : isNotFound(error) ? (
        <EmptyState icon={TagIcon} title={v.notFoundTitle} description={v.notFoundText} />
      ) : error || !category ? (
        <ErrorState onRetry={refetch} />
      ) : (
        <CategoryForm
          mode="edit"
          categoryId={category.id}
          defaultValues={{ nameTk: category.name.tk, nameRu: category.name.ru, nameEn: category.name.en, slug: category.slug, sortOrder: String(category.sortOrder) }}
          onSubmit={handleSubmit}
          onCancel={() => router.push(LIST_HREF)}
        />
      )}
    </div>
  );
}
