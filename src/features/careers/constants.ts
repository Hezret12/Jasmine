import type { Option } from "@/lib/types";
import type { ApplicationStatus, EmploymentType } from "@/features/careers/types";

/** Admin labels (the admin is English; the site takes its labels from the dictionaries). */
export const EMPLOYMENT_TYPE_OPTIONS: Option<EmploymentType>[] = [
  { value: "full_time", label: "Full-time" },
  { value: "part_time", label: "Part-time" },
  { value: "shift", label: "Shift work" },
  { value: "internship", label: "Internship" },
];

export const APPLICATION_STATUS_OPTIONS: Option<ApplicationStatus>[] = [
  { value: "new", label: "New" },
  { value: "reviewing", label: "Reviewing" },
  { value: "interview", label: "Interview" },
  { value: "hired", label: "Hired" },
  { value: "rejected", label: "Rejected" },
];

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
