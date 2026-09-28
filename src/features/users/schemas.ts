import { z } from "zod";

import { USER_ROLES, USER_STATUSES } from "@/features/users/types";

/**
 * One schema factory for both create and edit:
 *  - create: password is required
 *  - edit: password is optional — leave blank to keep the current one
 * The resulting values map 1:1 to the future `POST /users` / `PATCH /users/:id` body.
 */
export function createUserFormSchema(mode: "create" | "edit") {
  return z
    .object({
      firstName: z.string().trim().min(1, "First name is required").max(50, "Keep it under 50 characters"),
      lastName: z.string().trim().min(1, "Last name is required").max(50, "Keep it under 50 characters"),
      email: z.string().trim().min(1, "Email is required").pipe(z.email("Enter a valid email address")),
      phone: z
        .string()
        .trim()
        .regex(/^$|^[+\d\s().-]{7,20}$/, "Enter a valid phone number"),
      role: z.enum(USER_ROLES, { error: "Select a role" }),
      status: z.enum(USER_STATUSES, { error: "Select a status" }),
      password: z.string(),
      confirmPassword: z.string(),
      requirePasswordChange: z.boolean(),
    })
    .superRefine((data, ctx) => {
      const settingPassword = mode === "create" || data.password.length > 0;
      if (!settingPassword) return;

      if (data.password.length < 8) {
        ctx.addIssue({ code: "custom", message: "Use at least 8 characters", path: ["password"] });
      } else if (!/[A-Z]/.test(data.password) || !/\d/.test(data.password)) {
        ctx.addIssue({ code: "custom", message: "Include an uppercase letter and a number", path: ["password"] });
      }

      if (data.password !== data.confirmPassword) {
        ctx.addIssue({ code: "custom", message: "Passwords do not match", path: ["confirmPassword"] });
      }
    });
}

export type UserFormValues = z.infer<ReturnType<typeof createUserFormSchema>>;
