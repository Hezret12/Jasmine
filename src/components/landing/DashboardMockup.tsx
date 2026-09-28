import { BarChart3Icon, LayoutDashboardIcon, PackageIcon, SettingsIcon, ShoppingCartIcon, UsersIcon } from "lucide-react";

import { cn } from "@/lib/utils";

const NAV = [LayoutDashboardIcon, UsersIcon, PackageIcon, ShoppingCartIcon, BarChart3Icon, SettingsIcon];

const STATS = [
  { label: "Revenue", value: "$284.4k", change: "+12.6%" },
  { label: "Orders", value: "3,571", change: "+8.2%" },
  { label: "Customers", value: "12,846", change: "+4.1%" },
];

const ROWS = [
  { id: "ORD-10482", name: "Priya Raman", status: "Paid", tone: "bg-success/12 text-success", amount: "$1,284.00" },
  { id: "ORD-10481", name: "Marcus Chen", status: "Shipped", tone: "bg-primary/10 text-primary", amount: "$342.50" },
  { id: "ORD-10480", name: "Sofia Alvarez", status: "Pending", tone: "bg-warning/20 text-warning-foreground", amount: "$89.90" },
];

/**
 * Static, non-interactive illustration of the admin dashboard for marketing
 * surfaces. Built from design tokens so it follows the theme.
 */
export function DashboardMockup({ className }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={cn("w-full max-w-4xl overflow-hidden rounded-xl border bg-card shadow-lg ring-1 ring-black/5 select-none", className)}
    >
      {/* Window chrome */}
      <div className="flex items-center gap-2 border-b bg-muted/40 px-4 py-2.5">
        <span className="size-2.5 rounded-full bg-border" />
        <span className="size-2.5 rounded-full bg-border" />
        <span className="size-2.5 rounded-full bg-border" />
        <span className="ml-3 hidden h-5 w-56 rounded-md bg-background sm:block" />
      </div>

      <div className="flex">
        {/* Sidebar */}
        <div className="hidden w-14 shrink-0 flex-col items-center gap-2 border-r bg-sidebar py-4 sm:flex">
          <span className="mb-2 size-7 rounded-lg bg-primary" />
          {NAV.map((Icon, index) => (
            <span
              key={index}
              className={cn("grid size-8 place-items-center rounded-md text-muted-foreground", index === 0 && "bg-sidebar-accent text-primary")}
            >
              <Icon className="size-4" />
            </span>
          ))}
        </div>

        {/* Content */}
        <div className="grid min-w-0 flex-1 gap-4 bg-canvas p-4 sm:p-5">
          <div className="flex items-center justify-between">
            <div className="grid gap-1.5">
              <span className="h-3 w-32 rounded bg-foreground/80" />
              <span className="h-2 w-48 rounded bg-muted-foreground/30" />
            </div>
            <span className="h-7 w-20 rounded-md bg-primary" />
          </div>

          <div className="grid grid-cols-3 gap-3">
            {STATS.map((stat) => (
              <div key={stat.label} className="grid gap-1 rounded-lg border bg-card p-3">
                <span className="text-[10px] text-muted-foreground sm:text-xs">{stat.label}</span>
                <span className="text-sm font-semibold tabular-nums sm:text-lg">{stat.value}</span>
                <span className="w-fit rounded bg-success/12 px-1 text-[10px] font-medium text-success">{stat.change}</span>
              </div>
            ))}
          </div>

          <div className="grid gap-3 lg:grid-cols-5">
            <div className="rounded-lg border bg-card p-3 lg:col-span-3">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-medium">Revenue overview</span>
                <span className="h-4 w-16 rounded bg-muted" />
              </div>
              <svg viewBox="0 0 300 100" className="h-24 w-full sm:h-28" preserveAspectRatio="none">
                <defs>
                  <linearGradient id="mockFill" x1="0" x2="0" y1="0" y2="1">
                    <stop offset="0%" stopColor="var(--chart-1)" stopOpacity="0.25" />
                    <stop offset="100%" stopColor="var(--chart-1)" stopOpacity="0" />
                  </linearGradient>
                </defs>
                {[25, 50, 75].map((y) => (
                  <line key={y} x1="0" x2="300" y1={y} y2={y} stroke="var(--border)" strokeDasharray="3 3" />
                ))}
                <path
                  d="M0 78 C25 70 45 74 70 60 S115 52 140 48 S185 30 210 36 S255 18 300 12 L300 100 L0 100 Z"
                  fill="url(#mockFill)"
                />
                <path
                  d="M0 78 C25 70 45 74 70 60 S115 52 140 48 S185 30 210 36 S255 18 300 12"
                  fill="none"
                  stroke="var(--chart-1)"
                  strokeWidth="2.5"
                />
                <path
                  d="M0 86 C30 82 50 84 80 76 S130 70 160 66 S210 56 240 58 S280 46 300 44"
                  fill="none"
                  stroke="var(--chart-2)"
                  strokeWidth="1.5"
                  strokeDasharray="4 4"
                />
              </svg>
            </div>
            <div className="hidden gap-2 rounded-lg border bg-card p-3 lg:col-span-2 lg:grid">
              <span className="text-xs font-medium">Orders this week</span>
              <div className="flex h-24 items-end gap-2">
                {[48, 56, 62, 50, 74, 88, 66].map((height, index) => (
                  <span key={index} className="flex-1 rounded-t bg-chart-1/80" style={{ height: `${height}%` }} />
                ))}
              </div>
            </div>
          </div>

          <div className="rounded-lg border bg-card">
            {ROWS.map((row) => (
              <div key={row.id} className="flex items-center gap-3 border-b px-3 py-2 text-xs last:border-0">
                <span className="w-20 font-medium">{row.id}</span>
                <span className="hidden flex-1 text-muted-foreground sm:block">{row.name}</span>
                <span className={cn("rounded px-1.5 py-0.5 text-[10px] font-medium", row.tone)}>{row.status}</span>
                <span className="ml-auto font-medium tabular-nums">{row.amount}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
