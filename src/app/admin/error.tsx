"use client";

import Link from "next/link";

import { ErrorState } from "@/components/shared/ErrorState";
import { Button } from "@/components/ui/button";
import { useAdminI18n } from "@/components/admin/AdminI18nProvider";
import { Card } from "@/components/ui/card";

export default function AdminError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const { t } = useAdminI18n();
  return (
    <Card>
      <ErrorState
        title={t.shell.errorPage.title}
        description={t.shell.errorPage.description}
        onRetry={reset}
        action={
          <Button asChild variant="ghost">
            <Link href="/admin/dashboard">{t.shell.errorPage.toDashboard}</Link>
          </Button>
        }
      />
    </Card>
  );
}
