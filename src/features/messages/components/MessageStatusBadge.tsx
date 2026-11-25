"use client";

import { useAdminI18n } from "@/components/admin/AdminI18nProvider";
import { StatusBadge, type StatusConfig } from "@/components/shared/StatusBadge";
import type { MessageStatus } from "@/features/messages/types";

const VARIANTS: Record<MessageStatus, StatusConfig["variant"]> = { new: "info", read: "neutral", archived: "neutral" };

export function MessageStatusBadge({ status }: { status: MessageStatus }) {
  const { t } = useAdminI18n();
  return <StatusBadge status={status} config={{ [status]: { label: t.messages.statuses[status], variant: VARIANTS[status] } } as Record<MessageStatus, StatusConfig>} />;
}
