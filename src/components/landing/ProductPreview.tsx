"use client";

import { CheckIcon, PackageIcon, SearchIcon, SlidersHorizontalIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import { platformTabs } from "@/features/landing/content";
import { SectionHeading } from "@/components/landing/SectionHeading";
import { DashboardMockup } from "@/components/landing/DashboardMockup";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const ORDER_ROWS = [
  { id: "ORD-10482", customer: "Priya Raman", status: "Pending", tone: "bg-warning/20 text-warning-foreground", total: "$1,284.00" },
  { id: "ORD-10481", customer: "Marcus Chen", status: "Processing", tone: "bg-info/12 text-info", total: "$342.50" },
  { id: "ORD-10480", customer: "Sofia Alvarez", status: "Shipped", tone: "bg-primary/10 text-primary", total: "$89.90" },
  { id: "ORD-10479", customer: "Kenji Tanaka", status: "Delivered", tone: "bg-success/12 text-success", total: "$512.00" },
  { id: "ORD-10478", customer: "Amara Okafor", status: "Delivered", tone: "bg-success/12 text-success", total: "$76.40" },
];

const PRODUCT_ROWS = [
  { name: "Aero Wireless Headphones", sku: "ELE-1000", price: "$199.00", stock: "4 in stock", tone: "bg-warning" },
  { name: "Linen Lounge Set", sku: "APP-1100", price: "$129.00", stock: "212 in stock", tone: "bg-success" },
  { name: "Stoneware Dinner Set", sku: "HOM-1200", price: "$120.00", stock: "86 in stock", tone: "bg-success" },
  { name: "Trail Running Shoes", sku: "SPO-1400", price: "$140.00", stock: "Out of stock", tone: "bg-destructive" },
];

function MockFrame({ children }: { children: React.ReactNode }) {
  return (
    <div aria-hidden className="overflow-hidden rounded-xl border bg-card shadow-lg select-none">
      <div className="flex items-center gap-2 border-b bg-muted/40 px-4 py-3">
        <div className="flex h-8 flex-1 items-center gap-2 rounded-md border bg-background px-3 text-xs text-muted-foreground sm:max-w-64">
          <SearchIcon className="size-3.5" />
          Search…
        </div>
        <span className="flex h-8 items-center gap-1.5 rounded-md border bg-background px-3 text-xs">
          <SlidersHorizontalIcon className="size-3.5" />
          Filters
        </span>
      </div>
      {children}
    </div>
  );
}

function OrdersMock() {
  return (
    <MockFrame>
      <div className="divide-y text-sm">
        {ORDER_ROWS.map((row) => (
          <div key={row.id} className="flex items-center gap-4 px-4 py-3">
            <span className="w-24 font-medium">{row.id}</span>
            <span className="hidden flex-1 text-muted-foreground sm:block">{row.customer}</span>
            <span className={cn("rounded-md px-2 py-0.5 text-xs font-medium", row.tone)}>{row.status}</span>
            <span className="ml-auto font-medium tabular-nums">{row.total}</span>
          </div>
        ))}
      </div>
    </MockFrame>
  );
}

function CatalogMock() {
  return (
    <MockFrame>
      <div className="divide-y text-sm">
        {PRODUCT_ROWS.map((row) => (
          <div key={row.sku} className="flex items-center gap-3 px-4 py-3">
            <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
              <PackageIcon className="size-4" />
            </span>
            <span className="grid min-w-0 flex-1 leading-tight">
              <span className="truncate font-medium">{row.name}</span>
              <span className="font-mono text-xs text-muted-foreground">{row.sku}</span>
            </span>
            <span className="hidden items-center gap-2 text-muted-foreground sm:flex">
              <span className={cn("size-2 rounded-full", row.tone)} />
              {row.stock}
            </span>
            <span className="w-20 text-right font-medium tabular-nums">{row.price}</span>
          </div>
        ))}
      </div>
    </MockFrame>
  );
}

const MOCKS: Record<(typeof platformTabs)[number]["value"], React.ReactNode> = {
  dashboard: <DashboardMockup className="max-w-none" />,
  orders: <OrdersMock />,
  catalog: <CatalogMock />,
};

export function ProductPreview() {
  return (
    <section id="platform" className="scroll-mt-20 border-y bg-canvas py-20 md:py-28">
      <div className="container-page grid gap-12">
        <SectionHeading
          eyebrow="The platform"
          title="One admin for every part of the operation"
          description="Designed with operations teams, Jasmine keeps the important things one click away."
        />

        <Tabs defaultValue="dashboard" className="gap-10">
          <TabsList className="mx-auto h-10">
            {platformTabs.map((tab) => (
              <TabsTrigger key={tab.value} value={tab.value} className="px-4">
                {tab.label}
              </TabsTrigger>
            ))}
          </TabsList>

          {platformTabs.map((tab) => (
            <TabsContent
              key={tab.value}
              value={tab.value}
              className="grid items-center gap-10 data-[state=active]:animate-in data-[state=active]:fade-in-0 lg:grid-cols-5"
            >
              <div className="grid gap-5 lg:col-span-2">
                <h3 className="text-h2">{tab.title}</h3>
                <p className="text-muted-foreground">{tab.description}</p>
                <ul className="grid gap-3">
                  {tab.points.map((point) => (
                    <li key={point} className="flex items-center gap-3 text-sm">
                      <span className="grid size-5 place-items-center rounded-full bg-primary/10 text-primary">
                        <CheckIcon className="size-3" strokeWidth={3} />
                      </span>
                      {point}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="min-w-0 lg:col-span-3">{MOCKS[tab.value]}</div>
            </TabsContent>
          ))}
        </Tabs>
      </div>
    </section>
  );
}
