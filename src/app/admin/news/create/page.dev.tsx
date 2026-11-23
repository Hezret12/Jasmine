import type { Metadata } from "next";

import { NewsCreateView } from "@/features/news/components/NewsFormViews";

export const metadata: Metadata = { title: "New article" };

export default function CreateNewsPage() {
  return <NewsCreateView />;
}
