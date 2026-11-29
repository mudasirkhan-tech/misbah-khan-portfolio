import "server-only";
import { cert, getApps, initializeApp, type App } from "firebase-admin/app";
import { getFirestore, type Firestore } from "firebase-admin/firestore";
import { z } from "zod";

/** Thrown when Firebase credentials are missing or unusable. */
export class FirebaseConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "FirebaseConfigError";
  }
}

const envSchema = z.object({
  FIREBASE_PROJECT_ID: z.string().trim().min(1),
  FIREBASE_CLIENT_EMAIL: z.string().trim().email(),
  FIREBASE_PRIVATE_KEY: z.string().includes("PRIVATE KEY"),
});

/**
 * Env files and hosting dashboards often store the key on one line with a literal backslash-n
 * ("\n") between the lines, sometimes wrapped in quotes. Convert that into a real multi-line key.
 * A key that already has real new lines passes through unchanged (except outer spaces and quotes).
 */
export function normalizePrivateKey(raw: string): string {
  return raw
    .trim()
    .replace(/^["']|["']$/g, "")
    .replace(/\\n/g, "\n");
}

/**
 * Singleton: getApps() is checked first, so the app is created once per server instance, even when
 * Next.js reloads modules in development or reuses a warm serverless function.
 */
function getAdminApp(): App {
  const existing = getApps()[0];
  if (existing) return existing;

  const parsed = envSchema.safeParse({
    FIREBASE_PROJECT_ID: process.env.FIREBASE_PROJECT_ID,
    FIREBASE_CLIENT_EMAIL: process.env.FIREBASE_CLIENT_EMAIL,
    FIREBASE_PRIVATE_KEY: process.env.FIREBASE_PRIVATE_KEY
      ? normalizePrivateKey(process.env.FIREBASE_PRIVATE_KEY)
      : undefined,
  });

  if (!parsed.success) {
    // Log only the NAMES of the bad variables, never their values.
    const names = [...new Set(parsed.error.issues.map((i) => String(i.path[0])))].join(", ");
    throw new FirebaseConfigError(`Missing or invalid Firebase environment variables: ${names}`);
  }

  try {
    return initializeApp({
      credential: cert({
        projectId: parsed.data.FIREBASE_PROJECT_ID,
        clientEmail: parsed.data.FIREBASE_CLIENT_EMAIL,
        privateKey: parsed.data.FIREBASE_PRIVATE_KEY,
      }),
    });
  } catch {
    throw new FirebaseConfigError("Firebase credentials could not be loaded (is the private key complete?).");
  }
}

/** Server-only Firestore handle. Credentials are read lazily, so builds work without them. */
export function getDb(): Firestore {
  return getFirestore(getAdminApp());
}
