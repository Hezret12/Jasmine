/**
 * Products API — MOCK implementation. Same contract as the future REST client
 * (GET /products, GET /products/:id, POST /products, PATCH /products/:id, DELETE /products/:id).
 */
import { mockResponse, queryCollection, simulateLatency } from "@/lib/mock";
import type { ListParams, Paginated } from "@/lib/types";
import { getInventoryStatus } from "@/features/products/constants";
import { mockProducts } from "@/features/products/mockData";
import type { ProductFormValues } from "@/features/products/schemas";
import type { Product, ProductFilters } from "@/features/products/types";

// In-memory copy so changes are visible while navigating. Resets on reload.
let products: Product[] = [...mockProducts];

export class ProductNotFoundError extends Error {}

function toProduct(values: ProductFormValues, base?: Product): Product {
  const now = new Date().toISOString();
  return {
    id: base?.id ?? `prd_${Date.now()}`,
    name: values.name,
    sku: values.sku.toUpperCase(),
    description: values.description,
    category: values.category,
    status: values.status,
    image: base?.image ?? null,
    price: values.price,
    compareAtPrice: values.compareAtPrice ?? null,
    cost: values.cost ?? null,
    stock: values.stock,
    lowStockThreshold: values.lowStockThreshold,
    inventoryStatus: getInventoryStatus(values),
    trackInventory: values.trackInventory,
    featured: values.featured,
    unitsSold: base?.unitsSold ?? 0,
    createdAt: base?.createdAt ?? now,
    updatedAt: now,
  };
}

export const productsApi = {
  async list(params: ListParams<ProductFilters>): Promise<Paginated<Product>> {
    return mockResponse(queryCollection(products, params, { searchFields: ["name", "sku"] }));
  },

  async get(id: string): Promise<Product> {
    const product = products.find((item) => item.id === id);
    await simulateLatency();
    if (!product) throw new ProductNotFoundError(`Product ${id} was not found`);
    return structuredClone(product);
  },

  async create(values: ProductFormValues): Promise<Product> {
    const product = toProduct(values);
    products = [product, ...products];
    return mockResponse(product, 900);
  },

  async update(id: string, values: ProductFormValues): Promise<Product> {
    const existing = products.find((item) => item.id === id);
    if (!existing) throw new ProductNotFoundError(`Product ${id} was not found`);
    const updated = toProduct(values, existing);
    products = products.map((item) => (item.id === id ? updated : item));
    return mockResponse(updated, 900);
  },

  async remove(id: string): Promise<void> {
    await simulateLatency();
    products = products.filter((item) => item.id !== id);
  },
};
