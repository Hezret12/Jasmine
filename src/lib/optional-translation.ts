import { z } from "zod";

/**
 * A Russian or English translation in an admin form: it may be left empty (the site
 * then shows the Turkmen text), but when filled in it must pass the same rules as the
 * Turkmen field, with the same messages.
 */
export function optionalTranslation(schema: z.ZodType<string>) {
  return z
    .string()
    .trim()
    .superRefine((value, ctx) => {
      if (value === "") return;
      const result = schema.safeParse(value);
      if (!result.success) for (const issue of result.error.issues) ctx.addIssue({ code: "custom", message: issue.message });
    });
}
