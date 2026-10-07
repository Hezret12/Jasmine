/** Distributors API — MOCK implementation (future: GET /distributors). */
import { mockDistributors } from "@/features/distributors/mockData";
import type { Distributor } from "@/features/distributors/types";

export async function getDistributors(): Promise<Distributor[]> {
  return mockDistributors;
}
