import { createHmac } from "node:crypto";
import { env } from "@/lib/config/env";
import { prisma } from "@/lib/db/prisma";
import { log } from "@/lib/logging/logger";
import { verifyPassword } from "@/modules/auth/password";
import type { Role } from "@/modules/auth/roles";
import { getClientKey } from "@/server/security/client-key";
import { createRateLimiter, type RateLimiter } from "@/server/security/rate-limit";
import { loginSchema } from "@/server/validators/auth";

export const LOGIN_ACCOUNT_FAILURE_LIMIT = 5;
export const LOGIN_SOURCE_ATTEMPT_LIMIT = 300;
export const LOGIN_RATE_LIMIT_WINDOW_MS = 15 * 60_000;

const LOGIN_KEY_VERSION = "v1";
export const LOGIN_PLACEHOLDER_PASSWORD = "placeholder-not-a-valid-password";
export const LOGIN_DUMMY_PASSWORD_HASH = "$2b$12$P3t7hy1bYGrISdzEyhRJXunZPflwHy.OfLxMwbSJbxB.l.PysGjA6";

export interface LoginCandidate {
  id: string;
  email: string;
  name: string | null;
  passwordHash: string | null;
  isActive: boolean;
  isSuspended: boolean;
  roles: Role[];
}

export interface AuthorizedLoginUser {
  id: string;
  email: string;
  name: string;
  roles: Role[];
}

export interface LoginRateLimiters {
  accountFailures: RateLimiter;
  sourceAttempts: RateLimiter;
}

export interface LoginProtectionDependencies {
  findUserByEmail: (email: string) => Promise<LoginCandidate | null>;
  verifyPassword: (password: string, passwordHash: string) => Promise<boolean> | boolean;
  limiters: LoginRateLimiters;
  accountKey: (credentials: unknown) => string;
  sourceKey: (request: Request) => string;
  onRateLimit?: (scope: "account" | "source") => void;
  onResetFailure?: () => void;
}

function getKeySecret(): string {
  if (env.AUTH_SECRET) {
    return env.AUTH_SECRET;
  }
  if (env.NODE_ENV === "production") {
    throw new Error("AUTH_SECRET is required for login protection");
  }
  return "development-login-protection-key";
}

function hmacValue(scope: string, value: string): string {
  return createHmac("sha256", getKeySecret())
    .update(`${scope}:${value}`)
    .digest("hex")
    .slice(0, 32);
}

function getCredentialEmailValue(credentials: unknown): unknown {
  if (!credentials || typeof credentials !== "object") {
    return undefined;
  }
  return "email" in credentials ? credentials.email : undefined;
}

function normalizeEmail(value: unknown): string {
  return typeof value === "string" ? value.trim().toLowerCase().slice(0, 254) : "";
}

export function createLoginAccountKey(credentials: unknown): string {
  const email = normalizeEmail(getCredentialEmailValue(credentials));
  return `login:${LOGIN_KEY_VERSION}:account:${hmacValue("account", email || "missing")}`;
}

export function createLoginSourceKey(request: Request): string {
  const source = getClientKey(request, "login:source");
  return `login:${LOGIN_KEY_VERSION}:source:${hmacValue("source", source)}`;
}

export function createLoginRateLimiters(): LoginRateLimiters {
  return {
    accountFailures: createRateLimiter({
      limit: LOGIN_ACCOUNT_FAILURE_LIMIT,
      windowMs: LOGIN_RATE_LIMIT_WINDOW_MS,
    }),
    sourceAttempts: createRateLimiter({
      limit: LOGIN_SOURCE_ATTEMPT_LIMIT,
      windowMs: LOGIN_RATE_LIMIT_WINDOW_MS,
    }),
  };
}

export function createDefaultLoginProtectionDependencies(): LoginProtectionDependencies {
  return {
    findUserByEmail: async (email) => {
      const user = await prisma.user.findUnique({
        where: { email },
        include: {
          roles: {
            where: {
              revokedAt: null,
              OR: [{ expiresAt: null }, { expiresAt: { gt: new Date() } }],
            },
            include: { role: true },
          },
        },
      });

      if (!user) {
        return null;
      }

      return {
        id: user.id,
        email: user.email,
        name: user.name,
        passwordHash: user.passwordHash,
        isActive: user.isActive,
        isSuspended: user.isSuspended,
        roles: user.roles.map((entry) => entry.role.name as Role),
      };
    },
    verifyPassword,
    limiters: createLoginRateLimiters(),
    accountKey: createLoginAccountKey,
    sourceKey: createLoginSourceKey,
    onRateLimit: (scope) => {
      log("warn", "Login attempt temporarily limited", { scope });
    },
    onResetFailure: () => {
      log("error", "Failed to reset login failure counter", { operation: "login-counter-reset" });
    },
  };
}

const defaultDependencies = createDefaultLoginProtectionDependencies();

export async function authorizeLoginCredentials(
  credentials: unknown,
  request: Request,
  deps: LoginProtectionDependencies = defaultDependencies,
): Promise<AuthorizedLoginUser | null> {
  const parsed = loginSchema.safeParse(credentials);
  const lookupEmail = parsed.success
    ? parsed.data.email.toLowerCase()
    : normalizeEmail(getCredentialEmailValue(credentials));
  const accountKey = deps.accountKey(credentials);
  const sourceKey = deps.sourceKey(request);

  const [sourceResult, accountResult, user] = await Promise.all([
    deps.limiters.sourceAttempts.consume(sourceKey),
    deps.limiters.accountFailures.consume(accountKey),
    deps.findUserByEmail(lookupEmail),
  ]);

  if (!sourceResult.allowed || !accountResult.allowed) {
    deps.onRateLimit?.(!sourceResult.allowed ? "source" : "account");
    await deps.verifyPassword(LOGIN_PLACEHOLDER_PASSWORD, LOGIN_DUMMY_PASSWORD_HASH);
    return null;
  }

  if (!parsed.success || !user || !user.isActive || user.isSuspended || !user.passwordHash) {
    await deps.verifyPassword(LOGIN_PLACEHOLDER_PASSWORD, LOGIN_DUMMY_PASSWORD_HASH);
    return null;
  }

  const passwordMatches = await deps.verifyPassword(parsed.data.password, user.passwordHash);
  if (!passwordMatches) {
    return null;
  }

  try {
    await deps.limiters.accountFailures.reset(accountKey);
  } catch {
    deps.onResetFailure?.();
  }

  return {
    id: user.id,
    email: user.email,
    name: user.name ?? user.email,
    roles: user.roles,
  };
}
