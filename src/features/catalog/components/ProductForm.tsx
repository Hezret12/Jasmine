"use client";

import Image from "next/image";
import { useForm, useWatch, type Control } from "react-hook-form";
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
import { FLAVOR_ACCENT_PRESETS, FLAVOR_CATEGORY_OPTIONS, FLAVOR_IMAGE_OPTIONS } from "@/features/catalog/constants";
import { flavorFormSchema, type FlavorFormValues } from "@/features/catalog/schemas";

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
      ...defaultValues,
    },
    mode: "onTouched",
  });
  const { isSubmitting, isDirty } = form.formState;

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
