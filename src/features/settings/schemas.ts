import { z } from "zod";

const email = z.string().trim().min(1, "Email is required").pipe(z.email("Enter a valid email address"));

export const generalSettingsSchema = z.object({
  workspaceName: z.string().trim().min(2, "Workspace name is required").max(60),
  workspaceSlug: z
    .string()
    .trim()
    .min(3, "Use at least 3 characters")
    .regex(/^[a-z0-9-]+$/, "Lowercase letters, numbers and dashes only"),
  supportEmail: email,
  timezone: z.string().min(1, "Select a time zone"),
  currency: z.string().min(1, "Select a currency"),
});
export type GeneralSettingsValues = z.infer<typeof generalSettingsSchema>;

export const profileSettingsSchema = z.object({
  firstName: z.string().trim().min(1, "First name is required"),
  lastName: z.string().trim().min(1, "Last name is required"),
  email,
  jobTitle: z.string().trim().max(80),
  bio: z.string().trim().max(280, "Keep it under 280 characters"),
});
export type ProfileSettingsValues = z.infer<typeof profileSettingsSchema>;

export const notificationSettingsSchema = z.object({
  newOrders: z.boolean(),
  lowStock: z.boolean(),
  weeklyReport: z.boolean(),
  newTeamMembers: z.boolean(),
  productUpdates: z.boolean(),
  securityAlerts: z.boolean(),
});
export type NotificationSettingsValues = z.infer<typeof notificationSettingsSchema>;

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Enter your current password"),
    newPassword: z
      .string()
      .min(8, "Use at least 8 characters")
      .regex(/[A-Z]/, "Include an uppercase letter")
      .regex(/\d/, "Include a number"),
    confirmPassword: z.string().min(1, "Confirm your new password"),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });
export type ChangePasswordValues = z.infer<typeof changePasswordSchema>;
