import type { Metadata } from "next";

import { NewsListView } from "@/features/news/components/NewsListView";

export const metadata: Metadata = { title: "News" };

export default function NewsAdminPage() {
  return <NewsListView />;
}
