import { createRandom } from "@/lib/mock";
import { getInventoryStatus } from "@/features/products/constants";
import type { Product, ProductCategory, ProductStatus } from "@/features/products/types";

const CATALOG: Record<ProductCategory, { names: string[]; price: [number, number]; description: string }> = {
  electronics: {
    names: ["Aero Wireless Headphones", "Pulse Smart Speaker", "Nova USB-C Hub", "Orbit Charging Dock", "Lumen Desk Lamp Pro", "Echo Earbuds Mini", "Vector Mechanical Keyboard", "Halo Webcam 4K", "Drift Portable SSD 1TB", "Beam Projector Mini"],
    price: [39, 349],
    description: "Premium build quality with a clean, minimal design. Includes a 2-year warranty and free firmware updates.",
  },
  apparel: {
    names: ["Linen Lounge Set", "Merino Crew Sweater", "Everyday Oxford Shirt", "Relaxed Chino Pant", "Organic Cotton Tee", "Quilted Field Jacket", "Wool Blend Overcoat", "Heavyweight Hoodie", "Pleated Midi Skirt", "Ribbed Knit Cardigan"],
    price: [24, 289],
    description: "Responsibly sourced materials and a relaxed fit designed for everyday wear. Machine washable.",
  },
  home: {
    names: ["Stoneware Dinner Set", "Oak Serving Board", "Linen Duvet Cover", "Ceramic Pour-Over Set", "Woven Throw Blanket", "Glass Carafe", "Terracotta Planter", "Cast Iron Skillet", "Scented Soy Candle", "Bamboo Bath Towels"],
    price: [18, 219],
    description: "Thoughtfully crafted pieces for the modern home, made in small batches by independent studios.",
  },
  beauty: {
    names: ["Hydrating Face Serum", "Daily Mineral SPF 50", "Botanical Cleansing Oil", "Repair Night Cream", "Vitamin C Brightening Drops", "Clay Detox Mask", "Rosewater Toner", "Lip Treatment Balm"],
    price: [14, 96],
    description: "Clean, dermatologist-tested formula. Vegan, cruelty-free and suitable for sensitive skin.",
  },
  sports: {
    names: ["Trail Running Shoes", "Performance Yoga Mat", "Insulated Water Bottle", "Adjustable Dumbbell Set", "Resistance Band Kit", "Cycling Rain Jacket", "Hiking Daypack 24L", "Foam Recovery Roller"],
    price: [19, 399],
    description: "Built for performance and durability. Tested by athletes in real-world conditions.",
  },
  accessories: {
    names: ["Leather Card Wallet", "Minimal Steel Watch", "Canvas Weekender Bag", "Polarized Sunglasses", "Silk Square Scarf", "Everyday Tote", "Leather Belt Classic", "Travel Tech Pouch"],
    price: [22, 259],
    description: "Timeless accessories made from premium materials, designed to last for years.",
  },
};

const STATUS_WEIGHTS: ProductStatus[] = ["active", "active", "active", "active", "active", "draft", "archived"];

function generateProducts(): Product[] {
  const random = createRandom(7);
  const products: Product[] = [];

  (Object.keys(CATALOG) as ProductCategory[]).forEach((category, categoryIndex) => {
    const { names, price: [min, max], description } = CATALOG[category];
    names.forEach((name, index) => {
      const price = random.int(min, max) + (random.next() > 0.5 ? 0.99 : 0);
      const stockRoll = random.next();
      const stock = stockRoll < 0.1 ? 0 : stockRoll < 0.25 ? random.int(1, 9) : random.int(12, 480);
      const lowStockThreshold = 10;
      const createdMonth = random.int(1, 8);
      const number = products.length + 1;

      products.push({
        id: `prd_${String(number).padStart(3, "0")}`,
        name,
        sku: `${category.slice(0, 3).toUpperCase()}-${String(1000 + categoryIndex * 100 + index)}`,
        description,
        category,
        status: random.pick(STATUS_WEIGHTS),
        price,
        compareAtPrice: random.next() > 0.7 ? Math.round(price * 1.25) : null,
        cost: Math.round(price * 0.45 * 100) / 100,
        stock,
        lowStockThreshold,
        inventoryStatus: getInventoryStatus({ stock, lowStockThreshold }),
        trackInventory: true,
        featured: random.next() > 0.8,
        unitsSold: random.int(12, 2400),
        createdAt: `2026-0${createdMonth}-${String(random.int(1, 28)).padStart(2, "0")}T10:00:00Z`,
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
