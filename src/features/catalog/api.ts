/**
 * Catalog API — MOCK implementation. Pages only call these functions, so
 * swapping the bodies for `fetch` calls (GET /flavors, GET /flavors/:slug)
 * connects the public site to a real backend without touching any page.
 */
import { mockFlavors } from "@/features/catalog/mockData";
import type { Flavor } from "@/features/catalog/types";

export async function getFlavors(): Promise<Flavor[]> {
  return mockFlavors;
}

export async function getFeaturedFlavors(limit = 3): Promise<Flavor[]> {
  return mockFlavors.slice(0, limit);
}
