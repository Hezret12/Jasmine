import { CheckCircle2Icon } from "lucide-react";

import { siteConfig } from "@/config/site";
import { Logo } from "@/components/shared/Logo";
import { ThemeToggle } from "@/components/shared/ThemeToggle";
import { DashboardMockup } from "@/components/landing/DashboardMockup";

const HIGHLIGHTS = ["Real-time revenue and order insights", "Role-based access for your whole team", "Inventory alerts before you run out"];

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <div className="flex flex-col px-4 py-6 sm:px-10">
        <div className="flex items-center justify-between">
          <Logo />
          <ThemeToggle />
        </div>
        <main className="flex flex-1 items-center justify-center py-10">
          <div className="w-full max-w-sm">{children}</div>
        </main>
        <p className="text-center text-xs text-muted-foreground lg:text-left">
          © {new Date().getFullYear()} {siteConfig.name}. All rights reserved.
        </p>
      </div>

      <aside className="relative hidden overflow-hidden border-l bg-canvas lg:flex lg:flex-col lg:justify-center lg:gap-10 lg:px-14 xl:px-20">
        <div aria-hidden className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,var(--accent),transparent_55%)]" />
        <div className="relative grid max-w-lg gap-5">
          <h2 className="text-h2">Everything your operations team needs, in one calm workspace.</h2>
          <ul className="grid gap-3">
            {HIGHLIGHTS.map((item) => (
              <li key={item} className="flex items-center gap-3 text-sm text-muted-foreground">
                <CheckCircle2Icon className="size-4 text-primary" />
                {item}
              </li>
            ))}
          </ul>
        </div>
        <DashboardMockup className="relative -mr-24 max-w-none xl:-mr-40" />
      </aside>
    </div>
  );
}
