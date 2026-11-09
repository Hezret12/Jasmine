import { z } from "zod";

/** Validation messages of the sign-in forms (comes from `dictionary.auth.errors`). */
export interface AuthValidationMessages {
  emailRequired: string;
  emailInvalid: string;
  passwordRequired: string;
}

const ENGLISH: AuthValidationMessages = {
  emailRequired: "Email is required",
  emailInvalid: "Enter a valid email address",
  passwordRequired: "Password is required",
};

const emailField = (messages: AuthValidationMessages) =>
  z.string().trim().min(1, messages.emailRequired).pipe(z.email(messages.emailInvalid));

/** Login form schema with messages in the visitor's language. */
export const createLoginSchema = (messages: AuthValidationMessages = ENGLISH) =>
  z.object({
    email: emailField(messages),
    password: z.string().min(1, messages.passwordRequired),
    remember: z.boolean(),
  });

export const loginSchema = createLoginSchema();

export type LoginValues = z.infer<typeof loginSchema>;

/** Password-reset form schema with messages in the visitor's language. */
export const createForgotPasswordSchema = (messages: AuthValidationMessages = ENGLISH) =>
  z.object({
    email: emailField(messages),
  });

export const forgotPasswordSchema = createForgotPasswordSchema();

export type ForgotPasswordValues = z.infer<typeof forgotPasswordSchema>;
