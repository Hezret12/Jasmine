import type { DashboardOverview } from "@/features/dashboard/types";

// Iced tea is seasonal: interest in the site peaks in summer.
export const mockVisits: DashboardOverview["visits"] = [
  { month: "Oct", visits: 6_240, previous: 5_120 },
  { month: "Nov", visits: 4_890, previous: 4_310 },
  { month: "Dec", visits: 4_560, previous: 4_020 },
  { month: "Jan", visits: 3_920, previous: 3_410 },
  { month: "Feb", visits: 4_290, previous: 3_780 },
  { month: "Mar", visits: 5_830, previous: 4_980 },
  { month: "Apr", visits: 7_650, previous: 6_370 },
  { month: "May", visits: 9_780, previous: 8_280 },
  { month: "Jun", visits: 12_230, previous: 10_410 },
  { month: "Jul", visits: 13_520, previous: 11_650 },
  { month: "Aug", visits: 13_820, previous: 12_020 },
  { month: "Sep", visits: 11_680, previous: 11_970 },
];

export const mockActivity: DashboardOverview["activity"] = [
  { id: "a1", type: "news", actor: "Mizemez Admin", message: "published “Новый вкус: Şetdaly”", date: "2026-09-28T09:42:00Z" },
  { id: "a2", type: "product", actor: "Merdan Annaýew", message: "added Şetdaly to the catalog", date: "2026-09-28T09:10:00Z" },
  { id: "a3", type: "content", actor: "Jeren Garaýewa", message: "updated the Home page hero texts", date: "2026-09-27T16:31:00Z" },
  { id: "a4", type: "user", actor: "Döwlet Orazow", message: "joined as Editor", date: "2026-09-27T11:55:00Z" },
  { id: "a5", type: "content", actor: "Mizemez Admin", message: "edited the Contacts page", date: "2026-09-26T14:12:00Z" },
  { id: "a6", type: "news", actor: "Jeren Garaýewa", message: "saved a draft: “JASMÍN зимой: идеи подачи”", date: "2026-09-25T10:03:00Z" },
];
