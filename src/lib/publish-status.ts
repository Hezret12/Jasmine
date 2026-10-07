import type { Option } from "@/lib/types";

/**
 * Publishing state shared by everything editors manage for the public site
 * (products, news): published items are live, drafts are only visible in the admin.
 */
export const PUBLISH_STATUSES = ["published", "draft"] as const;
export type PublishStatus = (typeof PUBLISH_STATUSES)[number];

export const PUBLISH_STATUS_OPTIONS: Option<PublishStatus>[] = [
  { value: "published", label: "Published" },
  { value: "draft", label: "Draft" },
];
