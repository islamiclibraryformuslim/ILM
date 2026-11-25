import { afterEach, describe, expect, it, vi } from "vitest";

const productionEnv: Record<string, string | undefined> = {
  NODE_ENV: "production",
  DATABASE_URL: "postgresql://noor:secret@postgres:5432/noor_e_islam?schema=public",
  SHADOW_DATABASE_URL: "postgresql://noor:secret@postgres:5432/noor_e_islam_shadow?schema=public",
  AUTH_SECRET: "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789",
  AUTH_TRUST_HOST: "true",
  TRUST_PROXY: "false",
  NEXT_PUBLIC_APP_URL: "https://noor.test",
  CSRF_ALLOWED_ORIGINS: "https://admin.noor.test",
  RATE_LIMIT_BACKEND: "postgres",
  SESSION_MAX_AGE_SECONDS: "28800",
  LOG_LEVEL: "info",
};

async function loadEnv(overrides: Record<string, string | undefined> = {}) {
  for (const [key, value] of Object.entries({ ...productionEnv, ...overrides })) {
    vi.stubEnv(key, value);
  }
  vi.resetModules();
  return import("@/lib/config/env");
}

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

describe("production environment validation", () => {
  it("accepts a complete production configuration", async () => {
    const { assertProductionSecrets } = await loadEnv();
    expect(() => assertProductionSecrets()).not.toThrow();
  });

  it("rejects an omitted proxy trust setting", async () => {
    const { assertProductionSecrets } = await loadEnv({ TRUST_PROXY: undefined });
    expect(() => assertProductionSecrets()).toThrow(/Missing: TRUST_PROXY/);
  });

  it("rejects a non-postgres rate limit backend", async () => {
    const { assertProductionSecrets } = await loadEnv({ RATE_LIMIT_BACKEND: "memory" });
    expect(() => assertProductionSecrets()).toThrow(/RATE_LIMIT_BACKEND=postgres/);
  });

  it("requires HTTPS for the production canonical origin", async () => {
    const { assertProductionSecrets } = await loadEnv({
      NEXT_PUBLIC_APP_URL: "http://noor.test",
    });
    expect(() => assertProductionSecrets()).toThrow(/NEXT_PUBLIC_APP_URL=https/);
  });

  it("rejects an invalid canonical URL", async () => {
    await expect(loadEnv({ NEXT_PUBLIC_APP_URL: "not-a-url" })).rejects.toThrow();
  });

  it("rejects a canonical URL with a path", async () => {
    const { assertProductionSecrets } = await loadEnv({
      NEXT_PUBLIC_APP_URL: "https://noor.test/app",
    });
    expect(() => assertProductionSecrets()).toThrow(/NEXT_PUBLIC_APP_URL/);
  });

  it("rejects placeholder canonical origins", async () => {
    const { assertProductionSecrets } = await loadEnv({
      NEXT_PUBLIC_APP_URL: "https://replace-me.noor.test",
    });
    expect(() => assertProductionSecrets()).toThrow(/NEXT_PUBLIC_APP_URL/);
  });

  it("rejects localhost production origins", async () => {
    const { assertProductionSecrets } = await loadEnv({
      NEXT_PUBLIC_APP_URL: "https://localhost:3000",
    });
    expect(() => assertProductionSecrets()).toThrow(/NEXT_PUBLIC_APP_URL/);
  });

  it("rejects malformed CSRF origins", async () => {
    const { assertProductionSecrets } = await loadEnv({
      CSRF_ALLOWED_ORIGINS: "https://admin.noor.test,not-a-url",
    });
    expect(() => assertProductionSecrets()).toThrow(/CSRF_ALLOWED_ORIGINS/);
  });

  it("rejects CSRF origins with paths", async () => {
    const { assertProductionSecrets } = await loadEnv({
      CSRF_ALLOWED_ORIGINS: "https://admin.noor.test/path",
    });
    expect(() => assertProductionSecrets()).toThrow(/CSRF_ALLOWED_ORIGINS/);
  });

  it("rejects non-HTTPS and localhost CSRF origins in production", async () => {
    const { assertProductionSecrets } = await loadEnv({
      CSRF_ALLOWED_ORIGINS: "http://localhost:3000,https://noor.local.test",
    });
    expect(() => assertProductionSecrets()).toThrow(/CSRF_ALLOWED_ORIGINS/);
  });

  it("rejects a CSRF list that only duplicates the canonical origin", async () => {
    const { assertProductionSecrets } = await loadEnv({
      CSRF_ALLOWED_ORIGINS: "https://noor.test,https://noor.test",
    });
    expect(() => assertProductionSecrets()).toThrow(/CSRF_ALLOWED_ORIGINS/);
  });

  it("deduplicates configured origins consistently", async () => {
    const { getCsrfAllowedOrigins } = await loadEnv({
      CSRF_ALLOWED_ORIGINS: "https://admin.noor.test,https://admin.noor.test",
    });
    expect(getCsrfAllowedOrigins().map((origin) => origin.origin)).toEqual([
      "https://admin.noor.test",
      "https://noor.test",
    ]);
  });

  it("does not enforce production requirements outside production", async () => {
    const { assertProductionSecrets } = await loadEnv({
      NODE_ENV: "development",
      AUTH_SECRET: undefined,
      CSRF_ALLOWED_ORIGINS: undefined,
    });
    expect(() => assertProductionSecrets()).not.toThrow();
  });

  it("keeps local development origins usable", async () => {
    const { assertProductionSecrets, getCsrfAllowedOrigins } = await loadEnv({
      NODE_ENV: "development",
      NEXT_PUBLIC_APP_URL: "http://localhost:3000",
      CSRF_ALLOWED_ORIGINS: "http://localhost:3000",
      RATE_LIMIT_BACKEND: "memory",
      TRUST_PROXY: undefined,
    });
    expect(() => assertProductionSecrets()).not.toThrow();
    expect(getCsrfAllowedOrigins().map((origin) => origin.origin)).toEqual([
      "http://localhost:3000",
    ]);
  });

  it("keeps the CI canonical origin usable", async () => {
    const { assertProductionSecrets, getCsrfAllowedOrigins } = await loadEnv({
      NODE_ENV: "test",
      NEXT_PUBLIC_APP_URL: "https://noor-ci.test",
      CSRF_ALLOWED_ORIGINS: "https://noor-ci.test",
      TRUST_PROXY: "false",
    });
    expect(() => assertProductionSecrets()).not.toThrow();
    expect(getCsrfAllowedOrigins().map((origin) => origin.origin)).toEqual(["https://noor-ci.test"]);
  });
});
