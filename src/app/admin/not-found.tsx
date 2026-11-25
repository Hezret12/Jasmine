"use client";

import Link from "next/link";
import { FileQuestionIcon } from "lucide-react";

import { useAdminI18n } from "@/components/admin/AdminI18nProvider";
import { EmptyState } from "@/components/admin/EmptyState";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

/** 404 inside the admin shell, in the admin language. */
export default function AdminNotFound() {
  const { t } = useAdminI18n();
  return (
    <Card>
      <EmptyState
        icon={FileQuestionIcon}
        title={t.shell.notFoundPage.title}
        description={t.shell.notFoundPage.description}
        action={
          <Button asChild variant="ghost">
            <Link href="/admin/dashboard">{t.shell.errorPage.toDashboard}</Link>
          </Button>
        }
      />
    </Card>
  );
}
