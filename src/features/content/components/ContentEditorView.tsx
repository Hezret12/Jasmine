"use client";

import { useMemo, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { toast } from "sonner";

import { cn } from "@/lib/utils";
import { contentLocales, locales, type Locale, type Localized } from "@/i18n/config";
import { useAdminI18n } from "@/components/admin/AdminI18nProvider";
import { PageHeader } from "@/components/admin/PageHeader";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { ErrorState } from "@/components/shared/ErrorState";
import { FormActions } from "@/components/shared/FormActions";
import { FormSection } from "@/components/shared/FormSection";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { contentApi, type ContentChange, type SiteContent } from "@/features/content/api";
import { useSiteContent } from "@/features/content/hooks";
import { CONTENT_SECTIONS, getContentSection, type ContentSection } from "@/features/content/sections";
import { fieldLabel, flattenText, getAtPath } from "@/features/content/utils";
import { SiteImagesEditor } from "@/features/site-images/components/SiteImagesEditor";

/** Texts longer than this get a multi-line field. */
const LONG_TEXT = 70;

/** Every text of a section, keyed by `<block>.<path>`, with its value in each language. */
type SectionValues = Record<string, Localized>;

function readSection(content: SiteContent, section: ContentSection): SectionValues {
  const values: SectionValues = {};
  for (const block of section.blocks) {
    // Russian is the source dictionary, so it defines which fields exist.
    for (const field of flattenText(content.ru[block.key])) {
      values[`${block.key}.${field.path}`] = Object.fromEntries(
        locales.map((locale) => [locale, locale === "ru" ? field.value : getAtPath(content[locale][block.key], field.path)]),
      ) as Localized;
    }
  }
  return values;
}

function SectionNav({ activeId, onSelect }: { activeId: string; onSelect: (id: string) => void }) {
  const { t } = useAdminI18n();
  return (
    <Card className="min-w-0 p-2 lg:sticky lg:top-0">
      <nav aria-label={t.content.sectionsLabel} className="flex gap-1 overflow-x-auto lg:flex-col lg:overflow-visible">
        {CONTENT_SECTIONS.map((section) => {
          const Icon = section.icon;
          const active = section.id === activeId;
          return (
            <button
              key={section.id}
              type="button"
              aria-current={active ? "page" : undefined}
              onClick={() => onSelect(section.id)}
              className={cn(
                "flex shrink-0 items-start gap-3 rounded-xl px-3 py-2.5 text-left transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring/40",
                active ? "bg-primary/10" : "hover:bg-accent",
              )}
            >
              <Icon className={cn("mt-0.5 size-4 shrink-0", active ? "text-primary" : "text-muted-foreground")} />
              <span className="grid gap-0.5">
                <span className={cn("text-sm font-medium whitespace-nowrap", active && "text-primary")}>{t.content.sections[section.id].title}</span>
                <span className="hidden text-xs text-muted-foreground lg:block">{t.content.sections[section.id].description}</span>
              </span>
            </button>
          );
        })}
      </nav>
    </Card>
  );
}

interface TextFieldRowProps {
  id: string;
  label: string;
  value: Localized;
  onChange: (locale: Locale, value: string) => void;
}

function TextFieldRow({ id, label, value, onChange }: TextFieldRowProps) {
  const multiline = Math.max(...locales.map((locale) => value[locale].length)) > LONG_TEXT;
  const Field = multiline ? Textarea : Input;
  const { t } = useAdminI18n();

  return (
    <fieldset className="grid gap-2">
      <legend className="mb-2 text-sm font-medium">{label}</legend>
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {contentLocales.map((locale) => {
          const empty = value[locale].trim() === "";
          return (
            <div key={locale} className="grid gap-1.5">
              <label htmlFor={`${id}-${locale}`} className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                {t.shell.languages[locale]}
              </label>
              <Field
                id={`${id}-${locale}`}
                lang={locale}
                value={value[locale]}
                aria-invalid={empty}
                onChange={(event) => onChange(locale, event.target.value)}
                {...(multiline ? { rows: 3, className: "min-h-20" } : {})}
              />
              {empty && <p className="text-xs text-destructive">{t.content.emptyField}</p>}
            </div>
          );
        })}
      </div>
    </fieldset>
  );
}

function ContentEditor({ content, section, onSaved }: { content: SiteContent; section: ContentSection; onSaved: () => void }) {
  const router = useRouter();
  const pathname = usePathname();
  const { t, fmt, plural } = useAdminI18n();
  const m = t.content;
  const saved = useMemo(() => readSection(content, section), [content, section]);
  const [values, setValues] = useState(saved);
  const [isSaving, setIsSaving] = useState(false);
  const [pendingSectionId, setPendingSectionId] = useState<string | null>(null);

  const changedKeys = Object.keys(values).filter((key) => locales.some((locale) => values[key][locale] !== saved[key]?.[locale]));
  const isDirty = changedKeys.length > 0;
  const hasEmptyField = Object.values(values).some((value) => locales.some((locale) => value[locale].trim() === ""));

  const goToSection = (id: string) => router.replace(`${pathname}?section=${id}`, { scroll: false });

  const selectSection = (id: string) => {
    if (id === section.id) return;
    if (isDirty) setPendingSectionId(id);
    else goToSection(id);
  };

  const save = async () => {
    const changes: ContentChange[] = changedKeys.map((key) => {
      const block = section.blocks.find((item) => key.startsWith(`${item.key}.`))!;
      return { block: block.key, path: key.slice(block.key.length + 1), value: values[key] };
    });

    setIsSaving(true);
    try {
      await contentApi.save(changes);
      toast.success(m.saved, { description: fmt(plural(changes.length, m.savedText), { section: m.sections[section.id].title }) });
      onSaved();
    } catch (error) {
      toast.error(m.saveFailed, { description: error instanceof Error && error.message ? error.message : t.shell.toasts.tryAgain });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 lg:grid-cols-[17rem_minmax(0,1fr)]">
      <SectionNav activeId={section.id} onSelect={selectSection} />

      <form
        noValidate
        className="grid gap-6"
        onSubmit={(event) => {
          event.preventDefault();
          void save();
        }}
      >
        {section.blocks.map((block) => {
          const prefix = `${block.key}.`;
          const keys = Object.keys(values).filter((key) => key.startsWith(prefix));
          return (
            <FormSection key={block.key} title={m.blocks[block.key]} contentClassName="gap-6">
              {keys.map((key) => (
                <TextFieldRow
                  key={key}
                  id={key}
                  label={fieldLabel(key.slice(prefix.length), m.fieldWords)}
                  value={values[key]}
                  onChange={(locale, text) => setValues((current) => ({ ...current, [key]: { ...current[key], [locale]: text } }))}
                />
              ))}
            </FormSection>
          );
        })}

        <FormActions className="items-center">
          <p className="mr-auto pl-2 text-sm text-muted-foreground">
            {isDirty ? plural(changedKeys.length, m.unsaved) : m.allSaved}
          </p>
          <Button type="button" variant="outline" onClick={() => setValues(saved)} disabled={!isDirty || isSaving}>
            {t.shell.actions.discard}
          </Button>
          <Button type="submit" disabled={!isDirty || hasEmptyField || isSaving}>
            {isSaving && <Spinner />}
            {t.shell.actions.save}
          </Button>
        </FormActions>
      </form>

      <ConfirmDialog
        open={pendingSectionId !== null}
        onOpenChange={(open) => !open && setPendingSectionId(null)}
        title={m.leaveTitle}
        description={m.leaveText}
        confirmLabel={m.leaveConfirm}
        variant="destructive"
        onConfirm={() => {
          if (pendingSectionId) goToSection(pendingSectionId);
        }}
      />
    </div>
  );
}

/** Site images: photos, saved one by one, so there is nothing unsaved to lose when leaving. */
function ImagesSection() {
  const router = useRouter();
  const pathname = usePathname();
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 lg:grid-cols-[17rem_minmax(0,1fr)]">
      <SectionNav activeId="images" onSelect={(id) => id !== "images" && router.replace(`${pathname}?section=${id}`, { scroll: false })} />
      <SiteImagesEditor />
    </div>
  );
}

export function ContentEditorView({ sectionId }: { sectionId?: string }) {
  const { data: content, isLoading, error, refetch } = useSiteContent();
  const section = getContentSection(sectionId);
  const { t } = useAdminI18n();

  if (section.id === "images") {
    return (
      <div className="grid gap-6">
        <PageHeader title={t.content.title} description={t.content.description} />
        <ImagesSection />
      </div>
    );
  }

  return (
    <div className="grid gap-6">
      <PageHeader
        title={t.content.title}
        description={t.content.description}
      />
      {error ? (
        <Card>
          <ErrorState description={t.content.loadError} onRetry={refetch} />
        </Card>
      ) : !content ? (
        <div className="grid gap-6 lg:grid-cols-[17rem_minmax(0,1fr)]">
          <Skeleton className="h-96 rounded-2xl" />
          <Skeleton className="h-[32rem] rounded-2xl" />
        </div>
      ) : (
        // Keyed by section so switching sections starts from that section's saved texts.
        <div className={cn(isLoading && "opacity-60 transition-opacity")}>
          <ContentEditor key={section.id} content={content} section={section} onSaved={refetch} />
        </div>
      )}
    </div>
  );
}
