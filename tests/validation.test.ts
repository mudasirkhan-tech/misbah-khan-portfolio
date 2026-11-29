import { describe, expect, it } from "vitest";
import { contactFieldsSchema, toFieldErrors } from "../src/lib/validation/contact";

const valid = { name: "Ali Khan", email: "ali@example.com", message: "Hello, I have a project idea." };

describe("contactFieldsSchema", () => {
  it("accepts valid input and trims whitespace", () => {
    const result = contactFieldsSchema.safeParse({ ...valid, name: "  Ali Khan  " });
    expect(result.success).toBe(true);
    if (result.success) expect(result.data.name).toBe("Ali Khan");
  });

  it("rejects an empty name and a one-character name", () => {
    expect(contactFieldsSchema.safeParse({ ...valid, name: "" }).success).toBe(false);
    expect(contactFieldsSchema.safeParse({ ...valid, name: "A" }).success).toBe(false);
  });

  it("rejects an invalid email", () => {
    const result = contactFieldsSchema.safeParse({ ...valid, email: "not-an-email" });
    expect(result.success).toBe(false);
    if (!result.success) expect(toFieldErrors(result.error).email).toBeTruthy();
  });

  it("enforces message length limits", () => {
    expect(contactFieldsSchema.safeParse({ ...valid, message: "short" }).success).toBe(false);
    expect(contactFieldsSchema.safeParse({ ...valid, message: "x".repeat(5001) }).success).toBe(false);
    expect(contactFieldsSchema.safeParse({ ...valid, message: "x".repeat(5000) }).success).toBe(true);
  });
});
