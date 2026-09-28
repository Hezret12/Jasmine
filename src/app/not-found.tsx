import Link from "next/link";
import { ArrowLeftIcon } from "lucide-react";

import { Logo } from "@/components/shared/Logo";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="grid min-h-dvh place-items-center px-4">
      <div className="grid max-w-md justify-items-center gap-6 text-center">
        <Logo />
        <p className="text-sm font-semibold text-primary">404</p>
        <div className="grid gap-2">
          <h1 className="text-h1">Page not found</h1>
          <p className="text-muted-foreground">The page you&apos;re looking for doesn&apos;t exist or has been moved.</p>
        </div>
        <div className="flex gap-3">
          <Button asChild>
            <Link href="/">
              <ArrowLeftIcon />
              Back home
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/admin/dashboard">Open dashboard</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
