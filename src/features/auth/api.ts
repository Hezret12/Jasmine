/**
 * Auth API — MOCK implementation.
 * Later: POST /auth/login, POST /auth/forgot-password via `apiClient`,
 * with the session stored in an httpOnly cookie set by the backend.
 */
import { simulateLatency } from "@/lib/mock";
import { DEMO_ACCOUNTS } from "@/features/auth/mockData";
import type { ForgotPasswordValues, LoginValues } from "@/features/auth/schemas";

export class AuthError extends Error {}

export const authApi = {
  /** Resolves with the account's role, so the caller can send admins and users to different places. */
  async login({ email, password }: LoginValues) {
    await simulateLatency(900);
    const account = DEMO_ACCOUNTS.find((demo) => demo.email === email.toLowerCase() && demo.password === password);
    if (!account) throw new AuthError("The email or password you entered is incorrect.");
    return { ok: true as const, role: account.role };
  },

  async requestPasswordReset(values: ForgotPasswordValues) {
    await simulateLatency(900);
    return { ok: true as const, email: values.email };
  },
};
