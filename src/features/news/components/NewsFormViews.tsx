"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { FileXIcon } from "lucide-react";

import { isNotFound, isSlugTaken } from "@/lib/action-result";
import { inLocale } from "@/lib/localized";
import { useAdminI18n, type AdminI18n } from "@/components/admin/AdminI18nProvider";
import { PageHeader } from "@/components/admin/PageHeader";
import { EmptyState } from "@/components/admin/EmptyState";
import { ErrorState } from "@/components/shared/ErrorState";
import { Skeleton } from "@/components/ui/skeleton";
import { newsApi } from "@/features/news/api";
import { NewsForm } from "@/features/news/components/NewsForm";
import { useNewsArticle } from "@/features/news/hooks";
import type { NewsFormValues } from "@/features/news/schemas";
import { fromParagraphs } from "@/features/news/utils";

/** Shows the right toast for a failed save. */
function reportSaveError({ t }: AdminI18n, error: unknown, fallback: string) {
  if (isSlugTaken(error)) {
    toast.error(t.shell.saveToasts.slugTaken, { description: t.shell.saveToasts.slugTakenText });
  } else {
    toast.error(fallback, { description: error instanceof Error && error.message ? error.message : t.shell.toasts.tryAgain });
  }
}

interface EditorProps {
  onDone: () => void;
  onSaved: () => void;
}

function NewsCreate({ onDone, onSaved }: EditorProps) {
  const i18n = useAdminI18n();
  const { locale, t } = i18n;

  const handleSubmit = async (values: NewsFormValues) => {
    try {
      const article = await newsApi.create(values);
      toast.success(article.status === "published" ? t.shell.saveToasts.published : t.shell.saveToasts.draftSaved, { description: inLocale(article.title, locale) });
      onSaved();
      onDone();
    } catch (error) {
      reportSaveError(i18n, error, t.news.views.createFailed);
    }
  };

  return <NewsForm mode="create" onSubmit={handleSubmit} onCancel={onDone} />;
}

function NewsEdit({ slug, onDone, onSaved }: EditorProps & { slug: string }) {
  const i18n = useAdminI18n();
  const { locale, t } = i18n;
  const { data: article, isLoading, error, refetch } = useNewsArticle(slug);

  const handleSubmit = async (values: NewsFormValues) => {
    try {
      const saved = await newsApi.update(slug, values);
      toast.success(t.shell.saveToasts.saved, { description: inLocale(saved.title, locale) });
      onSaved();
      onDone();
    } catch (error) {
      reportSaveError(i18n, error, t.news.views.saveFailed);
    }
  };

  if (isLoading) {
    return (
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="grid gap-6 lg:col-span-2">
          <Skeleton className="h-96 rounded-2xl" />
          <Skeleton className="h-96 rounded-2xl" />
        </div>
        <Skeleton className="h-96 rounded-2xl" />
      </div>
    );
  }
  if (isNotFound(error)) return <EmptyState icon={FileXIcon} title={t.news.views.notFoundTitle} description={t.news.views.notFoundText} />;
  if (error || !article) return <ErrorState onRetry={refetch} />;

  return (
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
        images: article.images,
        publishedAt: article.publishedAt,
        status: article.status,
      }}
      onSubmit={handleSubmit}
      onCancel={onDone}
    />
  );
}

const LIST_HREF = "/admin/news";

export function NewsCreateView() {
  const router = useRouter();
  const { t } = useAdminI18n();
  return (
    <div className="grid gap-6">
      <PageHeader backHref={LIST_HREF} backLabel={t.news.titles.list} title={t.news.titles.create} description={t.news.views.createText} />
      <NewsCreate onDone={() => router.push(LIST_HREF)} onSaved={() => router.refresh()} />
    </div>
  );
}

export function NewsEditView({ slug }: { slug: string }) {
  const router = useRouter();
  const { t } = useAdminI18n();
  return (
    <div className="grid gap-6">
      <PageHeader backHref={LIST_HREF} backLabel={t.news.titles.list} title={t.news.titles.edit} />
      <NewsEdit slug={slug} onDone={() => router.push(LIST_HREF)} onSaved={() => router.refresh()} />
    </div>
  );
}
