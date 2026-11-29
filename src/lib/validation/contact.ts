import { z } from "zod";

// Shared by the browser form and the server route. The server is the one that counts.
export const contactFieldsSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Enter your name (at least 2 characters).")
    .max(100, "Name must be 100 characters or fewer."),
  email: z
    .string()
    .trim()
    .min(1, "Enter your email address.")
    .email("Enter a valid email address, like name@example.com.")
    .max(254, "Email must be 254 characters or fewer."),
  message: z
    .string()
    .trim()
    .min(10, "Write a message of at least 10 characters.")
    .max(5000, "Message must be 5000 characters or fewer."),
});

export const contactRequestSchema = contactFieldsSchema.extend({
  /** Honeypot: real visitors never see or fill this field. */
  website: z.string().optional(),
  /** Milliseconds between the form appearing and the submit click. */
  elapsedMs: z.number().int().nonnegative().optional(),
});

export type ContactFields = z.infer<typeof contactFieldsSchema>;
export type ContactFieldName = keyof ContactFields;
export type FieldErrors = Partial<Record<ContactFieldName, string>>;

export function toFieldErrors(error: z.ZodError): FieldErrors {
  const out: FieldErrors = {};
  for (const issue of error.issues) {
    const key = issue.path[0];
    if (key === "name" || key === "email" || key === "message") {
      if (!out[key]) out[key] = issue.message;
    }
  }
  return out;
}
