import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  nextAuth: vi.fn(() => ({
    handlers: { GET: vi.fn(), POST: vi.fn() },
    auth: vi.fn(),
    signIn: vi.fn(),
    signOut: vi.fn(),
  })),
}));

vi.mock("next-auth", () => ({ default: mocks.nextAuth }));
vi.mock("next-auth/providers/credentials", () => ({ default: vi.fn(() => ({})) }));
vi.mock("@/server/security/login-protection", () => ({ authorizeLoginCredentials: vi.fn() }));

const originalAuthUrl = process.env.AUTH_URL;
const originalNextAuthUrl = process.env.NEXTAUTH_URL;

async function loadAuth() {
  vi.stubEnv("NEXT_PUBLIC_APP_URL", "https://noor.test");
  vi.stubEnv("AUTH_SECRET", "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789");
  vi.stubEnv("AUTH_TRUST_HOST", "true");
  vi.resetModules();
  await import("@/lib/auth/auth");
}

beforeEach(() => {
  mocks.nextAuth.mockClear();
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
  if (originalAuthUrl === undefined) {
    delete process.env.AUTH_URL;
  } else {
    process.env.AUTH_URL = originalAuthUrl;
  }
  if (originalNextAuthUrl === undefined) {
    delete process.env.NEXTAUTH_URL;
  } else {
    process.env.NEXTAUTH_URL = originalNextAuthUrl;
  }
});

describe("Auth.js canonical URL", () => {
  it("sets AUTH_URL from the canonical origin before NextAuth initializes", async () => {
    await loadAuth();

    expect(mocks.nextAuth).toHaveBeenCalledTimes(1);
    expect(process.env.AUTH_URL).toBe("https://noor.test");
  });

  it("overrides conflicting Auth.js URL settings", async () => {
    vi.stubEnv("AUTH_URL", "https://attacker.test");
    vi.stubEnv("NEXTAUTH_URL", "https://attacker.test");
    await loadAuth();

    expect(process.env.AUTH_URL).toBe("https://noor.test");
  });
});
