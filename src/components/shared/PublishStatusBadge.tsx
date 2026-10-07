import type { PublishStatus } from "@/lib/publish-status";
import { StatusBadge, type StatusConfig } from "@/components/shared/StatusBadge";

const CONFIG: Record<PublishStatus, StatusConfig> = {
  published: { label: "Published", variant: "success" },
  draft: { label: "Draft", variant: "neutral" },
};

export function PublishStatusBadge({ status }: { status: PublishStatus }) {
  return <StatusBadge status={status} config={CONFIG} />;
}
