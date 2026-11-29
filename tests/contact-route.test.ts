import { beforeEach, describe, expect, it, vi } from "vitest";

// The route is tested with a fake database, so no Firebase credentials or network are needed.
vi.mock("server-only", () => ({}));

// vi.hoisted makes these available to the (hoisted) vi.mock factories below.
const { add, collection } = vi.hoisted(() => {
  const add = vi.fn(async () => ({ id: "doc1" }));
  const collection = vi.fn(() => ({ add }));
  return { add, collection };
});
vi.mock("@/lib/firebase-admin", () => ({
  FirebaseConfigError: class FirebaseConfigError extends Error {},
  getDb: () => ({ collection }),
}));
vi.mock("@/lib/rate-limit", async (importOriginal) => {
  const real = await importOriginal<typeof import("@/lib/rate-limit")>();
  return { ...real, sharedLimit: vi.fn(async () => ({ ok: true, retryAfterSeconds: 0 })) };
});

import { POST, GET } from "../src/app/api/contact/route";

let ipCounter = 0;
function post(body: unknown, ip = `10.0.0.${++ipCounter}`) {
  return POST(
    new Request("http://localhost/api/contact", {
      method: "POST",
      headers: { "content-type": "application/json", "x-forwarded-for": ip },
      body: JSON.stringify(body),
    }),
  );
}
const valid = { name: "Ali Khan", email: "ali@example.com", message: "Hello, I have a project idea.", elapsedMs: 5000 };

beforeEach(() => {
  add.mockClear();
  collection.mockClear();
});

describe("POST /api/contact", () => {
  it("saves a valid message to the contact_messages collection", async () => {
    const res = await post(valid);
    expect(res.status).toBe(201);
    expect(collection).toHaveBeenCalledWith("contact_messages");
    expect(add).toHaveBeenCalledTimes(1);
    const saved = (add.mock.calls[0] as unknown as [Record<string, unknown>])[0];
    expect(saved).toMatchObject({ name: "Ali Khan", email: "ali@example.com", status: "new" });
    expect(saved.createdAt).toBeDefined();
  });

  it("quietly accepts but never stores a message when the honeypot is filled", async () => {
    const res = await post({ ...valid, website: "http://spam.example" });
    expect(res.status).toBe(200);
    expect(add).not.toHaveBeenCalled();
  });

  it("rejects submissions faster than 2 seconds, and ones with no timer", async () => {
    expect((await post({ ...valid, elapsedMs: 1500 })).status).toBe(400);
    const { elapsedMs: _omit, ...noTimer } = valid;
    void _omit;
    expect((await post(noTimer)).status).toBe(400);
    expect(add).not.toHaveBeenCalled();
  });

  it("returns field errors for invalid input", async () => {
    const res = await post({ ...valid, name: "A", email: "nope", message: "short" });
    expect(res.status).toBe(422);
    const data = await res.json();
    expect(Object.keys(data.fieldErrors).sort()).toEqual(["email", "message", "name"]);
    expect(add).not.toHaveBeenCalled();
  });

  it("blocks the 6th accepted message from one IP within 10 minutes", async () => {
    const ip = "203.0.113.50";
    const statuses: number[] = [];
    for (let i = 0; i < 6; i++) statuses.push((await post(valid, ip)).status);
    expect(statuses).toEqual([201, 201, 201, 201, 201, 429]);
  });

  it("never leaks database errors or stack traces", async () => {
    add.mockRejectedValueOnce(new Error("PERMISSION_DENIED: secret internal detail"));
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    const res = await post(valid);
    const text = await res.text();
    spy.mockRestore();
    expect(res.status).toBe(500);
    expect(text).not.toMatch(/PERMISSION_DENIED|secret|stack/i);
  });

  it("has no public read endpoint", async () => {
    expect(GET().status).toBe(405);
  });
});
