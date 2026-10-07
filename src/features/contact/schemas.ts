import { z } from "zod";

import type { Dictionary } from "@/i18n";

/** Builds the contact schema with validation messages in the visitor's language. */
export function createContactSchema(errors: Dictionary["contacts"]["form"]["errors"]) {
  return z.object({
    name: z.string().trim().min(2, errors.name).max(100),
    phone: z.string().trim().max(30),
    email: z.string().trim().pipe(z.email(errors.email)),
    message: z.string().trim().min(10, errors.message).max(2000),
  });
}

export type ContactValues = z.infer<ReturnType<typeof createContactSchema>>;
