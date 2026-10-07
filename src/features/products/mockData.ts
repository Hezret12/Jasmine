import { createRandom } from "@/lib/mock";
import { mockFlavors } from "@/features/catalog/mockData";
import { getInventoryStatus } from "@/features/products/constants";
import type { Product, ProductStatus } from "@/features/products/types";

/** English descriptions for the admin (the public site uses the localized catalog copy). */
const DESCRIPTIONS: Record<string, string> = {
  "gara-lemon": "Classic iced black tea with a bright citrus accent. Deep, full-bodied taste with a refreshing lemon note.",
  "forest-berries": "A juicy mix of blueberry, blackberry and raspberry with a light tartness and natural sweetness.",
  "green-mint": "Light, invigorating green tea with the aroma of fresh mint. Ideal for a hot day.",
  "green-lemon": "Delicate green tea with citrus freshness and a bright lemon finish.",
  pomegranate: "Ruby-coloured tea with the rich taste of ripe pomegranate — pleasantly tart and sweet.",
  "gara-mint": "Refreshing black tea with cool mint and a long, minty aftertaste.",
  peach: "Sweet aroma of ripe peach with a velvety, mellow fruit character.",
};

/** Every flavour is sold as a single bottle and as a wholesale case. */
const FORMATS = [
  { suffix: "500 ml", code: "500", unitsPerPack: 1, stock: [900, 4800] },
  { suffix: "Case of 12 × 500 ml", code: "C12", unitsPerPack: 12, stock: [0, 420] },
] as const;

const STATUS_WEIGHTS: ProductStatus[] = ["active", "active", "active", "active", "active", "active", "draft", "archived"];
const LOW_STOCK_THRESHOLD = 60;

function generateProducts(): Product[] {
  const random = createRandom(7);
  const products: Product[] = [];

  mockFlavors.forEach((flavor, flavorIndex) => {
    const bottlePrice = random.int(8, 12) + (random.next() > 0.5 ? 0.5 : 0);

    FORMATS.forEach((format) => {
      const price = Math.round(bottlePrice * format.unitsPerPack * (format.unitsPerPack > 1 ? 0.9 : 1) * 100) / 100;
      const stock = random.next() < 0.15 ? random.int(0, LOW_STOCK_THRESHOLD) : random.int(format.stock[0], format.stock[1]);
      const number = products.length + 1;

      products.push({
        id: `prd_${String(number).padStart(3, "0")}`,
        name: `${flavor.name} · ${format.suffix}`,
        sku: `JSM-${flavor.slug.replace(/-/g, "").slice(0, 4).toUpperCase()}-${format.code}`,
        description: DESCRIPTIONS[flavor.slug] ?? "",
        category: flavor.category,
        // The newest flavour is always live; the rest get a realistic mix.
        status: flavor.slug === "peach" ? "active" : random.pick(STATUS_WEIGHTS),
        image: flavor.image,
        price,
        compareAtPrice: random.next() > 0.75 ? Math.round(price * 1.15) : null,
        cost: Math.round(price * 0.48 * 100) / 100,
        stock,
        lowStockThreshold: LOW_STOCK_THRESHOLD,
        inventoryStatus: getInventoryStatus({ stock, lowStockThreshold: LOW_STOCK_THRESHOLD }),
        trackInventory: true,
        featured: flavorIndex < 3 && format.unitsPerPack === 1,
        unitsSold: Math.round(random.int(1200, 18_000) / (format.unitsPerPack > 1 ? 6 : 1)),
        createdAt: `2026-0${random.int(1, 8)}-${String(random.int(1, 28)).padStart(2, "0")}T10:00:00Z`,
        updatedAt: `2026-09-${String(random.int(1, 28)).padStart(2, "0")}T${String(random.int(8, 19)).padStart(2, "0")}:30:00Z`,
      });
    });
  });

  return products;
}

export const mockProducts: Product[] = generateProducts();

/** Monthly units sold for the product details chart (shape shared by all products, scaled per product). */
export const mockProductSalesTrend = [
  { month: "Apr", units: 0.55 },
  { month: "May", units: 0.62 },
  { month: "Jun", units: 0.58 },
  { month: "Jul", units: 0.74 },
  { month: "Aug", units: 0.86 },
  { month: "Sep", units: 1 },
];
