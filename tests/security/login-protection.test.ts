import { describe, expect, it, vi } from "vitest";
import { ROLES, type Role } from "@/modules/auth/roles";
import {
  authorizeLoginCredentials,
  createLoginAccountKey,
  LOGIN_DUMMY_PASSWORD_HASH,
  LOGIN_PLACEHOLDER_PASSWORD,
  type AuthorizedLoginUser,
  type LoginCandidate,
  type LoginProtectionDependencies,
} from "@/server/security/login-protection";
import { InMemoryRateLimiter, type RateLimiter } from "@/server/security/rate-limit";

const USER_HASH = "$2b$12$abcdefghijklmnopqrstuvABCDEFGHIJKLMNOPQRSTUVabcdefghijklmnopqrstuv";

class TrackingLimiter implements RateLimiter {
  readonly consumedKeys: string[] = [];
  readonly resetKeys: string[] = [];

  constructor(private readonly inner: RateLimiter) {}

  async consume(key: string) {
    this.consumedKeys.push(key);
    return this.inner.consume(key);
  }

  async reset(key: string): Promise<void> {
    this.resetKeys.push(key);
    await this.inner.reset(key);
  }
}

interface CreateDepsOptions {
  accountLimit?: number;
  sourceLimit?: number;
  windowMs?: number;
  now?: () => number;
  findUserByEmail?: (email: string) => Promise<LoginCandidate | null>;
  verifyPassword?: (password: string, passwordHash: string) => Promise<boolean> | boolean;
  sourceKey?: (request: Request) => string;
}

function candidate(overrides: Partial<LoginCandidate> = {}): LoginCandidate {
  return {
    id: "user-1",
    email: "user@example.com",
    name: "User One",
    passwordHash: USER_HASH,
    isActive: true,
    isSuspended: false,
    roles: [ROLES.REGISTERED_USER],
    ...overrides,
  };
}

function defaultFindUser(email: string): Promise<LoginCandidate | null> {
  if (email === "user@example.com") {
    return Promise.resolve(candidate());
  }
  if (email === "other@example.com") {
    return Promise.resolve(
      candidate({
        id: "user-2",
        email: "other@example.com",
        name: "Other User",
      }),
    );
  }
  if (email === "suspended@example.com") {
    return Promise.resolve(
      candidate({
        id: "user-3",
        email: "suspended@example.com",
        name: "Suspended User",
        isSuspended: true,
      }),
    );
  }
  return Promise.resolve(null);
}

function defaultVerifyPassword(password: string, passwordHash: string): boolean {
  return password === "correct-password" && passwordHash === USER_HASH;
}

function createDeps(options: CreateDepsOptions = {}) {
  const now = options.now ?? (() => 0);
  const accountLimiter = new TrackingLimiter(
    new InMemoryRateLimiter({
      limit: options.accountLimit ?? 100,
      windowMs: options.windowMs ?? 15 * 60_000,
      now,
    }),
  );
  const sourceLimiter = new TrackingLimiter(
    new InMemoryRateLimiter({
      limit: options.sourceLimit ?? 100,
      windowMs: options.windowMs ?? 15 * 60_000,
      now,
    }),
  );
  const onRateLimit = vi.fn();
  const onResetFailure = vi.fn();
  const deps: LoginProtectionDependencies = {
    findUserByEmail: options.findUserByEmail ?? defaultFindUser,
    verifyPassword: options.verifyPassword ?? defaultVerifyPassword,
    limiters: {
      accountFailures: accountLimiter,
      sourceAttempts: sourceLimiter,
    },
    accountKey: createLoginAccountKey,
    sourceKey: options.sourceKey ?? ((request) => request.headers.get("x-forwarded-for") ?? "unknown"),
    onRateLimit,
    onResetFailure,
  };

  return { deps, accountLimiter, sourceLimiter, onRateLimit, onResetFailure };
}

function makeRequest(source = "203.0.113.1"): Request {
  return new Request("https://noor.test/login", {
    method: "POST",
    headers: { "x-forwarded-for": source },
  });
}

function validCredentials(email = "user@example.com") {
  return { email, password: "correct-password" };
}

function invalidCredentials(email = "user@example.com") {
  return { email, password: "wrong-password" };
}

