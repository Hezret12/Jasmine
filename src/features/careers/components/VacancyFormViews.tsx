"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { FileXIcon } from "lucide-react";

import { EmptyState } from "@/components/admin/EmptyState";
import { PageHeader } from "@/components/admin/PageHeader";
import { ErrorState } from "@/components/shared/ErrorState";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { VacancyNotFoundError, VacancySlugTakenError, vacanciesApi } from "@/features/careers/api";
import { VacancyForm } from "@/features/careers/components/VacancyForm";
import { useVacancy } from "@/features/careers/hooks";
import type { VacancyFormValues } from "@/features/careers/schemas";
import type { Vacancy } from "@/features/careers/types";
import { fromLines } from "@/features/careers/utils";

const LIST_HREF = "/admin/vacancies";

/** Shows the right toast for a failed save. */
function reportSaveError(error: unknown, fallback: string) {
  if (error instanceof VacancySlugTakenError) {
    toast.error("This URL is already in use", { description: "Change the URL field and try again." });
  } else {
    toast.error(fallback, { description: "Please try again." });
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
    slug: vacancy.slug,
    employmentType: vacancy.employmentType,
    publishedAt: vacancy.publishedAt,
    status: vacancy.status,
  };
}

export function VacancyNotFound() {
  return (
    <EmptyState
      icon={FileXIcon}
      title="Vacancy not found"
      description="This vacancy may have been deleted or the link is incorrect."
      action={
        <Button asChild variant="outline">
          <Link href={LIST_HREF}>Back to vacancies</Link>
        </Button>
      }
    />
  );
}

export function VacancyCreateView() {
  const router = useRouter();

  const handleSubmit = async (values: VacancyFormValues) => {
    try {
      const vacancy = await vacanciesApi.create(values);
      toast.success(vacancy.status === "published" ? "Vacancy published" : "Draft saved", { description: vacancy.title.ru });
      router.push(LIST_HREF);
    } catch (error) {
      reportSaveError(error, "Couldn't create the vacancy");
    }
  };

  return (
    <div className="grid gap-6">
      <PageHeader
        backHref={LIST_HREF}
        backLabel="Vacancies"
        title="New vacancy"
        description="Describe the position in every language and open it for applications."
      />
      <VacancyForm mode="create" onSubmit={handleSubmit} onCancel={() => router.push(LIST_HREF)} />
    </div>
  );
}

export function VacancyEditView({ slug }: { slug: string }) {
  const router = useRouter();
  const { data: vacancy, isLoading, error, refetch } = useVacancy(slug);

  const handleSubmit = async (values: VacancyFormValues) => {
    try {
      await vacanciesApi.update(slug, values);
      toast.success("Changes saved", { description: values.titleRu });
      router.push(LIST_HREF);
    } catch (error) {
      reportSaveError(error, "Couldn't save changes");
    }
  };

  return (
    <div className="grid gap-6">
      <PageHeader backHref={LIST_HREF} backLabel="Vacancies" title="Edit vacancy" description={vacancy?.title.ru} />
      {isLoading ? (
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="grid gap-6 lg:col-span-2">
            <Skeleton className="h-96 rounded-2xl" />
            <Skeleton className="h-96 rounded-2xl" />
          </div>
          <Skeleton className="h-80 rounded-2xl" />
        </div>
      ) : error instanceof VacancyNotFoundError ? (
        <VacancyNotFound />
      ) : error || !vacancy ? (
        <ErrorState onRetry={refetch} />
      ) : (
        <VacancyForm mode="edit" defaultValues={toFormValues(vacancy)} onSubmit={handleSubmit} onCancel={() => router.push(LIST_HREF)} />
      )}
    </div>
  );
}
