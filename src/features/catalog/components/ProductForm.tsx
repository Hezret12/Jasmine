"use client";

import Image from "next/image";
import { PlusIcon, Trash2Icon } from "lucide-react";
import { useFieldArray, useForm, useWatch, type Control } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { cn } from "@/lib/utils";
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
import {
  FLAVOR_ACCENT_PRESETS,
  FLAVOR_CATEGORY_OPTIONS,
  FLAVOR_IMAGE_OPTIONS,
  SAMPLE_NUTRITION,
  STANDARD_SIZE,
  formatVolume,
} from "@/features/catalog/constants";
import {
  flavorFormSchema,
  nutritionFormValues,
  sizeFormValues,
  toNumber,
  type FlavorFormValues,
  type SizeFormValues,
} from "@/features/catalog/schemas";

type FormControlType = Control<FlavorFormValues>;

interface ProductFormProps {
  mode: "create" | "edit";
  defaultValues?: Partial<FlavorFormValues>;
  onSubmit: (values: FlavorFormValues) => Promise<void>;
  onCancel: () => void;
}

const LANGUAGES = [
  {
    key: "Ru",
    title: "Russian",
    description: "Shown on the Russian version of the catalog (/ru/catalog).",
    placeholders: {
      subtitle: "Холодный чёрный чай с лимоном",
      description: "Опишите вкус, аромат и характер напитка…",
      ingredients: "Чёрный чай, лимонный сок, сахар, вода",
    },
  },
  {
    key: "Tk",
    title: "Turkmen",
    description: "Shown on the Turkmen version of the catalog (/tk/catalog).",
    placeholders: {
      subtitle: "Limonly sowuk gara çaý",
      description: "Içginiň tagamyny, ysyny we häsiýetini beýan ediň…",
      ingredients: "Gara çaý, limon şiresi, şeker, suw",
    },
  },
  {
    key: "En",
    title: "English",
    description: "Shown on the English version of the catalog (/en/catalog).",
    placeholders: {
      subtitle: "Iced black tea with lemon",
      description: "Describe the taste, aroma and character of the drink…",
      ingredients: "Black tea, lemon juice, sugar, water",
    },
  },
] as const;

/** Live preview of the catalog card header: photo, glow and category chip in the chosen accent colour. */
function CardPreview({ control }: { control: FormControlType }) {
  const [image, accent, category, name] = useWatch({ control, name: ["image", "accent", "category", "name"] });
  const validAccent = /^#[0-9a-f]{6}$/i.test(accent ?? "") ? accent : "#999999";
  const categoryLabel = FLAVOR_CATEGORY_OPTIONS.find((option) => option.value === category)?.label;

  return (
    <div className="overflow-hidden rounded-xl border bg-card">
      <div
        className="relative aspect-[4/3] overflow-hidden bg-muted"
        style={{ background: `radial-gradient(circle at 50% 35%, ${validAccent}59, transparent 70%)` }}
      >
        {image ? (
          <Image src={image} alt="" fill sizes="(min-width: 1024px) 380px, 100vw" className="object-cover" />
        ) : (
          <p className="grid size-full place-items-center px-6 text-center text-sm text-muted-foreground">
            Select a photo to preview the catalog card.
          </p>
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
      <p className="truncate px-4 py-3 font-heading text-xl font-semibold">{name || "Product name"}</p>
    </div>
  );
}

type NumericField = "energyKcal" | "carbsG" | "caffeineMgL" | `sizes.${number}.${keyof SizeFormValues}`;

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
              <Input inputMode={decimal ? "decimal" : "numeric"} className="pr-12 tabular-nums" {...field} />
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
        <span className="text-muted-foreground">Bottles per pallet:</span> <span className="font-semibold tabular-nums">{bottles.toLocaleString("en-US")}</span>
      </p>
      {Number.isFinite(cargo) && cargo > 0 && (
        <p className={cn(tooLight && "text-destructive")}>
          <span className="text-muted-foreground">Blocks alone weigh:</span>{" "}
          <span className="font-semibold tabular-nums">{Math.round(cargo).toLocaleString("en-US")} kg</span>
          {tooLight && " — the pallet weight should be at least this (gross, pallet included)."}
        </p>
      )}
    </div>
  );
}

