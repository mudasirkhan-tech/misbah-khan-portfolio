import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { normalizePrivateKey } from "../src/lib/firebase-admin";

describe("normalizePrivateKey", () => {
  it("turns literal \\n into real new lines and removes wrapping quotes", () => {
    const raw = '"-----BEGIN PRIVATE KEY-----\\nABC\\n-----END PRIVATE KEY-----\\n"';
    expect(normalizePrivateKey(raw)).toBe("-----BEGIN PRIVATE KEY-----\nABC\n-----END PRIVATE KEY-----\n");
  });

  it("keeps a key that already has real new lines intact (only outer spaces are trimmed)", () => {
    const key = "-----BEGIN PRIVATE KEY-----\nABC\n-----END PRIVATE KEY-----\n";
    expect(normalizePrivateKey(key)).toBe(key.trim());
  });
});

describe("normalizePrivateKey (hosting dashboards)", () => {
  it("handles single-quoted values and Windows-style paste", () => {
    const raw = "'-----BEGIN PRIVATE KEY-----\\nABC\\n-----END PRIVATE KEY-----\\n'";
    expect(normalizePrivateKey(raw)).toBe("-----BEGIN PRIVATE KEY-----\nABC\n-----END PRIVATE KEY-----\n");
  });
});
