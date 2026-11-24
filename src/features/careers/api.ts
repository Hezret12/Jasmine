/**
 * Careers API for the admin's client components: thin wrappers over the Server
 * Actions in `actions.ts`. The public site reads vacancies from `data.ts` and sends
 * applications with `submitApplication` from `submit.ts`.
 */
import { unwrap } from "@/lib/action-result";
import type { ListParams } from "@/lib/types";
import {
  createVacancy,
  getVacancyForEdit,
  listApplications,
  listVacancies,
  listVacancyOptions,
  removeApplication,
  removeVacancy,
  setApplicationStatus,
  updateVacancy,
} from "@/features/careers/actions";
import type { VacancyFormValues } from "@/features/careers/schemas";
import type { ApplicationFilters, ApplicationStatus, VacancyFilters } from "@/features/careers/types";

export type { VacancyWithCount } from "@/features/careers/data";

export const vacanciesApi = {
  list: (params: ListParams<VacancyFilters>) => unwrap(listVacancies(params)),
  options: () => unwrap(listVacancyOptions()),
  get: (slug: string) => unwrap(getVacancyForEdit(slug)),
  create: (values: VacancyFormValues) => unwrap(createVacancy(values)),
  update: (slug: string, values: VacancyFormValues) => unwrap(updateVacancy(slug, values)),
  remove: (slug: string) => unwrap(removeVacancy(slug)),
};

export const applicationsApi = {
  list: (params: ListParams<ApplicationFilters>) => unwrap(listApplications(params)),
  setStatus: (id: string, status: ApplicationStatus) => unwrap(setApplicationStatus(id, status)),
  remove: (id: string) => unwrap(removeApplication(id)),
};
