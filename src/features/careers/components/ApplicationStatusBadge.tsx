"use client";

import { useAdminI18n } from "@/components/admin/AdminI18nProvider";
import { StatusBadge, type StatusConfig } from "@/components/shared/StatusBadge";
import type { ApplicationStatus } from "@/features/careers/types";

const VARIANTS: Record<ApplicationStatus, StatusConfig["variant"]> = {
  new: "info",
  reviewing: "warning",
  interview: "brand",
  hired: "success",
  rejected: "neutral",
};

export function ApplicationStatusBadge({ status }: { status: ApplicationStatus }) {
  const { t } = useAdminI18n();
  return <StatusBadge status={status} config={{ [status]: { label: t.careers.statuses[status], variant: VARIANTS[status] } } as Record<ApplicationStatus, StatusConfig>} />;
}
