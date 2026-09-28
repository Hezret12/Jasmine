import { createRandom } from "@/lib/mock";
import { mockProducts } from "@/features/products/mockData";
import { mockUsers } from "@/features/users/mockData";
import type { Order, OrderItem, OrderStatus, PaymentStatus } from "@/features/orders/types";

const STATUS_WEIGHTS: OrderStatus[] = [
  "delivered", "delivered", "delivered", "delivered", "shipped", "shipped", "processing", "processing", "pending", "pending", "cancelled", "refunded",
];

const CHANNELS: Order["channel"][] = ["Online store", "Online store", "Online store", "Mobile app", "Mobile app", "Marketplace"];

const ADDRESSES = [
  "221 Mission St, San Francisco, CA 94105",
  "85 Broad St, New York, NY 10004",
  "1100 Congress Ave, Austin, TX 78701",
  "10 Queen Street Place, London EC4R 1BE",
  "Torstraße 140, 10119 Berlin",
  "88 Queens Quay W, Toronto, ON M5J 0B8",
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
      return { productId: product.id, name: product.name, sku: product.sku, quantity: random.int(1, 3), unitPrice: product.price };
    });
    const subtotal = items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
    const shipping = subtotal > 150 ? 0 : 9.9;
    const tax = Math.round(subtotal * 0.08 * 100) / 100;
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
