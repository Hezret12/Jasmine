/**
 * Orders API — MOCK implementation. Mirrors GET /orders, GET /orders/:id, PATCH /orders/:id/status.
 */
import { mockResponse, queryCollection, simulateLatency } from "@/lib/mock";
import type { ListParams, Paginated } from "@/lib/types";
import { mockOrders } from "@/features/orders/mockData";
import type { Order, OrderFilters, OrderStatus } from "@/features/orders/types";

let orders: Order[] = [...mockOrders];

export const ordersApi = {
  async list(params: ListParams<OrderFilters>): Promise<Paginated<Order>> {
    return mockResponse(queryCollection(orders, params, { searchFields: ["number", "customerName", "customerEmail"] }));
  },

  async recent(limit = 6): Promise<Order[]> {
    return mockResponse(orders.slice(0, limit));
  },

  async updateStatus(id: string, status: OrderStatus): Promise<Order> {
    await simulateLatency();
    orders = orders.map((order) => (order.id === id ? { ...order, status } : order));
    return structuredClone(orders.find((order) => order.id === id)!);
  },
};
