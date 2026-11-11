"use client";

import { useAsyncData } from "@/hooks/use-async-data";
import type { ListParams } from "@/lib/types";
import { applicationsApi, vacanciesApi } from "@/features/careers/api";
import type { ApplicationFilters, VacancyFilters } from "@/features/careers/types";

export function useVacancyList(params: ListParams<VacancyFilters>) {
  return useAsyncData(`vacancies:${JSON.stringify(params)}`, () => vacanciesApi.list(params));
}

export function useVacancy(slug: string) {
  return useAsyncData(`vacancy:${slug}`, () => vacanciesApi.get(slug));
}

export function useVacancyOptions() {
  return useAsyncData("vacancy-options", () => vacanciesApi.options());
}

export function useApplicationList(params: ListParams<ApplicationFilters>) {
  return useAsyncData(`applications:${JSON.stringify(params)}`, () => applicationsApi.list(params));
}
