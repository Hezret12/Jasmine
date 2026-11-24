/**
 * Sends an application from the public site to `POST /api/applications`
 * (multipart, so the CV travels as a file). Throws when the server refuses it.
 */
import type { Locale } from "@/i18n/config";
import type { ApplicationValues } from "@/features/careers/schemas";

export interface ApplicationInput extends ApplicationValues {
  /** `null` for a general application (no specific vacancy). */
  vacancySlug: string | null;
  locale: Locale;
}

export async function submitApplication(input: ApplicationInput): Promise<{ id: string }> {
  const body = new FormData();
  body.append("name", input.name);
  body.append("phone", input.phone);
  body.append("email", input.email);
  body.append("message", input.message);
  body.append("consent", String(input.consent));
  body.append("locale", input.locale);
  if (input.vacancySlug) body.append("vacancy", input.vacancySlug);
  if (input.cv) body.append("cv", input.cv);

  const response = await fetch("/api/applications", { method: "POST", body });
  if (!response.ok) throw new Error(`Application failed (${response.status})`);
  return response.json();
}
