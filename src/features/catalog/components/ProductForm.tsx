"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Maximize2Icon, PlusIcon, Settings2Icon, Trash2Icon } from "lucide-react";
import { useFieldArray, useForm, useWatch, type Control } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { cn } from "@/lib/utils";
import { publishStatusOptions } from "@/lib/publish-status";
import { slugify } from "@/lib/slug";
import { contentLocales, type Locale } from "@/i18n/config";
import { inLocale } from "@/lib/localized";
import { useAdminI18n } from "@/components/admin/AdminI18nProvider";
import { languageLabel, withOptionalHint } from "@/components/admin/language-label";
import { ImageFileInfo } from "@/components/admin/ImageFileInfo";
import { UploadButton } from "@/components/admin/UploadButton";
import { FormActions } from "@/components/shared/FormActions";
import { FormSection } from "@/components/shared/FormSection";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import {
  FLAVOR_ACCENT_PRESETS,
  STANDARD_SIZE,
  formatVolume,
} from "@/features/catalog/constants";
import {
  createFlavorFormSchema,
  sizeFormValues,
  toNumber,
  type FlavorFormValues,
  type SizeFormValues,
} from "@/features/catalog/schemas";
import { catalogApi } from "@/features/catalog/api";
import { QuickCategoryDialog } from "@/features/categories/components/QuickCategoryDialog";
import { useCategoryOptions } from "@/features/categories/hooks";
import type { ProductCategory } from "@/features/categories/types";

type FormControlType = Control<FlavorFormValues>;

interface ProductFormProps {
  mode: "create" | "edit";
  defaultValues?: Partial<FlavorFormValues>;
  onSubmit: (values: FlavorFormValues) => Promise<void>;
  onCancel: () => void;
}

/** Form field suffix per site language: `subtitleRu`, `subtitleTk`, `subtitleEn`. */
const FIELD_SUFFIX: Record<Locale, "Ru" | "Tk" | "En"> = { ru: "Ru", tk: "Tk", en: "En" };

/** Live preview of the catalog card header: photo, glow and category chip in the chosen accent colour. */
function CardPreview({ control, categories }: { control: FormControlType; categories: ProductCategory[] }) {
  const { locale, t } = useAdminI18n();
  const [image, accent, category, name] = useWatch({ control, name: ["image", "accent", "category", "name"] });
  const validAccent = /^#[0-9a-f]{6}$/i.test(accent ?? "") ? accent : "#999999";
  const selectedCategory = categories.find((item) => item.id === category);
  const categoryLabel = selectedCategory ? inLocale(selectedCategory.name, locale) : undefined;
  const [fullScreen, setFullScreen] = useState(false);

  return (
    <div className="overflow-hidden rounded-xl border bg-card">
      <div
        className="relative aspect-[4/3] overflow-hidden bg-muted"
        style={{ background: `radial-gradient(circle at 50% 35%, ${validAccent}59, transparent 70%)` }}
      >
        {image ? (
          <button
            type="button"
            onClick={() => setFullScreen(true)}
            aria-label={t.catalog.form.photoFullScreen}
            className="group absolute inset-0 cursor-zoom-in outline-none focus-visible:ring-[3px] focus-visible:ring-ring/40 focus-visible:ring-inset"
          >
            <Image src={image} alt="" fill sizes="(min-width: 1024px) 380px, 100vw" className="object-cover" />
            <span className="absolute right-3 bottom-3 grid size-9 place-items-center rounded-full bg-black/55 text-white opacity-80 backdrop-blur transition-opacity group-hover:opacity-100">
              <Maximize2Icon className="size-4" />
            </span>
          </button>
        ) : (
          <p className="grid size-full place-items-center px-6 text-center text-sm text-muted-foreground">{t.catalog.form.previewEmpty}</p>
        )}
        {categoryLabel && (
          <span
            className="absolute top-3 left-3 rounded-full px-3 py-1 text-[10px] font-semibold tracking-widest text-white uppercase backdrop-blur-md"
            style={{ backgroundColor: `${validAccent}cc` }}
          >
            {categoryLabel}
          </span>
        )}
      </div>
      <p className="truncate px-4 py-3 font-heading text-xl font-semibold">{name || t.catalog.form.previewName}</p>

      {image && (
        <Dialog open={fullScreen} onOpenChange={setFullScreen}>
          <DialogContent className="h-[calc(100dvh-2rem)] max-w-[calc(100vw-2rem)] gap-0 overflow-hidden border-0 bg-black/90 p-0 text-white sm:max-w-[calc(100vw-2rem)] [&>[data-slot=dialog-close]]:text-white">
            <DialogTitle className="sr-only">{name || t.catalog.form.photo}</DialogTitle>
            <div className="relative size-full">
              <Image src={image} alt={name || ""} fill sizes="100vw" className="object-contain" />
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}

type NumericField = "energyKcal" | "carbsG" | "caffeineMgL" | `sizes.${number}.${keyof SizeFormValues}`;

/** Example figures of a standard 500 ml bottle, shown as placeholders in an empty size. */
const SIZE_EXAMPLE = sizeFormValues(STANDARD_SIZE);

/** A new size starts empty: the editor types the plant's real figures. */
const EMPTY_SIZE = Object.fromEntries(Object.keys(SIZE_EXAMPLE).map((key) => [key, ""])) as unknown as SizeFormValues;

/** `sizes.0.packLength` → `265`; nothing for other fields (nutrition starts empty, without hints). */
function examplePlaceholder(name: NumericField) {
  const key = /^sizes\.\d+\.(\w+)$/.exec(name)?.[1] as keyof SizeFormValues | undefined;
  return key ? SIZE_EXAMPLE[key] : undefined;
}

/** A numeric input with its unit shown inside the field. */
function UnitField({
  control,
  name,
  label,
  unit,
  decimal = false,
  hint,
}: {
  control: FormControlType;
  name: NumericField;
  label: string;
  unit: string;
  decimal?: boolean;
  hint?: string;
}) {
  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FormLabel>{label}</FormLabel>
          <div className="relative">
            <FormControl>
              <Input inputMode={decimal ? "decimal" : "numeric"} placeholder={examplePlaceholder(name)} className="pr-12 tabular-nums" {...field} />
            </FormControl>
            <span aria-hidden className="pointer-events-none absolute inset-y-0 right-3 grid place-items-center text-xs text-muted-foreground">
              {unit}
            </span>
          </div>
          {hint && <FormDescription>{hint}</FormDescription>}
          <FormMessage />
        </FormItem>
      )}
    />
  );
}

