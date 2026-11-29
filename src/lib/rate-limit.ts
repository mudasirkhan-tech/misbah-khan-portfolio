import "server-only";
import type { Firestore } from "firebase-admin/firestore";
import { Timestamp } from "firebase-admin/firestore";

export interface LimitResult {
  ok: boolean;
  retryAfterSeconds: number;
}

/* ------------------------------------------------------------------ *
 * Layer 1: in-memory limiter (fast, free, per server instance).
 * Used to cheaply slow down floods of requests, including invalid ones.
 * ------------------------------------------------------------------ */
const hits = new Map<string, number[]>();

export function memoryLimit(key: string, max: number, windowMs: number): LimitResult {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);

  if (recent.length >= max) {
    hits.set(key, recent);
    return { ok: false, retryAfterSeconds: Math.ceil((windowMs - (now - recent[0])) / 1000) };
  }

  recent.push(now);
  hits.set(key, recent);

  if (hits.size > 5000) {
    for (const [k, v] of hits) {
      if (v.every((t) => now - t >= windowMs)) hits.delete(k);
    }
  }
  return { ok: true, retryAfterSeconds: 0 };
}

/* ------------------------------------------------------------------ *
 * Layer 2: shared limiter stored in Firestore (works across serverless
 * instances). Only validated submissions reach this layer, so it uses
 * one read and one write per accepted message.
 * Documents live in the "rateLimits" collection, keyed by hashed IP.
 * ------------------------------------------------------------------ */
export const RATE_LIMIT_COLLECTION = "rateLimits";
export const SHARED_MAX = 5;
export const SHARED_WINDOW_MS = 10 * 60 * 1000;

export async function sharedLimit(db: Firestore, key: string): Promise<LimitResult> {
  const ref = db.collection(RATE_LIMIT_COLLECTION).doc(key);

  return db.runTransaction(async (tx) => {
    const snap = await tx.get(ref);
    const now = Date.now();
    const data = snap.data() as { windowStart?: number; count?: number } | undefined;

    if (!data || typeof data.windowStart !== "number" || now - data.windowStart >= SHARED_WINDOW_MS) {
      tx.set(ref, {
        windowStart: now,
        count: 1,
        // Optional: enable a Firestore TTL policy on this field to auto-delete old documents.
        expiresAt: Timestamp.fromMillis(now + SHARED_WINDOW_MS * 2),
      });
      return { ok: true, retryAfterSeconds: 0 };
    }

    const count = data.count ?? 0;
    if (count >= SHARED_MAX) {
      return { ok: false, retryAfterSeconds: Math.ceil((SHARED_WINDOW_MS - (now - data.windowStart)) / 1000) };
    }

    tx.update(ref, { count: count + 1 });
    return { ok: true, retryAfterSeconds: 0 };
  });
}
