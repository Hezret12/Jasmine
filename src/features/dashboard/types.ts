import type { ProductCategory } from "@/features/products/types";

export interface Metric {
  value: number;
  /** % change vs previous period */
  change: number;
}

export type ActivityType = "order" | "product" | "user" | "refund";

export interface ActivityItem {
  id: string;
  type: ActivityType;
  actor: string;
  message: string;
  meta?: string;
  date: string;
}

export interface DashboardOverview {
  stats: {
    totalUsers: Metric;
    totalProducts: Metric;
    totalOrders: Metric;
    revenue: Metric;
  };
  revenue: { month: string; revenue: number; previous: number }[];
  orders: { day: string; orders: number; returns: number }[];
  userGrowth: { month: string; newUsers: number; activeUsers: number }[];
  activity: ActivityItem[];
  topProducts: { id: string; name: string; category: ProductCategory; image: string | null; unitsSold: number; revenue: number }[];
}