describe("login abuse protection", () => {
  it("authorizes valid credentials and resets the account failure counter", async () => {
    const { deps, accountLimiter, sourceLimiter, onRateLimit } = createDeps();

    const result = await authorizeLoginCredentials(validCredentials(), makeRequest(), deps);

    expect(result).toEqual({
      id: "user-1",
      email: "user@example.com",
      name: "User One",
      roles: [ROLES.REGISTERED_USER] as Role[],
    } satisfies AuthorizedLoginUser | null);
    expect(accountLimiter.resetKeys).toHaveLength(1);
    expect(accountLimiter.consumedKeys).toHaveLength(1);
    expect(sourceLimiter.consumedKeys).toHaveLength(1);
    expect(onRateLimit).not.toHaveBeenCalled();
  });

  it("blocks repeated failures against one account without distinguishable output", async () => {
    const { deps, onRateLimit } = createDeps({ accountLimit: 5 });

    for (let attempt = 0; attempt < 5; attempt += 1) {
      expect(await authorizeLoginCredentials(invalidCredentials(), makeRequest(), deps)).toBeNull();
    }
    expect(onRateLimit).not.toHaveBeenCalled();

    expect(await authorizeLoginCredentials(invalidCredentials(), makeRequest(), deps)).toBeNull();
    expect(onRateLimit).toHaveBeenCalledWith("account");
  });

  it("applies a bounded temporary restriction that expires", async () => {
    let now = 0;
    const { deps, onRateLimit } = createDeps({ accountLimit: 1, windowMs: 1_000, now: () => now });

    expect(await authorizeLoginCredentials(invalidCredentials(), makeRequest(), deps)).toBeNull();
    expect(await authorizeLoginCredentials(invalidCredentials(), makeRequest(), deps)).toBeNull();
    expect(onRateLimit).toHaveBeenCalledTimes(1);

    now = 1_000;
    expect(await authorizeLoginCredentials(invalidCredentials(), makeRequest(), deps)).toBeNull();
    expect(onRateLimit).toHaveBeenCalledTimes(1);
  });

  it("resets failure counters after valid authentication", async () => {
    const { deps, accountLimiter, onRateLimit } = createDeps({ accountLimit: 2 });

    expect(await authorizeLoginCredentials(invalidCredentials(), makeRequest(), deps)).toBeNull();
    expect(await authorizeLoginCredentials(validCredentials(), makeRequest(), deps)).not.toBeNull();
    expect(accountLimiter.resetKeys).toHaveLength(1);

    expect(await authorizeLoginCredentials(invalidCredentials(), makeRequest(), deps)).toBeNull();
    expect(await authorizeLoginCredentials(invalidCredentials(), makeRequest(), deps)).toBeNull();
    expect(onRateLimit).not.toHaveBeenCalled();

    expect(await authorizeLoginCredentials(invalidCredentials(), makeRequest(), deps)).toBeNull();
    expect(onRateLimit).toHaveBeenCalledTimes(1);
  });

  it("keeps account buckets separate for different accounts", async () => {
    const { deps, accountLimiter, onRateLimit } = createDeps({ accountLimit: 1 });

    expect(await authorizeLoginCredentials(invalidCredentials("user@example.com"), makeRequest(), deps)).toBeNull();
    expect(await authorizeLoginCredentials(invalidCredentials("other@example.com"), makeRequest(), deps)).toBeNull();

    expect(new Set(accountLimiter.consumedKeys).size).toBe(2);
    expect(onRateLimit).not.toHaveBeenCalled();
  });

  it("keeps source buckets separate for different source identities", async () => {
    const { deps, onRateLimit } = createDeps({
      sourceLimit: 1,
      sourceKey: (request) => request.headers.get("x-forwarded-for") ?? "unknown",
    });

    expect(await authorizeLoginCredentials(invalidCredentials(), makeRequest("203.0.113.1"), deps)).toBeNull();
    expect(await authorizeLoginCredentials(invalidCredentials(), makeRequest("203.0.113.2"), deps)).toBeNull();
    expect(onRateLimit).not.toHaveBeenCalled();

    expect(await authorizeLoginCredentials(invalidCredentials(), makeRequest("203.0.113.1"), deps)).toBeNull();
    expect(onRateLimit).toHaveBeenCalledWith("source");
  });

  it("consumes protections for malformed credentials", async () => {
    const { deps, accountLimiter, sourceLimiter, onRateLimit } = createDeps();

    expect(
      await authorizeLoginCredentials(
        { email: "not-an-email", password: "x" },
        makeRequest(),
        deps,
      ),
    ).toBeNull();

    expect(accountLimiter.consumedKeys).toHaveLength(1);
    expect(sourceLimiter.consumedKeys).toHaveLength(1);
    expect(accountLimiter.consumedKeys[0]).not.toContain("not-an-email");
    expect(onRateLimit).not.toHaveBeenCalled();
  });

  it("uses the same generic output for unknown, invalid, and suspended accounts", async () => {
    const verifyPassword = vi.fn(defaultVerifyPassword);
    const { deps } = createDeps({ verifyPassword });

    expect(await authorizeLoginCredentials(invalidCredentials("missing@example.com"), makeRequest(), deps)).toBeNull();
    expect(await authorizeLoginCredentials(invalidCredentials(), makeRequest(), deps)).toBeNull();
    expect(await authorizeLoginCredentials(validCredentials("suspended@example.com"), makeRequest(), deps)).toBeNull();

    expect(verifyPassword).toHaveBeenNthCalledWith(
      1,
      LOGIN_PLACEHOLDER_PASSWORD,
      LOGIN_DUMMY_PASSWORD_HASH,
    );
    expect(verifyPassword).toHaveBeenNthCalledWith(3, LOGIN_PLACEHOLDER_PASSWORD, LOGIN_DUMMY_PASSWORD_HASH);
  });

  it("limits concurrent attempts against one account", async () => {
    const { deps, onRateLimit } = createDeps({ accountLimit: 3 });

    const results = await Promise.all(
      Array.from({ length: 5 }, () =>
        authorizeLoginCredentials(invalidCredentials(), makeRequest(), deps),
      ),
    );

    expect(results.every((result) => result === null)).toBe(true);
    expect(onRateLimit).toHaveBeenCalledTimes(2);
  });

  it("derives stable privacy-preserving account keys", () => {
    const first = createLoginAccountKey({ email: "User@Example.com" });
    const second = createLoginAccountKey({ email: " user@example.com " });

    expect(first).toBe(second);
    expect(first).not.toContain("user@example.com");
    expect(first.startsWith("login:v1:account:")).toBe(true);
  });
});
