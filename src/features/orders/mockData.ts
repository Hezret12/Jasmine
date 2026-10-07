import { createRandom } from "@/lib/mock";
import { mockProducts } from "@/features/products/mockData";
import { mockUsers } from "@/features/users/mockData";
import type { Order, OrderItem, OrderStatus, PaymentStatus } from "@/features/orders/types";

const STATUS_WEIGHTS: OrderStatus[] = [
  "delivered", "delivered", "delivered", "delivered", "shipped", "shipped", "processing", "processing", "pending", "pending", "cancelled", "refunded",
];

const CHANNELS: Order["channel"][] = ["Distributor", "Distributor", "Distributor", "Retail chain", "Retail chain", "HoReCa"];

const ADDRESSES = [
  "Tejen bazary, 12-nji bölüm, Änew",
  "Türkmenbaşy köçesi 45, Balkanabat",
  "Görogly köçesi 78, Daşoguz",
  "Atamyrat Nyýazow köçesi 110, Türkmenabat",
  "Magtymguly köçesi 23, Mary",
  "Bitarap Türkmenistan şaýoly 204, Aşgabat",
];

function paymentFor(status: OrderStatus, roll: number): PaymentStatus {
  if (status === "refunded") return "refunded";
  if (status === "cancelled") return roll > 0.5 ? "failed" : "refunded";
  if (status === "pending") return roll > 0.4 ? "pending" : "paid";
  return "paid";
}

function generateOrders(count: number): Order[] {
  const random = createRandom(2026);
  const customers = mockUsers.filter((user) => user.role === "customer");
  const products = mockProducts.filter((product) => product.status === "active");

  return Array.from({ length: count }, (_, index) => {
    const customer = customers[index % customers.length];
    const status = index < 3 ? "pending" : random.pick(STATUS_WEIGHTS);
    const lineCount = random.int(1, 3);
    const items: OrderItem[] = Array.from({ length: lineCount }, () => {
      const product = random.pick(products);
      return { productId: product.id, name: product.name, sku: product.sku, quantity: random.int(4, 40), unitPrice: product.price };
    });
    const subtotal = items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
    const shipping = subtotal > 1500 ? 0 : 45;
    const tax = Math.round(subtotal * 0.15 * 100) / 100;
    // Newest first: spread orders back from Sep 28 over ~two months.
    const day = new Date(Date.UTC(2026, 8, 28, 20 - (index % 12), 5 + ((index * 13) % 50)));
    day.setUTCDate(day.getUTCDate() - Math.floor(index * 0.9));

    return {
      id: `ord_${10482 - index}`,
      number: `ORD-${10482 - index}`,
      customerId: customer.id,
      customerName: `${customer.firstName} ${customer.lastName}`,
      customerEmail: customer.email,
      status,
      paymentStatus: paymentFor(status, random.next()),
      channel: random.pick(CHANNELS),
      items,
      itemsCount: items.reduce((sum, item) => sum + item.quantity, 0),
      subtotal: Math.round(subtotal * 100) / 100,
      shipping,
      tax,
      total: Math.round((subtotal + shipping + tax) * 100) / 100,
      shippingAddress: random.pick(ADDRESSES),
      createdAt: day.toISOString(),
    };
  });
}

export const mockOrders: Order[] = generateOrders(64);
