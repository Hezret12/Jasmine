"use client";

import Link from "next/link";

import { ErrorState } from "@/components/shared/ErrorState";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function AdminError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <Card>
      <ErrorState
        title="This page couldn't be displayed"
        description="An unexpected error occurred. You can try again or go back to the dashboard."
        onRetry={reset}
        action={
          <Button asChild variant="ghost">
            <Link href="/admin/dashboard">Go to dashboard</Link>
          </Button>
        }
      />
    </Card>
  );
}
