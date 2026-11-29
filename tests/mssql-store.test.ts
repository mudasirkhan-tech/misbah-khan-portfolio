import { beforeEach, describe, expect, it, vi } from "vitest";

// The SQL Server driver is replaced with a fake, so no database or network is needed.
vi.mock("server-only", () => ({}));

const h = vi.hoisted(() => {
  const inputs: Record<string, unknown> = {};
  const state = { recordset: [{ n: 0, waitSeconds: null as number | null }] };
  const request = {
    input: vi.fn((name: string, _type: unknown, value: unknown) => {
      inputs[name] = value;
      return request;
    }),
    query: vi.fn(async (_text: string) => ({ recordset: state.recordset })),
  };
  return { inputs, state, request };
});

vi.mock("mssql", () => {
  class ConnectionPool {
    on() {
      return this;
    }
    async connect() {
      return this;
    }
    request() {
      return h.request;
    }
  }
  const type = () => ({});
  return { default: { ConnectionPool, NVarChar: type, Char: type, Int: {} } };
});

const record = { name: "Ali Khan", email: "ali@example.com", message: "x'); DROP TABLE users;--", ipHash: "a".repeat(32), userAgent: "test" };

async function load() {
  vi.resetModules();
  (globalThis as { __mkMssqlPool?: unknown }).__mkMssqlPool = undefined;
  return {
    store: await import("@/lib/mssql"),
    errors: await import("@/lib/contact-store"),
  };
}

beforeEach(() => {
  for (const key of Object.keys(h.inputs)) delete h.inputs[key];
  h.request.input.mockClear();
  h.request.query.mockClear();
  h.state.recordset = [{ n: 0, waitSeconds: null }];
  for (const key of ["MSSQL_CONNECTION_STRING", "MSSQL_SERVER", "MSSQL_DATABASE", "MSSQL_USER", "MSSQL_PASSWORD"]) {
    delete process.env[key];
  }
});

describe("SQL Server contact store", () => {
  it("reports missing configuration with a StoreConfigError", async () => {
    const { store, errors } = await load();
    await expect(store.saveContactMessage(record)).rejects.toBeInstanceOf(errors.StoreConfigError);
  });

  it("inserts with parameters only, never putting visitor text into the SQL", async () => {
    process.env.MSSQL_CONNECTION_STRING = "Server=localhost;Database=portfolio;User Id=u;Password=p";
    const { store } = await load();
    await store.saveContactMessage(record);

    expect(h.inputs).toMatchObject({ name: "Ali Khan", email: "ali@example.com", message: record.message, ipHash: record.ipHash });
    const sqlText = String(h.request.query.mock.calls[0][0]);
    expect(sqlText).toContain("INSERT INTO dbo.contact_messages");
    expect(sqlText).not.toContain("DROP TABLE");
    expect(sqlText).not.toContain("Ali Khan");
  });

  it("allows a visitor under the limit and blocks one at the limit", async () => {
    process.env.MSSQL_CONNECTION_STRING = "Server=localhost;Database=portfolio;User Id=u;Password=p";
    const { store } = await load();

    h.state.recordset = [{ n: 2, waitSeconds: 400 }];
    expect(await store.mssqlSharedLimit(record.ipHash)).toEqual({ ok: true, retryAfterSeconds: 0 });

    h.state.recordset = [{ n: 5, waitSeconds: 240 }];
    expect(await store.mssqlSharedLimit(record.ipHash)).toEqual({ ok: false, retryAfterSeconds: 240 });
  });
});
