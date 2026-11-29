/** Which database stores contact messages. Set CONTACT_STORE=mssql for SQL Server; anything else keeps Firestore. */
export type ContactStoreKind = "firebase" | "mssql";

export function contactStoreKind(): ContactStoreKind {
  return process.env.CONTACT_STORE?.trim().toLowerCase() === "mssql" ? "mssql" : "firebase";
}

/** The chosen store is selected but not configured (missing environment variables). The route answers 503. */
export class StoreConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "StoreConfigError";
  }
}
