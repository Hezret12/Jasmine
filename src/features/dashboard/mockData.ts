import type { DashboardOverview } from "@/features/dashboard/types";

export const mockDashboard: DashboardOverview = {
  stats: {
    totalUsers: { value: 1_284, change: 8.2 },
    totalProducts: { value: 14, change: 16.7 },
    totalOrders: { value: 3_571, change: 12.6 },
    revenue: { value: 584_392, change: -2.4 },
  },
  // Iced tea is seasonal: sales peak in summer.
  revenue: [
    { month: "Oct", revenue: 312_400, previous: 271_200 },
    { month: "Nov", revenue: 244_900, previous: 216_300 },
    { month: "Dec", revenue: 228_300, previous: 201_800 },
    { month: "Jan", revenue: 196_100, previous: 170_400 },
    { month: "Feb", revenue: 214_700, previous: 188_900 },
    { month: "Mar", revenue: 291_500, previous: 249_200 },
    { month: "Apr", revenue: 382_800, previous: 318_600 },
    { month: "May", revenue: 489_300, previous: 414_100 },
    { month: "Jun", revenue: 611_900, previous: 520_700 },
    { month: "Jul", revenue: 676_400, previous: 582_500 },
    { month: "Aug", revenue: 691_400, previous: 601_300 },
    { month: "Sep", revenue: 584_392, previous: 598_900 },
  ],
  orders: [
    { day: "Mon", orders: 482, returns: 6 },
    { day: "Tue", orders: 518, returns: 4 },
    { day: "Wed", orders: 564, returns: 9 },
    { day: "Thu", orders: 497, returns: 5 },
    { day: "Fri", orders: 623, returns: 11 },
    { day: "Sat", orders: 701, returns: 8 },
    { day: "Sun", orders: 186, returns: 2 },
  ],
  userGrowth: [
    { month: "Apr", newUsers: 62, activeUsers: 742 },
    { month: "May", newUsers: 84, activeUsers: 798 },
    { month: "Jun", newUsers: 121, activeUsers: 861 },
    { month: "Jul", newUsers: 146, activeUsers: 934 },
    { month: "Aug", newUsers: 132, activeUsers: 1_012 },
    { month: "Sep", newUsers: 118, activeUsers: 1_096 },
  ],
  activity: [
    { id: "a1", type: "order", actor: "Hazar Önüm", message: "placed order #ORD-10482", meta: "TMT 4,284.00", date: "2026-09-28T09:42:00Z" },
    { id: "a2", type: "product", actor: "Merdan Annaýew", message: "updated stock for Sowuk Gara Çaý · 500 ml", meta: "+1,200 units", date: "2026-09-28T09:10:00Z" },
    { id: "a3", type: "user", actor: "Jeren Garaýewa", message: "joined as Manager", date: "2026-09-28T08:31:00Z" },
    { id: "a4", type: "refund", actor: "Aýna Meredowa", message: "refunded order #ORD-10461", meta: "TMT 389.90", date: "2026-09-27T17:55:00Z" },
    { id: "a5", type: "order", actor: "Marguş Daýhan", message: "placed order #ORD-10479", meta: "TMT 2,342.50", date: "2026-09-27T16:12:00Z" },
    { id: "a6", type: "product", actor: "Döwlet Orazow", message: "published Şetdaly · 500 ml", date: "2026-09-27T14:03:00Z" },
  ],
  topProducts: [
    { id: "prd_001", name: "Sowuk Gara Çaý · 500 ml", category: "black_tea", image: "/images/products/gara-lemon.jpg", unitsSold: 17_284, revenue: 172_840 },
    { id: "prd_013", name: "Şetdaly · 500 ml", category: "fruit", image: "/images/products/peach.jpg", unitsSold: 12_964, revenue: 136_122 },
    { id: "prd_005", name: "Sowuk Gök Çaý · 500 ml", category: "green_tea", image: "/images/products/green.jpg", unitsSold: 10_812, revenue: 102_714 },
    { id: "prd_009", name: "Pomegranate Nar · 500 ml", category: "fruit", image: "/images/products/pomegranate.jpg", unitsSold: 8_604, revenue: 94_644 },
    { id: "prd_003", name: "Tokaý Miweleri · 500 ml", category: "berry", image: "/images/products/forest.jpg", unitsSold: 6_530, revenue: 58_770 },
  ],
};
