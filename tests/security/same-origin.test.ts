import { NextRequest } from "next/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { env } from "@/lib/config/env";
import { requireSameOrigin } from "@/server/security/same-origin";

const configuredOrigin = new URL(env.NEXT_PUBLIC_APP_URL).origin;

interface RequestOptions {
  origin?: string | null;
  host?: string;
  forwardedHost?: string | null;
  url?: string;
}

function makeRequest(options: RequestOptions = {}): NextRequest {
  const headers = new Headers();
  if (options.origin) {
    headers.set("origin", options.origin);
  }
  if (options.host) {
    headers.set("host", options.host);
  }
  if (options.forwardedHost) {
    headers.set("x-forwarded-host", options.forwardedHost);
  }

  return new NextRequest(options.url ?? `${configuredOrigin}/api/v1/corrections`, {
    method: "POST",
    headers,
  });
}

async function loadGuard(overrides: Record<string, string | undefined>) {
  for (const [key, value] of Object.entries(overrides)) {
    vi.stubEnv(key, value);
  }
  vi.resetModules();

  const [loadedEnv, loadedGuard] = await Promise.all([
    import("@/lib/config/env"),
    import("@/server/security/same-origin"),
  ]);

  return {
    guard: loadedGuard.requireSameOrigin,
    origin: new URL(loadedEnv.env.NEXT_PUBLIC_APP_URL).origin,
  };
}

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

describe("same-origin and host protection", () => {
  it("accepts the configured canonical origin", () => {
    expect(() => requireSameOrigin(makeRequest({ origin: configuredOrigin }))).not.toThrow();
  });

  it("accepts a trusted forwarded host", () => {
    expect(() =>
      requireSameOrigin(
        makeRequest({
          origin: configuredOrigin,
          forwardedHost: new URL(configuredOrigin).host,
        }),
      ),
    ).not.toThrow();
  });

  it("rejects a cross-origin request", () => {
    expect(() => requireSameOrigin(makeRequest({ origin: "https://example.com" }))).toThrow(
      "Cross-origin request rejected",
    );
  });

  it("rejects a missing origin for state-changing requests", () => {
    expect(() => requireSameOrigin(makeRequest())).toThrow("Origin header is required");
  });

  it("rejects an invalid origin", () => {
    expect(() => requireSameOrigin(makeRequest({ origin: "not a url" }))).toThrow("Invalid Origin header");
  });

  it("rejects a mismatched request host", () => {
    expect(() =>
      requireSameOrigin(makeRequest({ origin: configuredOrigin, host: "evil.test" })),
    ).toThrow("Untrusted request host");
  });

  it("rejects a mismatched forwarded host", () => {
    expect(() =>
      requireSameOrigin(makeRequest({ origin: configuredOrigin, forwardedHost: "evil.test" })),
    ).toThrow("Untrusted forwarded host");
  });

  it("rejects manipulated host combinations", () => {
    expect(() =>
      requireSameOrigin(
        makeRequest({
          origin: configuredOrigin,
          forwardedHost: `evil.test, ${new URL(configuredOrigin).host}`,
        }),
      ),
    ).toThrow("Untrusted forwarded host");
  });

  it("accepts a configured non-canonical origin", async () => {
    const { guard, origin } = await loadGuard({
      NEXT_PUBLIC_APP_URL: "https://noor-ci.test",
      CSRF_ALLOWED_ORIGINS: "https://admin.noor-ci.test,https://noor-ci.test",
    });

    const request = new NextRequest("https://noor-ci.test/api/v1/corrections", {
      method: "POST",
      headers: {
        origin: "https://admin.noor-ci.test",
        host: new URL(origin).host,
      },
    });

    expect(() => guard(request)).not.toThrow();
  });

  it("rejects localhost when a CI canonical origin is configured", async () => {
    const { guard } = await loadGuard({
      NEXT_PUBLIC_APP_URL: "https://noor-ci.test",
      CSRF_ALLOWED_ORIGINS: "https://noor-ci.test",
    });

    const request = new NextRequest("https://noor-ci.test/api/v1/corrections", {
      method: "POST",
      headers: {
        origin: "http://localhost:3000",
        host: "noor-ci.test",
      },
    });

    expect(() => guard(request)).toThrow("Cross-origin request rejected");
  });

  it("keeps a CI canonical origin usable", async () => {
    const { guard } = await loadGuard({
      NEXT_PUBLIC_APP_URL: "https://noor-ci.test",
      CSRF_ALLOWED_ORIGINS: "https://noor-ci.test",
    });

    const request = new NextRequest("https://noor-ci.test/api/v1/corrections", {
      method: "POST",
      headers: {
        origin: "https://noor-ci.test",
        host: "noor-ci.test",
      },
    });

    expect(() => guard(request)).not.toThrow();
  });

  it("keeps local development usable", async () => {
    const { guard } = await loadGuard({
      NODE_ENV: "development",
      NEXT_PUBLIC_APP_URL: "http://localhost:3000",
      CSRF_ALLOWED_ORIGINS: "http://localhost:3000",
    });

    const request = new NextRequest("http://localhost:3000/api/v1/corrections", {
      method: "POST",
      headers: {
        origin: "http://localhost:3000",
        host: "localhost:3000",
      },
    });

    expect(() => guard(request)).not.toThrow();
  });
});
