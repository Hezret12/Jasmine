/**
 * Marketing copy for the landing pages, kept out of components so it can be
 * edited (or later sourced from a CMS) without touching layout code.
 */
import {
  BarChart3Icon,
  BellRingIcon,
  BoxesIcon,
  GaugeIcon,
  LockKeyholeIcon,
  PlugZapIcon,
  ShieldCheckIcon,
  TimerIcon,
  UsersRoundIcon,
  WorkflowIcon,
  type LucideIcon,
} from "lucide-react";

export interface Feature {
  icon: LucideIcon;
  title: string;
  description: string;
}

export const heroContent = {
  badge: "New · Inventory forecasting is here",
  title: "Run your entire commerce operation from one calm workspace",
  description:
    "Jasmine brings customers, catalog, orders and revenue into a single, fast admin — so your team spends less time switching tools and more time growing the business.",
  primaryCta: { label: "Start free trial", href: "/login" },
  secondaryCta: { label: "Book a demo", href: "/contact" },
  footnote: "14-day free trial · No credit card required",
};

export const trustedBy = ["Northwind", "Lumen & Co", "Atlas Supply", "Fernhill", "Kinfolk Goods", "Meridian"];

export const features: Feature[] = [
  {
    icon: BarChart3Icon,
    title: "Real-time analytics",
    description: "Revenue, orders and customer growth update live, with drill-downs for every channel.",
  },
  {
    icon: BoxesIcon,
    title: "Catalog & inventory",
    description: "Manage thousands of products, variants and stock levels with bulk edits and alerts.",
  },
  {
    icon: WorkflowIcon,
    title: "Order workflows",
    description: "Move orders from paid to delivered with clear statuses, notes and customer updates.",
  },
  {
    icon: UsersRoundIcon,
    title: "Team & permissions",
    description: "Invite your team with granular roles so everyone sees exactly what they need.",
  },
  {
    icon: BellRingIcon,
    title: "Smart notifications",
    description: "Low stock, large orders and failed payments surface before they become problems.",
  },
  {
    icon: PlugZapIcon,
    title: "Open REST API",
    description: "Connect your storefront, ERP or warehouse with a documented, versioned API.",
  },
];

export const platformTabs = [
  {
    value: "dashboard",
    label: "Dashboard",
    title: "Your business at a glance",
    description: "Key metrics, revenue trends and recent activity on a single screen that loads in milliseconds.",
    points: ["Live KPI cards with period comparison", "Revenue, orders and growth charts", "Activity feed across your team"],
  },
  {
    value: "orders",
    label: "Orders",
    title: "Fulfilment without the chaos",
    description: "Search, filter and act on orders in bulk. Every status change is tracked and visible to the team.",
    points: ["Status and payment filters", "Order details in a side panel", "One-click customer updates"],
  },
  {
    value: "catalog",
    label: "Catalog",
    title: "A catalog that keeps up",
    description: "Structured product data, pricing with margin insights and inventory alerts built in.",
    points: ["Categories, statuses and SKUs", "Margin and profit calculations", "Low-stock thresholds per product"],
  },
] as const;

export const benefits: Feature[] = [
  {
    icon: TimerIcon,
    title: "Save hours every week",
    description: "Replace spreadsheets and disconnected tools with one workflow your whole team understands.",
  },
  {
    icon: GaugeIcon,
    title: "Decide with confidence",
    description: "Trustworthy numbers in real time mean fewer meetings about whose report is right.",
  },
  {
    icon: ShieldCheckIcon,
    title: "Enterprise-grade security",
    description: "SSO, audit logs and role-based access keep customer data safe as you scale.",
  },
  {
    icon: LockKeyholeIcon,
    title: "You own your data",
    description: "Export everything at any time, or sync it to your warehouse through the API.",
  },
];

export const metrics = [
  { value: "38%", label: "less time on manual operations" },
  { value: "2.4×", label: "faster order fulfilment" },
  { value: "99.95%", label: "uptime over the last 12 months" },
  { value: "4,000+", label: "teams running on Jasmine" },
];

export const companyValues: Feature[] = [
  {
    icon: GaugeIcon,
    title: "Calm by default",
    description: "Software should reduce stress, not add to it. We design for clarity over cleverness.",
  },
  {
    icon: UsersRoundIcon,
    title: "Built with operators",
    description: "Every feature starts with a conversation with the people who pack, ship and support.",
  },
  {
    icon: ShieldCheckIcon,
    title: "Trust is the product",
    description: "Reliability, security and honest pricing are features we never cut corners on.",
  },
];
