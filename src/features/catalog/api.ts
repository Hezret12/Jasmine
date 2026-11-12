/**
 * Catalog API — MOCK implementation with the contract of the future REST client.
 *
 *  - Public site (server components): `getFlavors`, `getFeaturedFlavors`
 *      → GET /flavors?status=published
 *  - Admin (client components): `catalogApi.list/get/create/update/remove`
 *      → GET /flavors, GET /flavors/:slug, POST /flavors, PATCH /flavors/:slug, DELETE /flavors/:slug
 */
import { mockResponse, paginate, simulateLatency } from "@/lib/mock";
import type { ListParams, Paginated } from "@/lib/types";
import { mockFlavors } from "@/features/catalog/mockData";
import { toFlavorSize, toNumber, type FlavorFormValues } from "@/features/catalog/schemas";
import type { Flavor, FlavorFilters } from "@/features/catalog/types";

/* ----------------------------------------------------------------------------
   Public site
   ---------------------------------------------------------------------------- */

export async function getFlavors(): Promise<Flavor[]> {
  return mockFlavors.filter((flavor) => flavor.status === "published");
}

export async function getFeaturedFlavors(limit = 3): Promise<Flavor[]> {
  return (await getFlavors()).slice(0, limit);
}

/* ----------------------------------------------------------------------------
   Admin
   ---------------------------------------------------------------------------- */

// In-memory copy so changes are visible while navigating the admin. Resets on reload.
let flavors: Flavor[] = [...mockFlavors];

export class FlavorNotFoundError extends Error {}
export class FlavorSlugTakenError extends Error {}

function toFlavor(values: FlavorFormValues): Flavor {
  return {
    slug: values.slug,
    status: values.status,
    name: values.name,
    category: values.category,
    image: values.image,
    accent: values.accent.toUpperCase(),
    subtitle: { ru: values.subtitleRu, tk: values.subtitleTk, en: values.subtitleEn },
    description: { ru: values.descriptionRu, tk: values.descriptionTk, en: values.descriptionEn },
    ingredients: { ru: values.ingredientsRu, tk: values.ingredientsTk, en: values.ingredientsEn },
    // Smallest bottle first, so the dialog and the card range read in order.
    sizes: values.sizes.map(toFlavorSize).sort((a, b) => a.volumeMl - b.volumeMl),
    nutrition: {
      energyKcal: toNumber(values.energyKcal),
      carbsG: toNumber(values.carbsG),
      caffeineMgL: values.caffeineMgL.trim() === "" ? null : toNumber(values.caffeineMgL),
    },
  };
}

function assertSlugAvailable(slug: string, currentSlug?: string) {
  if (slug !== currentSlug && flavors.some((flavor) => flavor.slug === slug)) {
    throw new FlavorSlugTakenError(`A product with the ID "${slug}" already exists`);
  }
}

const SORTERS: Record<string, (flavor: Flavor) => string> = {
  name: (flavor) => flavor.name.toLowerCase(),
  category: (flavor) => flavor.category,
  status: (flavor) => flavor.status,
};

export const catalogApi = {
  async list(params: ListParams<FlavorFilters>): Promise<Paginated<Flavor>> {
    const search = params.search?.trim().toLowerCase();
    const { status = "all", category = "all" } = params.filters ?? {};

    let result = flavors.filter(
      (flavor) => (status === "all" || flavor.status === status) && (category === "all" || flavor.category === category),
    );
    if (search) {
      result = result.filter((flavor) =>
        [flavor.name, flavor.subtitle.ru, flavor.subtitle.tk, flavor.subtitle.en].some((value) => value.toLowerCase().includes(search)),
      );
    }

    // Without an explicit sort the list keeps the order used on the public catalog page.
    const sortBy = params.sort ? SORTERS[params.sort.id] : undefined;
    if (sortBy) {
      const factor = params.sort?.direction === "asc" ? 1 : -1;
      result = [...result].sort((a, b) => sortBy(a).localeCompare(sortBy(b)) * factor);
    }

    return mockResponse(paginate(result, params.page, params.pageSize));
  },

  async get(slug: string): Promise<Flavor> {
    const flavor = flavors.find((item) => item.slug === slug);
    await simulateLatency();
    if (!flavor) throw new FlavorNotFoundError(`Product ${slug} was not found`);
    return structuredClone(flavor);
  },

  async create(values: FlavorFormValues): Promise<Flavor> {
    assertSlugAvailable(values.slug);
    const flavor = toFlavor(values);
    flavors = [...flavors, flavor];
    return mockResponse(flavor, 900);
  },

  async update(slug: string, values: FlavorFormValues): Promise<Flavor> {
    if (!flavors.some((item) => item.slug === slug)) throw new FlavorNotFoundError(`Product ${slug} was not found`);
    assertSlugAvailable(values.slug, slug);
    const updated = toFlavor(values);
    flavors = flavors.map((item) => (item.slug === slug ? updated : item));
    return mockResponse(updated, 900);
  },

  async remove(slug: string): Promise<void> {
    await simulateLatency();
    flavors = flavors.filter((item) => item.slug !== slug);
  },
};
