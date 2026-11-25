"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { MapPinIcon } from "lucide-react";

import { isNotFound } from "@/lib/action-result";
import { useAdminI18n } from "@/components/admin/AdminI18nProvider";
import { EmptyState } from "@/components/admin/EmptyState";
import { PageHeader } from "@/components/admin/PageHeader";
import { ErrorState } from "@/components/shared/ErrorState";
import { Skeleton } from "@/components/ui/skeleton";
import { distributorsApi } from "@/features/distributors/api";
import { DistributorForm } from "@/features/distributors/components/DistributorForm";
import { useDistributor } from "@/features/distributors/hooks";
import type { DistributorFormValues } from "@/features/distributors/schemas";
import type { AdminDistributor } from "@/features/distributors/types";

const LIST_HREF = "/admin/distributors";
const errorText = (error: unknown, fallback: string) => (error instanceof Error && error.message ? error.message : fallback);

const valuesOf = (item: AdminDistributor): DistributorFormValues => ({
  name: item.name,
  phone: item.phone,
  regionTk: item.region.tk,
  regionRu: item.region.ru,
  regionEn: item.region.en,
  cityTk: item.city.tk,
  cityRu: item.city.ru,
  cityEn: item.city.en,
  addressTk: item.address.tk,
  addressRu: item.address.ru,
  addressEn: item.address.en,
  sortOrder: String(item.sortOrder),
  status: item.status,
});

export function DistributorCreateView() {
  const router = useRouter();
  const { t } = useAdminI18n();
  const v = t.distributors.views;

  const handleSubmit = async (values: DistributorFormValues) => {
    try {
      const item = await distributorsApi.create(values);
      toast.success(v.created, { description: item.name });
      router.push(LIST_HREF);
    } catch (error) {
      toast.error(v.createFailed, { description: errorText(error, t.shell.toasts.tryAgain) });
    }
  };

  return (
    <div className="mx-auto grid w-full max-w-4xl gap-6">
      <PageHeader backHref={LIST_HREF} backLabel={t.distributors.titles.list} title={t.distributors.titles.create} description={v.createText} />
      <DistributorForm mode="create" onSubmit={handleSubmit} onCancel={() => router.push(LIST_HREF)} />
    </div>
  );
}

export function DistributorEditView({ id }: { id: string }) {
  const router = useRouter();
  const { t } = useAdminI18n();
  const v = t.distributors.views;
  const { data: item, isLoading, error, refetch } = useDistributor(id);

  const handleSubmit = async (values: DistributorFormValues) => {
    try {
      const saved = await distributorsApi.update(id, values);
      toast.success(t.shell.saveToasts.saved, { description: saved.name });
      router.push(LIST_HREF);
    } catch (error) {
      toast.error(v.saveFailed, { description: errorText(error, t.shell.toasts.tryAgain) });
    }
  };

  return (
    <div className="mx-auto grid w-full max-w-4xl gap-6">
      <PageHeader backHref={LIST_HREF} backLabel={t.distributors.titles.list} title={t.distributors.titles.edit} description={item?.name} />
      {isLoading ? (
        <div className="grid gap-6">
          <Skeleton className="h-40 rounded-2xl" />
          <Skeleton className="h-40 rounded-2xl" />
        </div>
      ) : isNotFound(error) ? (
        <EmptyState icon={MapPinIcon} title={v.notFoundTitle} description={v.notFoundText} />
      ) : error || !item ? (
        <ErrorState onRetry={refetch} />
      ) : (
        <DistributorForm mode="edit" defaultValues={valuesOf(item)} onSubmit={handleSubmit} onCancel={() => router.push(LIST_HREF)} />
      )}
    </div>
  );
}
