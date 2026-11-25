"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { FileXIcon } from "lucide-react";

import { isNotFound, isSlugTaken } from "@/lib/action-result";
import { inLocale } from "@/lib/localized";
import { useAdminI18n, type AdminI18n } from "@/components/admin/AdminI18nProvider";
import { PageHeader } from "@/components/admin/PageHeader";
import { EmptyState } from "@/components/admin/EmptyState";
import { ErrorState } from "@/components/shared/ErrorState";
import { Skeleton } from "@/components/ui/skeleton";
import { vacanciesApi } from "@/features/careers/api";
import { VacancyForm } from "@/features/careers/components/VacancyForm";
import { useVacancy } from "@/features/careers/hooks";
import type { VacancyFormValues } from "@/features/careers/schemas";
import type { Vacancy } from "@/features/careers/types";
import { fromLines } from "@/features/careers/utils";

/** Shows the right toast for a failed save. */
function reportSaveError({ t }: AdminI18n, error: unknown, fallback: string) {
  if (isSlugTaken(error)) {
    toast.error(t.shell.saveToasts.slugTaken, { description: t.shell.saveToasts.slugTakenText });
  } else {
    toast.error(fallback, { description: error instanceof Error && error.message ? error.message : t.shell.toasts.tryAgain });
  }
}

function toFormValues(vacancy: Vacancy): VacancyFormValues {
  return {
    titleRu: vacancy.title.ru,
    departmentRu: vacancy.department.ru,
    locationRu: vacancy.location.ru,
    summaryRu: vacancy.summary.ru,
    responsibilitiesRu: fromLines(vacancy.responsibilities.ru),
    requirementsRu: fromLines(vacancy.requirements.ru),
    benefitsRu: fromLines(vacancy.benefits.ru),
    titleTk: vacancy.title.tk,
    departmentTk: vacancy.department.tk,
    locationTk: vacancy.location.tk,
    summaryTk: vacancy.summary.tk,
    responsibilitiesTk: fromLines(vacancy.responsibilities.tk),
    requirementsTk: fromLines(vacancy.requirements.tk),
    benefitsTk: fromLines(vacancy.benefits.tk),
    titleEn: vacancy.title.en,
    departmentEn: vacancy.department.en,
    locationEn: vacancy.location.en,
    summaryEn: vacancy.summary.en,
    responsibilitiesEn: fromLines(vacancy.responsibilities.en),
    requirementsEn: fromLines(vacancy.requirements.en),
    benefitsEn: fromLines(vacancy.benefits.en),
    employmentType: vacancy.employmentType,
    publishedAt: vacancy.publishedAt,
    status: vacancy.status,
  };
}

interface EditorProps {
  onDone: () => void;
  onSaved: () => void;
}

function VacancyCreate({ onDone, onSaved }: EditorProps) {
  const i18n = useAdminI18n();
  const { locale, t } = i18n;
  const v = t.careers.vacancyViews;

  const handleSubmit = async (values: VacancyFormValues) => {
    try {
      const vacancy = await vacanciesApi.create(values);
      toast.success(vacancy.status === "published" ? v.published : t.shell.saveToasts.draftSaved, { description: inLocale(vacancy.title, locale) });
      onSaved();
      onDone();
    } catch (error) {
      reportSaveError(i18n, error, v.createFailed);
    }
  };

  return <VacancyForm mode="create" onSubmit={handleSubmit} onCancel={onDone} />;
}

function VacancyEdit({ slug, onDone, onSaved }: EditorProps & { slug: string }) {
  const i18n = useAdminI18n();
  const { locale, t } = i18n;
  const { data: vacancy, isLoading, error, refetch } = useVacancy(slug);

  const handleSubmit = async (values: VacancyFormValues) => {
    try {
      const saved = await vacanciesApi.update(slug, values);
      toast.success(t.shell.saveToasts.saved, { description: inLocale(saved.title, locale) });
      onSaved();
      onDone();
    } catch (error) {
      reportSaveError(i18n, error, t.careers.vacancyViews.saveFailed);
    }
  };

  if (isLoading) {
    return (
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="grid gap-6 lg:col-span-2">
          <Skeleton className="h-96 rounded-2xl" />
          <Skeleton className="h-96 rounded-2xl" />
        </div>
        <Skeleton className="h-80 rounded-2xl" />
      </div>
    );
  }
  if (isNotFound(error)) {
    return <EmptyState icon={FileXIcon} title={t.careers.vacancyViews.notFoundTitle} description={t.careers.vacancyViews.notFoundText} />;
  }
  if (error || !vacancy) return <ErrorState onRetry={refetch} />;

  return <VacancyForm mode="edit" defaultValues={toFormValues(vacancy)} onSubmit={handleSubmit} onCancel={onDone} />;
}

const LIST_HREF = "/admin/vacancies";

export function VacancyCreateView() {
  const router = useRouter();
  const { t } = useAdminI18n();
  return (
    <div className="grid gap-6">
      <PageHeader backHref={LIST_HREF} backLabel={t.careers.titles.vacancies} title={t.careers.titles.createVacancy} description={t.careers.vacancyViews.createText} />
      <VacancyCreate onDone={() => router.push(LIST_HREF)} onSaved={() => router.refresh()} />
    </div>
  );
}

export function VacancyEditView({ slug }: { slug: string }) {
  const router = useRouter();
  const { t } = useAdminI18n();
  return (
    <div className="grid gap-6">
      <PageHeader backHref={LIST_HREF} backLabel={t.careers.titles.vacancies} title={t.careers.titles.editVacancy} />
      <VacancyEdit slug={slug} onDone={() => router.push(LIST_HREF)} onSaved={() => router.refresh()} />
    </div>
  );
}
