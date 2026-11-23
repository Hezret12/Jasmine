/**
 * Auth API. There are no accounts until real sessions exist, so every sign-in is
 * refused — never put credentials here, this module ships to the browser.
 */
import type { LoginValues } from "@/features/auth/schemas";

export class AuthUnavailableError extends Error {}

export const authApi = {
  async login(values: LoginValues): Promise<void> {
    void values;
    throw new AuthUnavailableError("Sign-in is not available yet.");
  },
};
