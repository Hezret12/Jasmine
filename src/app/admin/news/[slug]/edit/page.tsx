import type { Metadata } from "next";

import { NewsEditView } from "@/features/news/components/NewsFormViews";

export const metadata: Metadata = { title: "Edit article" };

export default async function EditNewsPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <NewsEditView slug={slug} />;
}
