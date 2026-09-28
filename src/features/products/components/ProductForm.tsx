"use client";

import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { ImagePlusIcon } from "lucide-react";

import { formatCurrency } from "@/lib/format";
import { FormActions } from "@/components/shared/FormActions";
import { FormSection } from "@/components/shared/FormSection";
import { NumberInput } from "@/components/shared/NumberInput";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { PRODUCT_CATEGORY_OPTIONS, PRODUCT_STATUS_OPTIONS } from "@/features/products/constants";
import { productFormSchema, type ProductFormValues } from "@/features/products/schemas";

const EMPTY_VALUES: Partial<ProductFormValues> = {
  name: "",
  sku: "",
  description: "",
  status: "draft",
  stock: 0,
  lowStockThreshold: 10,
  trackInventory: true,
  featured: false,
};

interface ProductFormProps {
  mode: "create" | "edit";
  defaultValues?: Partial<ProductFormValues>;
  onSubmit: (values: ProductFormValues) => Promise<void>;
  onCancel: () => void;
}

function MarginHint({ control }: { control: ReturnType<typeof useForm<ProductFormValues>>["control"] }) {
  const [price, cost] = useWatch({ control, name: ["price", "cost"] });
  if (!price || cost === undefined || Number.isNaN(cost)) return null;
  const profit = price - cost;
  const margin = (profit / price) * 100;
  return (
    <div className="grid grid-cols-2 gap-3 rounded-lg border bg-muted/30 p-3 text-sm sm:col-span-2">
      <div>
        <p className="text-xs text-muted-foreground">Profit per unit</p>
        <p className="font-medium tabular-nums">{formatCurrency(profit)}</p>
      </div>
      <div>
        <p className="text-xs text-muted-foreground">Margin</p>
        <p className="font-medium tabular-nums">{margin.toFixed(1)}%</p>
      </div>
    </div>
  );
}

export function ProductForm({ mode, defaultValues, onSubmit, onCancel }: ProductFormProps) {
  const form = useForm<ProductFormValues>({
    resolver: zodResolver(productFormSchema),
    defaultValues: { ...EMPTY_VALUES, ...defaultValues },
    mode: "onTouched",
  });
  const { isSubmitting, isDirty } = form.formState;

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} noValidate className="grid gap-6">
        <div className="grid items-start gap-6 lg:grid-cols-3">
          {/* Main column */}
          <div className="grid gap-6 lg:col-span-2">
            <FormSection title="Basic information" description="What customers see on the product page.">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Product name</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. Aero Wireless Headphones" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel optional>Description</FormLabel>
                    <FormControl>
                      <Textarea rows={5} placeholder="Describe the product, materials and key features…" {...field} />
                    </FormControl>
                    <FormDescription>{field.value?.length ?? 0} / 1,000 characters</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </FormSection>

            <FormSection title="Media" description="Upload up to 8 images. The first image is used as the thumbnail.">
              <button
                type="button"
                onClick={() => toast.info("Uploads are disabled in the UI preview", { description: "Media upload will be connected to storage later." })}
                className="flex flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed bg-muted/20 px-6 py-10 text-center transition-colors hover:border-primary/40 hover:bg-primary/5 focus-visible:ring-[3px] focus-visible:ring-ring/40 focus-visible:outline-none"
              >
                <span className="grid size-10 place-items-center rounded-full bg-background shadow-xs">
                  <ImagePlusIcon className="size-5 text-muted-foreground" />
                </span>
                <span className="text-sm font-medium">
                  Drop images here or <span className="text-primary">browse</span>
                </span>
                <span className="text-xs text-muted-foreground">PNG, JPG or WEBP up to 5 MB</span>
              </button>
            </FormSection>

            <FormSection title="Pricing">
              <div className="grid gap-5 sm:grid-cols-3">
                <FormField
                  control={form.control}
                  name="price"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Price</FormLabel>
                      <FormControl>
                        <NumberInput prefix="$" step="0.01" min={0} placeholder="0.00" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="compareAtPrice"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel optional>Compare-at</FormLabel>
                      <FormControl>
                        <NumberInput prefix="$" step="0.01" min={0} placeholder="0.00" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="cost"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel optional>Cost</FormLabel>
                      <FormControl>
                        <NumberInput prefix="$" step="0.01" min={0} placeholder="0.00" {...field} />
                      </FormControl>
                      <FormDescription>Not visible to customers.</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <MarginHint control={form.control} />
            </FormSection>

            <FormSection title="Inventory">
              <div className="grid gap-5 sm:grid-cols-2">
                <FormField
                  control={form.control}
                  name="sku"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>SKU</FormLabel>
                      <FormControl>
                        <Input className="font-mono uppercase" placeholder="ELE-1001" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="stock"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Quantity in stock</FormLabel>
                      <FormControl>
                        <NumberInput step="1" min={0} suffix="units" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="lowStockThreshold"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Low stock alert</FormLabel>
                      <FormControl>
                        <NumberInput step="1" min={0} suffix="units" {...field} />
                      </FormControl>
                      <FormDescription>Get notified when stock falls to this level.</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <FormField
                control={form.control}
                name="trackInventory"
                render={({ field }) => (
                  <FormItem className="flex items-center justify-between gap-4 rounded-lg border p-4">
                    <div className="grid gap-1">
                      <FormLabel>Track inventory</FormLabel>
                      <FormDescription>Automatically decrease stock when orders are placed.</FormDescription>
                    </div>
                    <FormControl>
                      <Switch checked={field.value} onCheckedChange={field.onChange} />
                    </FormControl>
                  </FormItem>
                )}
              />
            </FormSection>
          </div>

          {/* Side column */}
          <div className="grid gap-6 lg:sticky lg:top-24">
            <FormSection title="Status">
              <FormField
                control={form.control}
                name="status"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="sr-only">Status</FormLabel>
                    <Select value={field.value ?? ""} onValueChange={field.onChange}>
                      <FormControl>
                        <SelectTrigger onBlur={field.onBlur}>
                          <SelectValue placeholder="Select a status" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {PRODUCT_STATUS_OPTIONS.map((option) => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormDescription>Draft products are hidden from your storefront.</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="featured"
                render={({ field }) => (
                  <FormItem className="flex items-center justify-between gap-4">
                    <div className="grid gap-1">
                      <FormLabel>Featured</FormLabel>
                      <FormDescription>Show on the homepage.</FormDescription>
                    </div>
                    <FormControl>
                      <Switch checked={field.value} onCheckedChange={field.onChange} />
                    </FormControl>
                  </FormItem>
                )}
              />
            </FormSection>

            <FormSection title="Organization">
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
                        {PRODUCT_CATEGORY_OPTIONS.map((option) => (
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
