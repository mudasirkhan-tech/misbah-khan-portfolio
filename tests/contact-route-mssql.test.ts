import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";

// Route behavior when CONTACT_STORE=mssql. The SQL Server module and Firebase are both faked.
vi.mock("server-only", () => ({}));

const { save, limit } = vi.hoisted(() => ({
  save: vi.fn(async (_record: Record<string, unknown>) => {}),
  limit: vi.fn(async (_key: string) => ({ ok: true, retryAfterSeconds: 0 })),
}));
vi.mock("@/lib/mssql", () => ({ saveContactMessage: save, mssqlSharedLimit: limit }));
vi.mock("@/lib/firebase-admin", () => ({
  FirebaseConfigError: class FirebaseConfigError extends Error {},
  getDb: () => {
    throw new Error("Firebase must not be used when CONTACT_STORE=mssql");
  },
}));

import { StoreConfigError } from "@/lib/contact-store";
import { POST } from "../src/app/api/contact/route";

process.env.CONTACT_STORE = "mssql";

let ipCounter = 0;
function post(body: unknown) {
  return POST(
    new Request("http://localhost/api/contact", {
      method: "POST",
      headers: { "content-type": "application/json", "x-forwarded-for": `10.9.0.${++ipCounter}` },
      body: JSON.stringify(body),
    }),
  );
}
const valid = { name: "Ali Khan", email: "ali@example.com", message: "Hello, I have a project idea.", elapsedMs: 5000 };

beforeEach(() => {
  save.mockClear();
  limit.mockClear();
  limit.mockResolvedValue({ ok: true, retryAfterSeconds: 0 });
  save.mockResolvedValue(undefined);
});

afterAll(() => {
  delete process.env.CONTACT_STORE;
});

describe("POST /api/contact with CONTACT_STORE=mssql", () => {
  it("saves a valid message to SQL Server", async () => {
    const res = await post(valid);
    expect(res.status).toBe(201);
    expect(save).toHaveBeenCalledTimes(1);
    expect(save.mock.calls[0][0]).toMatchObject({ name: "Ali Khan", email: "ali@example.com" });
  });

  it("answers 429 and stores nothing when the shared limit is hit", async () => {
    limit.mockResolvedValue({ ok: false, retryAfterSeconds: 120 });
    const res = await post(valid);
    expect(res.status).toBe(429);
    expect(res.headers.get("Retry-After")).toBe("120");
    expect(save).not.toHaveBeenCalled();
  });

  it("answers 503 when SQL Server is selected but not configured", async () => {
    save.mockRejectedValue(new StoreConfigError("not configured"));
    expect((await post(valid)).status).toBe(503);
  });

  it("never leaks driver errors to the visitor", async () => {
    save.mockRejectedValue(new Error("Login failed for user 'sa' at 10.0.0.5"));
    const res = await post(valid);
    expect(res.status).toBe(500);
    expect(JSON.stringify(await res.json())).not.toContain("Login failed");
  });
});
