import { z } from "zod";

export const CONTACT_TOPICS = ["sales", "support", "partnership", "other"] as const;

export const contactSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name"),
  email: z.string().trim().min(1, "Email is required").pipe(z.email("Enter a valid email address")),
  company: z.string().trim().max(100),
  topic: z.enum(CONTACT_TOPICS, { error: "Select a topic" }),
  message: z.string().trim().min(10, "Tell us a bit more (at least 10 characters)").max(2000),
});

export type ContactValues = z.infer<typeof contactSchema>;
