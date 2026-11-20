"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { FileXIcon } from "lucide-react";

import { EmptyState } from "@/components/admin/EmptyState";
import { PageHeader } from "@/components/admin/PageHeader";
import { ErrorState } from "@/components/shared/ErrorState";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { NewsNotFoundError, NewsSlugTakenError, newsApi } from "@/features/news/api";
import { NewsForm } from "@/features/news/components/NewsForm";
import { useNewsArticle } from "@/features/news/hooks";
import type { NewsFormValues } from "@/features/news/schemas";
import { fromParagraphs } from "@/features/news/utils";

const LIST_HREF = "/admin/news";

/** Shows the right toast for a failed save. */
function reportSaveError(error: unknown, fallback: string) {
  if (error instanceof NewsSlugTakenError) {
    toast.error("This URL is already in use", { description: "Change the URL field and try again." });
  } else {
    toast.error(fallback, { description: "Please try again." });
  }
}

export function NewsNotFound() {
  return (
    <EmptyState
      icon={FileXIcon}
      title="Article not found"
      description="This article may have been deleted or the link is incorrect."
      action={
        <Button asChild variant="outline">
          <Link href={LIST_HREF}>Back to news</Link>
        </Button>
      }
    />
  );
}

export function NewsCreateView() {
  const router = useRouter();

  const handleSubmit = async (values: NewsFormValues) => {
    try {
      const article = await newsApi.create(values);
      toast.success(article.status === "published" ? "Article published" : "Draft saved", { description: article.title.ru });
      router.push(LIST_HREF);
    } catch (error) {
      reportSaveError(error, "Couldn't create the article");
    }
  };

  return (
    <div className="grid gap-6">
      <PageHeader
        backHref={LIST_HREF}
        backLabel="News"
        title="New article"
        description="Write the article in every language, pick a cover and publish it."
      />
      <NewsForm mode="create" onSubmit={handleSubmit} onCancel={() => router.push(LIST_HREF)} />
    </div>
  );
}

export function NewsEditView({ slug }: { slug: string }) {
  const router = useRouter();
  const { data: article, isLoading, error, refetch } = useNewsArticle(slug);

  const handleSubmit = async (values: NewsFormValues) => {
    try {
      await newsApi.update(slug, values);
      toast.success("Changes saved", { description: values.titleRu });
      router.push(LIST_HREF);
    } catch (error) {
      reportSaveError(error, "Couldn't save changes");
    }
  };

  return (
    <div className="grid gap-6">
      <PageHeader backHref={LIST_HREF} backLabel="News" title="Edit article" description={article?.title.ru} />
      {isLoading ? (
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="grid gap-6 lg:col-span-2">
            <Skeleton className="h-96 rounded-2xl" />
            <Skeleton className="h-96 rounded-2xl" />
          </div>
          <Skeleton className="h-96 rounded-2xl" />
        </div>
      ) : error instanceof NewsNotFoundError ? (
        <NewsNotFound />
      ) : error || !article ? (
        <ErrorState onRetry={refetch} />
      ) : (
        <NewsForm
          mode="edit"
          defaultValues={{
            titleRu: article.title.ru,
            titleTk: article.title.tk,
            excerptRu: article.excerpt.ru,
            excerptTk: article.excerpt.tk,
            bodyRu: fromParagraphs(article.body.ru),
            bodyTk: fromParagraphs(article.body.tk),
            titleEn: article.title.en,
            excerptEn: article.excerpt.en,
            bodyEn: fromParagraphs(article.body.en),
            slug: article.slug,
            images: article.images,
            publishedAt: article.publishedAt,
            status: article.status,
          }}
          onSubmit={handleSubmit}
          onCancel={() => router.push(LIST_HREF)}
        />
      )}
    </div>
  );
}
