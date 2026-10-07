import type { Localized } from "@/i18n/config";

export interface Distributor {
  id: string;
  name: string;
  region: Localized;
  city: Localized;
  address: Localized;
  phone: string;
}
