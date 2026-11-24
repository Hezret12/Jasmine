import { z } from "zod";

import type { AdminDictionary } from "@/i18n/admin/dictionaries";
import { STAFF_ROLES, USER_ROLES, USER_STATUSES } from "@/features/users/types";

/** Letters, digits, `_` and `.`, 3–30 characters (the rule Better Auth's username plugin applies). */
export const USERNAME_PATTERN = /^[a-zA-Z0-9_.]{3,30}$/;

type Messages = AdminDictionary["users"]["validation"];

/**
 * Admin account form, used by the form and again by the Server Action, with messages
 * in the admin's language.
 *  - create: a staff account, with a username and a password
 *  - edit: any account; leave the password blank to keep it. Staff need a username.
 */
export function createUserFormSchema(mode: "create" | "edit", m: Messages) {
  return z
    .object({
      name: z.string().trim().min(2, m.name).max(100, m.nameLong),
      username: z.string().trim(),
      email: z.string().trim().toLowerCase().min(1, m.emailRequired).pipe(z.email(m.emailInvalid)),
      role: z.enum(USER_ROLES, { error: m.role }),
      status: z.enum(USER_STATUSES, { error: m.status }),
      password: z.string(),
      confirmPassword: z.string(),
    })
    .superRefine((data, ctx) => {
      const isStaff = (STAFF_ROLES as readonly string[]).includes(data.role);
      if (mode === "create" && !isStaff) ctx.addIssue({ code: "custom", message: m.staffOnly, path: ["role"] });
      if (isStaff && !USERNAME_PATTERN.test(data.username)) {
        ctx.addIssue({ code: "custom", message: m.username, path: ["username"] });
      } else if (!isStaff && data.username !== "" && !USERNAME_PATTERN.test(data.username)) {
        ctx.addIssue({ code: "custom", message: m.usernameOptional, path: ["username"] });
      }

      const settingPassword = mode === "create" || data.password.length > 0;
      if (!settingPassword) return;
      if (data.password.length < 10 || data.password.length > 128) {
        ctx.addIssue({ code: "custom", message: m.passwordLength, path: ["password"] });
      } else if (!/[A-Za-z]/.test(data.password) || !/\d/.test(data.password)) {
        ctx.addIssue({ code: "custom", message: m.passwordMix, path: ["password"] });
      }
      if (data.password !== data.confirmPassword) {
        ctx.addIssue({ code: "custom", message: m.passwordMismatch, path: ["confirmPassword"] });
      }
    });
}

export type UserFormValues = z.infer<ReturnType<typeof createUserFormSchema>>;
