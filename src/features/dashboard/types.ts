export type ActivityType = "news" | "product" | "content" | "user";

export interface ActivityItem {
  id: string;
  type: ActivityType;
  actor: string;
  message: string;
  date: string;
}

export interface DashboardOverview {
  /** Live counts of what is currently managed in the admin. */
  stats: {
    publishedProducts: number;
    publishedNews: number;
    drafts: number;
    teamMembers: number;
  };
  /** Monthly visits to the public site, compared with the same month a year earlier. */
  visits: { month: string; visits: number; previous: number }[];
  activity: ActivityItem[];
}
