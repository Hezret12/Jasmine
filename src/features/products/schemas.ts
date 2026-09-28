import { z } from "zod";

import { PRODUCT_CATEGORIES, PRODUCT_STATUSES } from "@/features/products/types";

export const productFormSchema = z
  .object({
    name: z.string().trim().min(2, "Product name is required").max(120, "Keep it under 120 characters"),
    sku: z
      .string()
      .trim()
      .min(1, "SKU is required")
      .regex(/^[A-Z0-9-]+$/i, "Use letters, numbers and dashes only"),
    description: z.string().trim().max(1000, "Keep it under 1,000 characters"),
    category: z.enum(PRODUCT_CATEGORIES, { error: "Select a category" }),
    status: z.enum(PRODUCT_STATUSES, { error: "Select a status" }),
    price: z.number({ error: "Enter a price" }).min(0.01, "Price must be greater than 0"),
    compareAtPrice: z.number().min(0, "Must be positive").optional(),
    cost: z.number().min(0, "Must be positive").optional(),
    stock: z.number({ error: "Enter a quantity" }).int("Use whole units").min(0, "Can't be negative"),
    lowStockThreshold: z.number({ error: "Enter a threshold" }).int("Use whole units").min(0, "Can't be negative"),
    trackInventory: z.boolean(),
    featured: z.boolean(),
  })
  .refine((data) => data.compareAtPrice === undefined || data.compareAtPrice > data.price, {
    message: "Compare-at price should be higher than the price",
    path: ["compareAtPrice"],
  });

export type ProductFormValues = z.infer<typeof productFormSchema>;
