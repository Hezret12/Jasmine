import type { AdminDictionary } from "@/i18n/admin/dictionaries";
import type { Option } from "@/lib/types";
import { APPLICATION_STATUSES, EMPLOYMENT_TYPES, type ApplicationStatus, type EmploymentType } from "@/features/careers/types";

type CareersText = AdminDictionary["careers"];

/** Admin options, labelled in the admin's language (the site takes its labels from its own dictionaries). */
export const employmentOptions = (t: CareersText): Option<EmploymentType>[] => EMPLOYMENT_TYPES.map((value) => ({ value, label: t.employment[value] }));

export const applicationStatusOptions = (t: CareersText): Option<ApplicationStatus>[] =>
  APPLICATION_STATUSES.map((value) => ({ value, label: t.statuses[value] }));

/** schema.org `employmentType` for the JobPosting structured data. */
export const SCHEMA_EMPLOYMENT_TYPE: Record<EmploymentType, string> = {
  full_time: "FULL_TIME",
  part_time: "PART_TIME",
  shift: "FULL_TIME",
  internship: "INTERN",
};

/** CV upload limits — checked in the browser now, and by the backend once uploads are stored. */
export const CV_MAX_BYTES = 5 * 1024 * 1024;
export const CV_ACCEPT = ".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document";
export const CV_EXTENSIONS = ["pdf", "doc", "docx"];
