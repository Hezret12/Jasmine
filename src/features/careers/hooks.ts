"use client";

import { useAsyncData } from "@/hooks/use-async-data";
import { useInfiniteList } from "@/hooks/use-infinite-list";
import type { ListQuery } from "@/lib/types";
import { applicationsApi, vacanciesApi } from "@/features/careers/api";
import type { ApplicationFilters, VacancyFilters } from "@/features/careers/types";

export function useVacancyList(query: ListQuery<VacancyFilters>) {
  return useInfiniteList("vacancies", query, vacanciesApi.list);
}

export function useVacancy(slug: string) {
  return useAsyncData(`vacancy:${slug}`, () => vacanciesApi.get(slug));
}

export function useVacancyOptions() {
  return useAsyncData("vacancy-options", () => vacanciesApi.options());
}

export function useApplicationList(query: ListQuery<ApplicationFilters>) {
  return useInfiniteList("applications", query, applicationsApi.list);
}