/** One bottle size: its volume, the shrink-wrapped block and the loaded pallet. */
function SizeCard({ control, index, onRemove }: { control: FormControlType; index: number; onRemove?: () => void }) {
  const volume = toNumber(useWatch({ control, name: `sizes.${index}.volumeMl` }) ?? "");
  const title = Number.isFinite(volume) && volume > 0 ? `${formatVolume(volume, "en")} bottle` : `Bottle size ${index + 1}`;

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
            Remove
          </Button>
        )}
      </div>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(9.5rem,1fr))] items-start gap-4">
        <UnitField control={control} name={`sizes.${index}.volumeMl`} label="Volume" unit="ml" hint="e.g. 500 for 0.5 l" />
        <UnitField control={control} name={`sizes.${index}.unitsPerPack`} label="Bottles per block" unit="pcs" />
        <UnitField control={control} name={`sizes.${index}.packsPerPallet`} label="Blocks per pallet" unit="pcs" />
      </div>
      <div className="grid gap-2">
        <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">One block (shrink pack)</p>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(7.5rem,1fr))] items-start gap-4">
          <UnitField control={control} name={`sizes.${index}.packLength`} label="Length" unit="mm" />
          <UnitField control={control} name={`sizes.${index}.packWidth`} label="Width" unit="mm" />
          <UnitField control={control} name={`sizes.${index}.packHeight`} label="Height" unit="mm" />
          <UnitField control={control} name={`sizes.${index}.packWeight`} label="Weight" unit="kg" decimal />
        </div>
      </div>
      <div className="grid gap-2">
        <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">One pallet (loaded)</p>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(7.5rem,1fr))] items-start gap-4">
          <UnitField control={control} name={`sizes.${index}.palletLength`} label="Length" unit="mm" />
          <UnitField control={control} name={`sizes.${index}.palletWidth`} label="Width" unit="mm" />
          <UnitField control={control} name={`sizes.${index}.palletHeight`} label="Height" unit="mm" />
          <UnitField control={control} name={`sizes.${index}.palletWeight`} label="Weight" unit="kg" decimal />
        </div>
      </div>
      <SizeSummary control={control} index={index} />
    </fieldset>
  );
}

