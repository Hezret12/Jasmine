"use client";

import type { PublishStatus } from "@/lib/publish-status";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { useAdminI18n } from "@/components/admin/AdminI18nProvider";

export function PublishStatusBadge({ status }: { status: PublishStatus }) {
  const { t } = useAdminI18n();
  return (
    <StatusBadge
      status={status}
      config={{ published: { label: t.shell.status.published, variant: "success" }, draft: { label: t.shell.status.draft, variant: "neutral" } }}
    />
  );
}
