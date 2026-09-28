export const ORDER_STATUSES = ["pending", "processing", "shipped", "delivered", "cancelled", "refunded"] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const PAYMENT_STATUSES = ["paid", "pending", "refunded", "failed"] as const;
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

export interface OrderItem {
  productId: string;
  name: string;
  sku: string;
  quantity: number;
  unitPrice: number;
}

export interface Order {
  id: string;
  number: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  channel: "Online store" | "Mobile app" | "Marketplace";
  items: OrderItem[];
  itemsCount: number;
  subtotal: number;
  shipping: number;
  tax: number;
  total: number;
  shippingAddress: string;
  createdAt: string;
}

export type OrderFilters = {
  status: OrderStatus | "all";
  paymentStatus: PaymentStatus | "all";
  customerId?: string;
};