/** Live check of one size's figures: bottles per pallet, and the cargo weight implied by the blocks. */
function SizeSummary({ control, index }: { control: FormControlType; index: number }) {
  const { t, formatNumber } = useAdminI18n();
  const f = t.catalog.form;
  const [units, packWeight, packs, palletWeight] = useWatch({
    control,
    name: [`sizes.${index}.unitsPerPack`, `sizes.${index}.packWeight`, `sizes.${index}.packsPerPallet`, `sizes.${index}.palletWeight`],
  });
  const bottles = toNumber(units ?? "") * toNumber(packs ?? "");
  const cargo = toNumber(packWeight ?? "") * toNumber(packs ?? "");
  const pallet = toNumber(palletWeight ?? "");
  if (!Number.isFinite(bottles) || !bottles) return null;
  const tooLight = Number.isFinite(cargo) && Number.isFinite(pallet) && pallet > 0 && pallet < cargo;

  return (
    <div className="grid gap-1 rounded-lg border bg-background px-3 py-2.5 text-sm">
      <p>
        <span className="text-muted-foreground">{f.bottlesPerPallet}</span> <span className="font-semibold tabular-nums">{formatNumber(bottles)}</span>
      </p>
      {Number.isFinite(cargo) && cargo > 0 && (
        <p className={cn(tooLight && "text-destructive")}>
          <span className="text-muted-foreground">{f.blocksWeigh}</span>{" "}
          <span className="font-semibold tabular-nums">
            {formatNumber(Math.round(cargo))} {t.shell.units.kg}
          </span>
          {tooLight && f.tooLight}
        </p>
      )}
    </div>
  );
}

