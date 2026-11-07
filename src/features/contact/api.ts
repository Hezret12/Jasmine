/**
 * Contact API — MOCK implementation. Replace the body with a POST to the
 * future `/contact-messages` endpoint; the form only depends on this function.
 */
import { simulateLatency } from "@/lib/mock";
import type { ContactValues } from "@/features/contact/schemas";

export async function sendContactMessage(values: ContactValues): Promise<void> {
  void values;
  await simulateLatency(900);
}

/** Newsletter sign-up — MOCK. Replace with a POST to the future `/newsletter` endpoint. */
export async function subscribeToNewsletter(email: string): Promise<void> {
  void email;
  await simulateLatency(700);
}
