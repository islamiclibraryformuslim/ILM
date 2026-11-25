import { afterEach, describe, expect, it, vi } from "vitest";

const testAuthSecret = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

function makeRequest(forwardedFor?: string | null): Request {
  const headers = new Headers();
  if (forwardedFor) {
    headers.set("x-forwarded-for", forwardedFor);
  }
  return new Request("https://noor.test/login", { method: "POST", headers });
}

async function loadSecurityModules(trustProxy: "true" | "false") {
  vi.stubEnv("TRUST_PROXY", trustProxy);
  vi.stubEnv("AUTH_SECRET", testAuthSecret);
  vi.resetModules();

  const [clientKeyModule, loginProtectionModule, rateLimitModule] = await Promise.all([
    import("@/server/security/client-key"),
    import("@/server/security/login-protection"),
    import("@/server/security/rate-limit"),
  ]);

  return {
    getClientKey: clientKeyModule.getClientKey,
    createLoginSourceKey: loginProtectionModule.createLoginSourceKey,
    createLoginAccountKey: loginProtectionModule.createLoginAccountKey,
    authorizeLoginCredentials: loginProtectionModule.authorizeLoginCredentials,
    InMemoryRateLimiter: rateLimitModule.InMemoryRateLimiter,
  };
}

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

describe("login source identity", () => {
  it("ignores forwarded headers when proxies are not trusted", async () => {
    const { getClientKey } = await loadSecurityModules("false");

    const first = getClientKey(makeRequest("203.0.113.1"), "login:source");
    const second = getClientKey(makeRequest("203.0.113.2"), "login:source");

    expect(first).toBe(second);
    expect(first).not.toContain("203.0.113.1");
  });

  it("uses the rightmost valid forwarded address when proxies are trusted", async () => {
    const { getClientKey } = await loadSecurityModules("true");

    const withSpoofedPrefix = getClientKey(makeRequest("203.0.113.1, 10.0.0.1"), "login:source");
    const withRealClient = getClientKey(makeRequest("10.0.0.1"), "login:source");
    const withLeftmostClient = getClientKey(makeRequest("203.0.113.1"), "login:source");

    expect(withSpoofedPrefix).toBe(withRealClient);
    expect(withSpoofedPrefix).not.toBe(withLeftmostClient);
  });

  it("skips malformed forwarded addresses and falls back safely", async () => {
    const { getClientKey } = await loadSecurityModules("true");

    const malformedPrefix = getClientKey(makeRequest("not-an-ip, 203.0.113.9"), "login:source");
    const validClient = getClientKey(makeRequest("203.0.113.9"), "login:source");
    const allMalformed = getClientKey(makeRequest("not-an-ip, also-invalid"), "login:source");
    const noForwardedHeader = getClientKey(makeRequest(), "login:source");

    expect(malformedPrefix).toBe(validClient);
    expect(allMalformed).toBe(noForwardedHeader);
  });

  it("keeps source keys stable when only spoofed prefixes rotate", async () => {
    const { createLoginSourceKey } = await loadSecurityModules("true");

    const first = createLoginSourceKey(makeRequest("198.51.100.10, 203.0.113.9"));
    const second = createLoginSourceKey(makeRequest("198.51.100.11, 203.0.113.9"));
    const rotated = createLoginSourceKey(makeRequest("198.51.100.12, 203.0.113.9"));

    expect(first).toBe(second);
    expect(second).toBe(rotated);
  });

  it("does not let forged prefixes bypass the login source limiter", async () => {
    const {
      authorizeLoginCredentials,
      createLoginAccountKey,
      createLoginSourceKey,
      InMemoryRateLimiter,
    } = await loadSecurityModules("true");
    const onRateLimit = vi.fn();

    const deps = {
      findUserByEmail: async () => null,
      verifyPassword: async () => false,
      limiters: {
        accountFailures: new InMemoryRateLimiter({ limit: 100, windowMs: 60_000 }),
        sourceAttempts: new InMemoryRateLimiter({ limit: 1, windowMs: 60_000 }),
      },
      accountKey: createLoginAccountKey,
      sourceKey: createLoginSourceKey,
      onRateLimit,
    };

    await authorizeLoginCredentials(
      { email: "first.user@noor.test", password: "wrong-password" },
      makeRequest("198.51.100.10, 203.0.113.9"),
      deps,
    );
    await authorizeLoginCredentials(
      { email: "second.user@noor.test", password: "wrong-password" },
      makeRequest("198.51.100.11, 203.0.113.9"),
      deps,
    );

    expect(onRateLimit).toHaveBeenCalledTimes(1);
    expect(onRateLimit).toHaveBeenCalledWith("source");
  });
});
