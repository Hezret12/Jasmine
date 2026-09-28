import type { Metadata } from "next";

import { OrdersListView } from "@/features/orders/components/OrdersListView";

export const metadata: Metadata = { title: "Orders" };

export default function OrdersPage() {
  return <OrdersListView />;
}
