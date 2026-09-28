/**
 * Auth API — MOCK implementation.
 * Later: POST /auth/login, POST /auth/forgot-password via `apiClient`,
 * with the session stored in an httpOnly cookie set by the backend.
 */
import { simulateLatency } from "@/lib/mock";
import { DEMO_CREDENTIALS } from "@/features/auth/mockData";
import type { ForgotPasswordValues, LoginValues } from "@/features/auth/schemas";

export class AuthError extends Error {}

export const authApi = {
  async login({ email, password }: LoginValues) {
    await simulateLatency(900);
    const valid = email.toLowerCase() === DEMO_CREDENTIALS.email && password === DEMO_CREDENTIALS.password;
    if (!valid) throw new AuthError("The email or password you entered is incorrect.");
    return { ok: true as const };
  },

  async requestPasswordReset(values: ForgotPasswordValues) {
    await simulateLatency(900);
    return { ok: true as const, email: values.email };
  },
};
