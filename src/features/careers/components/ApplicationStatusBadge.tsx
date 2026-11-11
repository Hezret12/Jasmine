import { StatusBadge, type StatusConfig } from "@/components/shared/StatusBadge";
import type { ApplicationStatus } from "@/features/careers/types";

const CONFIG: Record<ApplicationStatus, StatusConfig> = {
  new: { label: "New", variant: "info" },
  reviewing: { label: "Reviewing", variant: "warning" },
  interview: { label: "Interview", variant: "brand" },
  hired: { label: "Hired", variant: "success" },
  rejected: { label: "Rejected", variant: "neutral" },
};

export function ApplicationStatusBadge({ status }: { status: ApplicationStatus }) {
  return <StatusBadge status={status} config={CONFIG} />;
}
