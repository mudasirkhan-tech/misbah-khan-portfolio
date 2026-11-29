import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { memoryLimit } from "../src/lib/rate-limit";

describe("memoryLimit", () => {
  it("allows up to the maximum and then blocks", () => {
    const results = Array.from({ length: 7 }, () => memoryLimit("test-a", 5, 60_000).ok);
    expect(results).toEqual([true, true, true, true, true, false, false]);
  });

  it("tracks each key separately and reports a retry time", () => {
    for (let i = 0; i < 3; i++) memoryLimit("test-b", 3, 60_000);
    const blocked = memoryLimit("test-b", 3, 60_000);
    expect(blocked.ok).toBe(false);
    expect(blocked.retryAfterSeconds).toBeGreaterThan(0);
    expect(memoryLimit("test-c", 3, 60_000).ok).toBe(true);
  });
});