/** One bottle size: its volume, the shrink-wrapped block and the loaded pallet. */
function SizeCard({ control, index, onRemove }: { control: FormControlType; index: number; onRemove?: () => void }) {
  const { locale, t, fmt } = useAdminI18n();
  const f = t.catalog.form;
  const u = t.shell.units;
  const volume = toNumber(useWatch({ control, name: `sizes.${index}.volumeMl` }) ?? "");
  const title = Number.isFinite(volume) && volume > 0 ? fmt(f.sizeTitle, { volume: formatVolume(volume, locale) }) : fmt(f.sizeFallback, { number: index + 1 });

  return (
    <fieldset className="grid min-w-0 gap-4 rounded-xl border bg-muted/30 p-4">
      <legend className="sr-only">{title}</legend>
      <div className="flex items-center justify-between gap-3">
        <p aria-hidden className="text-sm font-semibold">
          {title}
        </p>
        {onRemove && (
          <Button type="button" variant="ghost" size="sm" onClick={onRemove} className="text-muted-foreground hover:text-destructive">
            <Trash2Icon aria-hidden />
            {f.remove}
          </Button>
        )}
      </div>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(9.5rem,1fr))] items-start gap-4">
        <UnitField control={control} name={`sizes.${index}.volumeMl`} label={f.volume} unit={u.ml} hint={f.volumeHint} />
        <UnitField control={control} name={`sizes.${index}.unitsPerPack`} label={f.bottlesPerBlock} unit={u.pcs} />
        <UnitField control={control} name={`sizes.${index}.packsPerPallet`} label={f.blocksPerPallet} unit={u.pcs} />
      </div>
      <div className="grid gap-2">
        <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">{f.block}</p>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(7.5rem,1fr))] items-start gap-4">
          <UnitField control={control} name={`sizes.${index}.packLength`} label={f.length} unit={u.mm} />
          <UnitField control={control} name={`sizes.${index}.packWidth`} label={f.width} unit={u.mm} />
          <UnitField control={control} name={`sizes.${index}.packHeight`} label={f.height} unit={u.mm} />
          <UnitField control={control} name={`sizes.${index}.packWeight`} label={f.weight} unit={u.kg} decimal />
        </div>
      </div>
      <div className="grid gap-2">
        <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">{f.pallet}</p>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(7.5rem,1fr))] items-start gap-4">
          <UnitField control={control} name={`sizes.${index}.palletLength`} label={f.length} unit={u.mm} />
          <UnitField control={control} name={`sizes.${index}.palletWidth`} label={f.width} unit={u.mm} />
          <UnitField control={control} name={`sizes.${index}.palletHeight`} label={f.height} unit={u.mm} />
          <UnitField control={control} name={`sizes.${index}.palletWeight`} label={f.weight} unit={u.kg} decimal />
        </div>
      </div>
      <SizeSummary control={control} index={index} />
    </fieldset>
  );
}

