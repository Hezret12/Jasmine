import { z } from "zod";

import { optionalTranslation } from "@/lib/optional-translation";

import type { AdminDictionary } from "@/i18n/admin/dictionaries";

/** Company contacts form. Phones allow digits, spaces, `+`, `-` and brackets: `+993 (65) 00-00-00`. */
export function createContactsSchema(m: AdminDictionary["settings"]["contactsValidation"]) {
  const phone = z
    .string()
    .trim()
    .regex(/^\+?[\d\s()-]{6,30}$/, m.phone);
  const address = z.string().trim().min(5, m.address).max(200, m.addressLong);
  return z.object({
    email: z.string().trim().pipe(z.email(m.email)),
    phone,
    factoryPhone: phone,
    addressTk: address,
    addressRu: optionalTranslation(address),
    addressEn: optionalTranslation(address),
  });
}

export type ContactsFormValues = z.infer<ReturnType<typeof createContactsSchema>>;
