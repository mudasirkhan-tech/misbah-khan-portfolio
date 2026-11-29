import "server-only";
import sql from "mssql";
import { StoreConfigError } from "@/lib/contact-store";
import type { LimitResult } from "@/lib/rate-limit";

/*
 * Microsoft SQL Server storage for contact messages (used when CONTACT_STORE=mssql).
 *
 * Configure with EITHER a connection string:
 *   MSSQL_CONNECTION_STRING="Server=tcp:host,1433;Database=portfolio;User Id=portfolio_web;Password=...;Encrypt=true;TrustServerCertificate=false"
 * OR separate values:
 *   MSSQL_SERVER, MSSQL_PORT (default 1433), MSSQL_DATABASE, MSSQL_USER, MSSQL_PASSWORD,
 *   MSSQL_ENCRYPT (default true), MSSQL_TRUST_SERVER_CERT (default false; true only for a local dev server)
 *
 * Every query is parameterised. Nothing from a visitor is ever concatenated into SQL.
 * The table is created by db/contact_messages.sql.
 */

const SHARED_MAX = 5;
const SHARED_WINDOW_MINUTES = 10;

function flag(value: string | undefined, fallback: boolean): boolean {
  if (value === undefined || value.trim() === "") return fallback;
  return ["1", "true", "yes"].includes(value.trim().toLowerCase());
}

function buildConfig(): string | sql.config {
  const connectionString = process.env.MSSQL_CONNECTION_STRING?.trim();
  if (connectionString) return connectionString;

  const { MSSQL_SERVER, MSSQL_DATABASE, MSSQL_USER, MSSQL_PASSWORD } = process.env;
  if (!MSSQL_SERVER || !MSSQL_DATABASE || !MSSQL_USER || !MSSQL_PASSWORD) {
    throw new StoreConfigError(
      "SQL Server is not configured. Set MSSQL_CONNECTION_STRING, or MSSQL_SERVER, MSSQL_DATABASE, MSSQL_USER and MSSQL_PASSWORD.",
    );
  }
  return {
    server: MSSQL_SERVER,
    port: Number(process.env.MSSQL_PORT) || 1433,
    database: MSSQL_DATABASE,
    user: MSSQL_USER,
    password: MSSQL_PASSWORD,
    options: {
      encrypt: flag(process.env.MSSQL_ENCRYPT, true),
      trustServerCertificate: flag(process.env.MSSQL_TRUST_SERVER_CERT, false),
    },
    pool: { max: 5, min: 0, idleTimeoutMillis: 30_000 },
    connectionTimeout: 10_000,
    requestTimeout: 10_000,
  };
}

// One shared pool per server process. Cached on globalThis so dev-mode hot reloads do not open a new pool every time.
const globalForPool = globalThis as unknown as { __mkMssqlPool?: Promise<sql.ConnectionPool> };

function getPool(): Promise<sql.ConnectionPool> {
  let pending = globalForPool.__mkMssqlPool;
  if (!pending) {
    const config = buildConfig(); // throws StoreConfigError before anything is cached
    const pool = new sql.ConnectionPool(config as sql.config);
    pool.on("error", () => {
      globalForPool.__mkMssqlPool = undefined; // a broken pool is replaced on the next request
    });
    pending = pool.connect().catch((error: unknown) => {
      globalForPool.__mkMssqlPool = undefined; // do not cache a failed connection
      throw error;
    });
    globalForPool.__mkMssqlPool = pending;
  }
  return pending;
}

export interface ContactRecord {
  name: string;
  email: string;
  message: string;
  ipHash: string;
  userAgent: string;
}

export async function saveContactMessage(record: ContactRecord): Promise<void> {
  const pool = await getPool();
  await pool
    .request()
    .input("name", sql.NVarChar(100), record.name)
    .input("email", sql.NVarChar(254), record.email)
    .input("message", sql.NVarChar(5000), record.message)
    .input("ipHash", sql.Char(32), record.ipHash)
    .input("userAgent", sql.NVarChar(300), record.userAgent)
    .query(
      `INSERT INTO dbo.contact_messages (name, email, message, ip_hash, user_agent)
       VALUES (@name, @email, @message, @ipHash, @userAgent)`,
    );
}

/** Shared rate limit that works across serverless instances: counts this visitor's saved messages in the last 10 minutes. */
export async function mssqlSharedLimit(ipHash: string): Promise<LimitResult> {
  const pool = await getPool();
  const result = await pool
    .request()
    .input("ipHash", sql.Char(32), ipHash)
    .input("windowMinutes", sql.Int, SHARED_WINDOW_MINUTES)
    .query<{ n: number; waitSeconds: number | null }>(
      `SELECT COUNT(*) AS n,
              DATEDIFF(SECOND, SYSUTCDATETIME(), DATEADD(MINUTE, @windowMinutes, MIN(created_at))) AS waitSeconds
       FROM dbo.contact_messages
       WHERE ip_hash = @ipHash AND created_at > DATEADD(MINUTE, -@windowMinutes, SYSUTCDATETIME())`,
    );
  const row = result.recordset[0];
  if (row && row.n >= SHARED_MAX) {
    return { ok: false, retryAfterSeconds: Math.max(1, row.waitSeconds ?? SHARED_WINDOW_MINUTES * 60) };
  }
  return { ok: true, retryAfterSeconds: 0 };
}