export function ProductForm({ mode, defaultValues, onSubmit, onCancel }: ProductFormProps) {
  const { locale, t, fmt } = useAdminI18n();
  const f = t.catalog.form;
  const shell = t.shell;
  const schema = useMemo(() => createFlavorFormSchema(t.catalog.validation, shell.units), [t.catalog.validation, shell.units]);
  const form = useForm<FlavorFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: "",
      slug: "",
      status: "draft",
      image: "",
      accent: FLAVOR_ACCENT_PRESETS[0],
      subtitleRu: "",
      subtitleTk: "",
      descriptionRu: "",
      descriptionTk: "",
      ingredientsRu: "",
      ingredientsTk: "",
      subtitleEn: "",
      descriptionEn: "",
      ingredientsEn: "",
      // New products start from the standard bottle and sample label figures.
      energyKcal: "",
      carbsG: "",
      caffeineMgL: "",
      sizes: [EMPTY_SIZE],
      ...defaultValues,
    },
    // Fields are checked when Save is clicked, not while typing.
    mode: "onSubmit",
    reValidateMode: "onSubmit",
  });
  const { isSubmitting, isDirty, errors } = form.formState;
  const sizes = useFieldArray({ control: form.control, name: "sizes" });
  const [categoriesKey, setCategoriesKey] = useState(0);
  const { data: categories } = useCategoryOptions(categoriesKey);
  const [addingCategory, setAddingCategory] = useState(false);

  // A new size starts empty too, with the example figures as placeholders.
  const addSize = () => {
    sizes.append({ ...EMPTY_SIZE }, { focusName: `sizes.${sizes.fields.length}.volumeMl` });
  };

  // For new products the ID follows the name until the editor changes it by hand.
  // A taken ID is shown on the field itself, before anything is sent.
  const savedSlug = defaultValues?.slug;
  const submit = async (values: FlavorFormValues) => {
    try {
      if (!(await catalogApi.isSlugFree(values.slug, savedSlug))) {
        form.setError("slug", { message: t.catalog.views.idTaken }, { shouldFocus: true });
        return;
      }
    } catch {
      // The server checks again on save.
    }
    await onSubmit(values);
  };

  const syncSlug = (name: string) => {
    if (mode === "create" && !form.getFieldState("slug").isDirty) {
      form.setValue("slug", slugify(name).slice(0, 60));
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(submit)} noValidate className="grid gap-6">
        <div className="grid items-start gap-6 lg:grid-cols-3">
          {/* Main column */}
          <div className="grid gap-6 lg:col-span-2">
            <FormSection title={f.productTitle} description={f.productText}>
              <div className="grid gap-5 sm:grid-cols-2">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{f.name}</FormLabel>
                      <FormControl>
                        <Input
                          placeholder={f.namePlaceholder}
                          {...field}
                          onChange={(event) => {
                            field.onChange(event);
                            syncSlug(event.target.value);
                          }}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="category"
                  render={({ field }) => (
                    <FormItem>
                      {/* As tall as a plain label (14px), so this field lines up with "Product name";
                          the small buttons overflow the row instead of growing it. */}
                      <div className="flex h-3.5 items-center justify-between gap-2">
                        <FormLabel>{f.category}</FormLabel>
                        <div className="-my-2 flex items-center gap-1">
                          <Button type="button" variant="ghost" size="sm" className="h-7 px-2 text-primary" onClick={() => setAddingCategory(true)}>
                            <PlusIcon />
                            {t.categories.form.quickAdd}
                          </Button>
                          <Button asChild variant="ghost" size="sm" className="h-7 px-2 text-muted-foreground">
                            <Link href="/admin/categories" target="_blank" aria-label={t.categories.titles.list} title={t.categories.titles.list}>
                              <Settings2Icon />
                            </Link>
                          </Button>
                        </div>
                      </div>
                      {/* Radix reports "" while its options change; never let that clear the choice. */}
                      <Select value={field.value ?? ""} onValueChange={(value) => value && field.onChange(value)}>
                        <FormControl>
                          <SelectTrigger onBlur={field.onBlur}>
                            <SelectValue placeholder={f.categoryPlaceholder} />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {(categories ?? []).map((category) => (
                            <SelectItem key={category.id} value={category.id}>
                              {inLocale(category.name, locale)}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                      <QuickCategoryDialog
                        open={addingCategory}
                        onOpenChange={setAddingCategory}
                        onCreated={(category) => {
                          setCategoriesKey((key) => key + 1);
                          form.setValue("category", category.id, { shouldDirty: true });
                        }}
                      />
                    </FormItem>
                  )}
                />
              </div>
            </FormSection>

            {contentLocales.map((language) => {
              const suffix = FIELD_SUFFIX[language];
              const placeholders = t.catalog.placeholders[language];
              return (
                <FormSection
                  key={language}
                  title={fmt(shell.contentIn, { language: languageLabel(shell, language) })}
                  description={withOptionalHint(shell, language, fmt(f.languageText, { language: shell.languages[language], path: `/${language}/catalog` }))}
                >
                  <FormField
                    control={form.control}
                    name={`subtitle${suffix}`}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{f.tagline}</FormLabel>
                        <FormControl>
                          <Input lang={language} placeholder={placeholders.subtitle} {...field} />
                        </FormControl>
                        <FormDescription>{f.taglineHint}</FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name={`description${suffix}`}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{f.description}</FormLabel>
                        <FormControl>
                          <Textarea lang={language} rows={4} placeholder={placeholders.description} {...field} />
                        </FormControl>
                        <FormDescription className="text-right tabular-nums">{field.value?.length ?? 0} / 400</FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name={`ingredients${suffix}`}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{f.ingredients}</FormLabel>
                        <FormControl>
                          <Input lang={language} placeholder={placeholders.ingredients} {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </FormSection>
              );
            })}

            <FormSection title={f.nutritionTitle} description={f.nutritionText}>
              <div className="grid grid-cols-[repeat(auto-fit,minmax(9.5rem,1fr))] items-start gap-4">
                <UnitField control={form.control} name="energyKcal" label={f.energy} unit={shell.units.kcal} decimal />
                <UnitField control={form.control} name="carbsG" label={f.carbs} unit={shell.units.g} decimal />
                <UnitField control={form.control} name="caffeineMgL" label={f.caffeine} unit={shell.units.mgL} decimal hint={f.caffeineHint} />
              </div>
            </FormSection>

            <FormSection title={f.sizesTitle} description={f.sizesText}>
              {sizes.fields.map((item, index) => (
                <SizeCard
                  key={item.id}
                  control={form.control}
                  index={index}
                  onRemove={sizes.fields.length > 1 ? () => sizes.remove(index) : undefined}
                />
              ))}
              {(errors.sizes?.root?.message ?? errors.sizes?.message) && (
                <p className="text-sm text-destructive">{errors.sizes?.root?.message ?? errors.sizes?.message}</p>
              )}
              {sizes.fields.length < 8 && (
                <Button type="button" variant="outline" onClick={addSize} className="justify-self-start">
                  <PlusIcon aria-hidden />
                  {f.addSize}
                </Button>
              )}
            </FormSection>
          </div>

          {/* Side column */}
          <div className="grid gap-6 lg:sticky lg:top-0">
            <FormSection title={shell.publishing.title}>
              <FormField
                control={form.control}
                name="status"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{shell.publishing.status}</FormLabel>
                    <Select value={field.value ?? ""} onValueChange={field.onChange}>
                      <FormControl>
                        <SelectTrigger onBlur={field.onBlur}>
                          <SelectValue placeholder={shell.publishing.statusPlaceholder} />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {publishStatusOptions(shell.status).map((option) => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormDescription>{f.statusHint}</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="slug"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{f.productId}</FormLabel>
                    <FormControl>
                      <Input className="font-mono text-[13px]" autoComplete="off" autoCapitalize="none" spellCheck={false} {...field} />
                    </FormControl>
                    <FormDescription>{f.productIdHint}</FormDescription>
                    {field.value && <FormDescription className="font-mono break-all">/catalog#{field.value}</FormDescription>}
                    <FormMessage />
                  </FormItem>
                )}
              />
            </FormSection>

            <FormSection title={f.appearanceTitle} description={f.appearanceText}>
              <CardPreview control={form.control} categories={categories ?? []} />
              <FormField
                control={form.control}
                name="image"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{f.photo}</FormLabel>
                    <FormControl>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                        <UploadButton
                          purpose="image"
                          accept="image/jpeg,image/png,image/webp,image/avif"
                          label={field.value ? f.photoReplace : f.photoUpload}
                          onUploaded={(file) => form.setValue("image", file.url, { shouldDirty: true, shouldValidate: true })}
                        />
                        <ImageFileInfo url={field.value} />
                      </div>
                    </FormControl>
                    <FormDescription>{f.photoHint}</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="accent"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{f.accent}</FormLabel>
                    <div className="flex flex-wrap gap-2">
                      {FLAVOR_ACCENT_PRESETS.map((color) => (
                        <button
                          key={color}
                          type="button"
                          aria-label={fmt(f.accentUse, { color })}
                          aria-pressed={field.value?.toUpperCase() === color}
                          onClick={() => field.onChange(color)}
                          style={{ backgroundColor: color }}
                          className={cn(
                            "size-7 rounded-full border border-black/10 transition-transform outline-none hover:scale-110 focus-visible:ring-[3px] focus-visible:ring-ring/40",
                            field.value?.toUpperCase() === color && "ring-2 ring-foreground ring-offset-2 ring-offset-card",
                          )}
                        />
                      ))}
                    </div>
                    <FormControl>
                      <Input className="font-mono text-[13px] uppercase" placeholder="#FDB813" maxLength={7} {...field} />
                    </FormControl>
                    <FormDescription>{f.accentHint}</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </FormSection>
          </div>
        </div>

        <FormActions>
          <Button type="button" variant="outline" onClick={onCancel} disabled={isSubmitting}>
            {shell.actions.cancel}
          </Button>
          <Button type="submit" disabled={isSubmitting || (mode === "edit" && !isDirty)}>
            {isSubmitting && <Spinner />}
            {mode === "create" ? f.submitCreate : shell.actions.save}
          </Button>
        </FormActions>
      </form>
    </Form>
  );
}
