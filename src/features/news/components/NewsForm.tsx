"use client";

import Image from "next/image";
import { useForm, useWatch, type Control } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { PUBLISH_STATUS_OPTIONS } from "@/lib/publish-status";
import { slugify } from "@/lib/slug";
import { FormActions } from "@/components/shared/FormActions";
import { FormSection } from "@/components/shared/FormSection";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { NEWS_COVER_OPTIONS } from "@/features/news/constants";
import { newsFormSchema, type NewsFormValues } from "@/features/news/schemas";
import { todayIsoDate } from "@/features/news/utils";

type FormControlType = Control<NewsFormValues>;

interface NewsFormProps {
  mode: "create" | "edit";
  defaultValues?: Partial<NewsFormValues>;
  onSubmit: (values: NewsFormValues) => Promise<void>;
  onCancel: () => void;
}

const LANGUAGES = [
  {
    key: "Ru",
    title: "Russian",
    description: "Shown on the Russian version of the site (/ru).",
    placeholders: { title: "Новый вкус: Şetdaly", excerpt: "Одно-два предложения для карточки новости.", body: "Текст статьи…" },
  },
  {
    key: "Tk",
    title: "Turkmen",
    description: "Shown on the Turkmen version of the site (/tk).",
    placeholders: { title: "Täze tagam: Şetdaly", excerpt: "Täzelik kartoçkasy üçin bir-iki sözlem.", body: "Makalanyň teksti…" },
  },
  {
    key: "En",
    title: "English",
    description: "Shown on the English version of the site (/en).",
    placeholders: { title: "New flavour: Şetdaly", excerpt: "One or two sentences for the news card.", body: "Article text…" },
  },
] as const;

function CharacterCount({ control, name, max }: { control: FormControlType; name: keyof NewsFormValues; max: number }) {
  const value = useWatch({ control, name });
  return (
    <span className="tabular-nums">
      {value?.length ?? 0} / {max.toLocaleString("en-US")}
    </span>
  );
}

function CoverPreview({ control }: { control: FormControlType }) {
  const image = useWatch({ control, name: "image" });

  return (
    <div className="relative aspect-[16/10] overflow-hidden rounded-xl border bg-muted">
      {image ? (
        <Image src={image} alt="" fill sizes="(min-width: 1024px) 380px, 100vw" className="object-cover" />
      ) : (
        <p className="grid size-full place-items-center px-6 text-center text-sm text-muted-foreground">
          Select an image to preview the cover.
        </p>
      )}
    </div>
  );
}

export function NewsForm({ mode, defaultValues, onSubmit, onCancel }: NewsFormProps) {
  const form = useForm<NewsFormValues>({
    resolver: zodResolver(newsFormSchema),
    defaultValues: {
      titleRu: "",
      titleTk: "",
      excerptRu: "",
      excerptTk: "",
      bodyRu: "",
      bodyTk: "",
      titleEn: "",
      excerptEn: "",
      bodyEn: "",
      slug: "",
      image: "",
      publishedAt: todayIsoDate(),
      status: "draft",
      ...defaultValues,
    },
    mode: "onTouched",
  });
  const { isSubmitting, isDirty } = form.formState;

  // For new articles the URL follows the Russian title until the editor changes it by hand.
  const syncSlug = (title: string) => {
    if (mode === "create" && !form.getFieldState("slug").isDirty) {
      form.setValue("slug", slugify(title), { shouldValidate: form.formState.isSubmitted });
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} noValidate className="grid gap-6">
        <div className="grid items-start gap-6 lg:grid-cols-3">
          {/* Main column: the article in every language */}
          <div className="grid gap-6 lg:col-span-2">
            {LANGUAGES.map((language) => (
              <FormSection key={language.key} title={`${language.title} content`} description={language.description}>
                <FormField
                  control={form.control}
                  name={`title${language.key}`}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Title</FormLabel>
                      <FormControl>
                        <Input
                          placeholder={language.placeholders.title}
                          {...field}
                          onChange={(event) => {
                            field.onChange(event);
                            if (language.key === "Ru") syncSlug(event.target.value);
                          }}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name={`excerpt${language.key}`}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Summary</FormLabel>
                      <FormControl>
                        <Textarea rows={2} className="min-h-16" placeholder={language.placeholders.excerpt} {...field} />
                      </FormControl>
                      <FormDescription className="flex justify-between gap-4">
                        <span>Shown on news cards and in search results.</span>
                        <CharacterCount control={form.control} name={`excerpt${language.key}`} max={200} />
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name={`body${language.key}`}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Article text</FormLabel>
                      <FormControl>
                        <Textarea rows={8} className="min-h-44" placeholder={language.placeholders.body} {...field} />
                      </FormControl>
                      <FormDescription className="flex justify-between gap-4">
                        <span>Leave an empty line between paragraphs.</span>
                        <CharacterCount control={form.control} name={`body${language.key}`} max={5000} />
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </FormSection>
            ))}
          </div>

          {/* Side column: publishing settings */}
          <div className="grid gap-6 lg:sticky lg:top-24">
            <FormSection title="Publishing">
              <FormField
                control={form.control}
                name="status"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Status</FormLabel>
                    <Select value={field.value ?? ""} onValueChange={field.onChange}>
                      <FormControl>
                        <SelectTrigger onBlur={field.onBlur}>
                          <SelectValue placeholder="Select a status" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {PUBLISH_STATUS_OPTIONS.map((option) => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormDescription>Drafts are only visible in the admin.</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="publishedAt"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Publish date</FormLabel>
                    <FormControl>
                      <Input type="date" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="slug"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>URL</FormLabel>
                    <FormControl>
                      <Input className="font-mono text-[13px]" placeholder="new-flavour-launch" {...field} />
                    </FormControl>
                    <FormDescription className="break-all">/news/{field.value || "…"}</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </FormSection>

            <FormSection title="Cover image" description="Used on news cards, the article page and social previews.">
              <CoverPreview control={form.control} />
              <FormField
                control={form.control}
                name="image"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="sr-only">Cover image</FormLabel>
                    <Select value={field.value ?? ""} onValueChange={field.onChange}>
                      <FormControl>
                        <SelectTrigger onBlur={field.onBlur}>
                          <SelectValue placeholder="Select an image" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {NEWS_COVER_OPTIONS.map((option) => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormDescription>Uploading new photos will be available once media storage is connected.</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </FormSection>
          </div>
        </div>

        <FormActions>
          <Button type="button" variant="outline" onClick={onCancel} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" disabled={isSubmitting || (mode === "edit" && !isDirty)}>
            {isSubmitting && <Spinner />}
            {mode === "create" ? "Create article" : "Save changes"}
          </Button>
        </FormActions>
      </form>
    </Form>
  );
}