export function ProductForm({ mode, defaultValues, onSubmit, onCancel }: ProductFormProps) {
  const form = useForm<FlavorFormValues>({
    resolver: zodResolver(flavorFormSchema),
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
      ...nutritionFormValues(SAMPLE_NUTRITION),
      sizes: [sizeFormValues(STANDARD_SIZE)],
      ...defaultValues,
    },
    mode: "onTouched",
  });
  const { isSubmitting, isDirty, errors } = form.formState;
  const sizes = useFieldArray({ control: form.control, name: "sizes" });

  // A new size copies the last one's block and pallet (usually only the volume and counts differ).
  const addSize = () => {
    const last = form.getValues(`sizes.${sizes.fields.length - 1}`);
    sizes.append({ ...(last ?? sizeFormValues(STANDARD_SIZE)), volumeMl: "" }, { focusName: `sizes.${sizes.fields.length}.volumeMl` });
  };

  // For new products the ID follows the name until the editor changes it by hand.
  const syncSlug = (name: string) => {
    if (mode === "create" && !form.getFieldState("slug").isDirty) {
      form.setValue("slug", slugify(name), { shouldValidate: form.formState.isSubmitted });
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} noValidate className="grid gap-6">
        <div className="grid items-start gap-6 lg:grid-cols-3">
          {/* Main column */}
          <div className="grid gap-6 lg:col-span-2">
            <FormSection title="Product" description="The name is printed on the label, so it is the same in every language.">
              <div className="grid gap-5 sm:grid-cols-2">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Product name</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="e.g. Sowuk Gara Çaý"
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
                      <FormLabel>Category</FormLabel>
                      <Select value={field.value ?? ""} onValueChange={field.onChange}>
                        <FormControl>
                          <SelectTrigger onBlur={field.onBlur}>
                            <SelectValue placeholder="Select a category" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {FLAVOR_CATEGORY_OPTIONS.map((option) => (
                            <SelectItem key={option.value} value={option.value}>
                              {option.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </FormSection>

            {LANGUAGES.map((language) => (
              <FormSection key={language.key} title={`${language.title} content`} description={language.description}>
                <FormField
                  control={form.control}
                  name={`subtitle${language.key}`}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Tagline</FormLabel>
                      <FormControl>
                        <Input placeholder={language.placeholders.subtitle} {...field} />
                      </FormControl>
                      <FormDescription>One line under the product name.</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name={`description${language.key}`}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Description</FormLabel>
                      <FormControl>
                        <Textarea rows={4} placeholder={language.placeholders.description} {...field} />
                      </FormControl>
                      <FormDescription className="text-right tabular-nums">{field.value?.length ?? 0} / 400</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name={`ingredients${language.key}`}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Ingredients</FormLabel>
                      <FormControl>
                        <Input placeholder={language.placeholders.ingredients} {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </FormSection>
            ))}

            <FormSection title="Nutrition" description="As printed on the label. Shown as figures on the product details.">
              <div className="grid grid-cols-[repeat(auto-fit,minmax(9.5rem,1fr))] items-start gap-4">
                <UnitField control={form.control} name="energyKcal" label="Energy per 100 ml" unit="kcal" decimal />
                <UnitField control={form.control} name="carbsG" label="Carbs per 100 ml" unit="g" decimal />
                <UnitField
                  control={form.control}
                  name="caffeineMgL"
                  label="Caffeine per litre"
                  unit="mg/L"
                  decimal
                  hint="Leave empty if the drink has no caffeine."
                />
              </div>
            </FormSection>

            <FormSection
              title="Sizes & packaging"
              description="Every bottle size the flavour is sold in, with its block and pallet — shown to wholesale and export buyers. Sizes are length × width × height in millimetres; weights are gross, in kilograms."
            >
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
                  Add bottle size
                </Button>
              )}
            </FormSection>
          </div>

          {/* Side column */}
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
                    <FormDescription>Drafts are hidden from the public catalog.</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="slug"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Product ID</FormLabel>
                    <FormControl>
                      <Input className="font-mono text-[13px]" placeholder="gara-lemon" {...field} />
                    </FormControl>
                    <FormDescription className="break-all">/catalog#{field.value || "…"}</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </FormSection>

            <FormSection title="Appearance" description="How the product looks on its catalog card.">
              <CardPreview control={form.control} />
              <FormField
                control={form.control}
                name="image"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Photo</FormLabel>
                    <Select value={field.value ?? ""} onValueChange={field.onChange}>
                      <FormControl>
                        <SelectTrigger onBlur={field.onBlur}>
                          <SelectValue placeholder="Select a photo" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {FLAVOR_IMAGE_OPTIONS.map((option) => (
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
              <FormField
                control={form.control}
                name="accent"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Accent colour</FormLabel>
                    <div className="flex flex-wrap gap-2">
                      {FLAVOR_ACCENT_PRESETS.map((color) => (
                        <button
                          key={color}
                          type="button"
                          aria-label={`Use ${color}`}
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
                    <FormDescription>Colours the category chip and the glow behind the bottle.</FormDescription>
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
            {mode === "create" ? "Create product" : "Save changes"}
          </Button>
        </FormActions>
      </form>
    </Form>
  );
}
