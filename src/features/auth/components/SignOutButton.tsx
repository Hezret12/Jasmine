"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LogOutIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import { signOutQuietly } from "@/lib/session-hint";
import { Spinner } from "@/components/ui/spinner";

interface SignOutButtonProps {
  label: string;
  pendingLabel: string;
  /** Page to show once signed out. */
  redirectTo: string;
  className?: string;
}

export function SignOutButton({ label, pendingLabel, redirectTo, className }: SignOutButtonProps) {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  return (
    <button
      type="button"
      disabled={pending}
      onClick={async () => {
        setPending(true);
        await signOutQuietly();
        router.replace(redirectTo);
        router.refresh();
      }}
      className={cn(
        "inline-flex h-11 items-center justify-center gap-2 rounded-full border border-border bg-card px-5 text-sm font-semibold transition-colors outline-none hover:border-destructive/50 hover:text-destructive focus-visible:ring-[3px] focus-visible:ring-ring/40 disabled:opacity-60",
        className,
      )}
    >
      {pending ? <Spinner /> : <LogOutIcon aria-hidden className="size-4" />}
      {pending ? pendingLabel : label}
    </button>
  );
}
