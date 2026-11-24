"use client";

import { useEffect, useRef } from "react";
import { usePathname, useSearchParams } from "next/navigation";

import { cn } from "@/lib/utils";

/**
 * The admin's content area. From tablet width up it scrolls on its own (the window
 * does not), so Next.js's scroll-to-top on navigation does not reach it: this goes
 * back to the top whenever the page or its query (e.g. a content section) changes.
 */
export function AdminMain({ className, children }: { className?: string; children: React.ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  const pathname = usePathname();
  const query = useSearchParams().toString();

  useEffect(() => {
    ref.current?.scrollTo({ top: 0 });
  }, [pathname, query]);

  return (
    <main ref={ref} id="main" className={cn(className)}>
      {children}
    </main>
  );
}
