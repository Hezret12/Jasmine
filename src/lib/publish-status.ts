import type { Option } from "@/lib/types";

/**
 * Publishing state shared by everything editors manage for the public site
 * (products, news, vacancies, certificates): published items are live, drafts are
 * only visible in the admin.
 */
export const PUBLISH_STATUSES = ["published", "draft"] as const;
export type PublishStatus = (typeof PUBLISH_STATUSES)[number];

/** Status options for selects and tabs, labelled in the admin's language. */
export function publishStatusOptions(labels: Record<PublishStatus, string>): Option<PublishStatus>[] {
  return PUBLISH_STATUSES.map((value) => ({ value, label: labels[value] }));
}
