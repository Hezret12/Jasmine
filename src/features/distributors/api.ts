/** Distributors API for the admin's client components: thin wrappers over the Server Actions. */
import { unwrap } from "@/lib/action-result";
import type { ListParams } from "@/lib/types";
import {
  createDistributor,
  getDistributor,
  listDistributors,
  nextDistributorOrder,
  removeDistributor,
  updateDistributor,
} from "@/features/distributors/actions";
import type { DistributorFormValues } from "@/features/distributors/schemas";

export const distributorsApi = {
  list: (params: ListParams<Record<string, never>>) => unwrap(listDistributors(params)),
  get: (id: string) => unwrap(getDistributor(id)),
  nextOrder: () => unwrap(nextDistributorOrder()),
  create: (values: DistributorFormValues) => unwrap(createDistributor(values)),
  update: (id: string, values: DistributorFormValues) => unwrap(updateDistributor(id, values)),
  remove: (id: string) => unwrap(removeDistributor(id)),
};
