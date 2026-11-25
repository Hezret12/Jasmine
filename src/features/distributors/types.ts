import type { Localized } from "@/i18n/config";
import type { PublishStatus } from "@/lib/publish-status";

export interface Distributor {
  id: string;
  name: string;
  region: Localized;
  city: Localized;
  address: Localized;
  phone: string;
}

/** A distributor as the admin sees it: with its status and place in the list. */
export interface AdminDistributor extends Distributor {
  status: PublishStatus;
  sortOrder: number;
}
