export type NotificationKind = "order" | "user" | "inventory" | "system";

export interface AppNotification {
  id: string;
  kind: NotificationKind;
  title: string;
  description: string;
  createdAt: string;
  read: boolean;
}

export const mockNotifications: AppNotification[] = [
  {
    id: "ntf_1",
    kind: "order",
    title: "New order #ORD-10482",
    description: "Priya Raman placed an order for $1,284.00",
    createdAt: "2026-09-28T09:42:00Z",
    read: false,
  },
  {
    id: "ntf_2",
    kind: "inventory",
    title: "Low stock alert",
    description: "Aero Wireless Headphones has 4 units left",
    createdAt: "2026-09-28T08:15:00Z",
    read: false,
  },
  {
    id: "ntf_3",
    kind: "user",
    title: "New team member",
    description: "Marcus Chen accepted the invitation",
    createdAt: "2026-09-27T16:03:00Z",
    read: false,
  },
  {
    id: "ntf_4",
    kind: "system",
    title: "Weekly report ready",
    description: "Your revenue report for Sep 21–27 is available",
    createdAt: "2026-09-27T07:00:00Z",
    read: true,
  },
];
