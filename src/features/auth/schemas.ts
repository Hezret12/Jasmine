import { z } from "zod";

import type { Dictionary } from "@/i18n";

type Messages = Dictionary["auth"]["errors"];

/** Sign-in: an email (customers and staff) or a username (staff). */
export const createLoginSchema = (messages: Messages) =>
  z.object({
    identifier: z.string().trim().min(1, messages.identifierRequired),
    password: z.string().min(1, messages.passwordRequired),
    remember: z.boolean(),
  });

export type LoginValues = z.infer<ReturnType<typeof createLoginSchema>>;

/** Visitor sign-up. Limits match the server (Better Auth: 8–128 characters). */
export const createRegisterSchema = (messages: Messages) =>
  z
    .object({
      name: z.string().trim().min(2, messages.nameRequired).max(100, messages.nameRequired),
      email: z.string().trim().min(1, messages.emailRequired).pipe(z.email(messages.emailInvalid)),
      password: z.string().min(8, messages.passwordShort).max(128),
      confirmPassword: z.string().min(1, messages.passwordRequired),
    })
    .refine((values) => values.password === values.confirmPassword, {
      message: messages.passwordMismatch,
      path: ["confirmPassword"],
    });

export type RegisterValues = z.infer<ReturnType<typeof createRegisterSchema>>;
