import { z } from "zod";

const environmentSchema = z.object({
  DATABASE_URL: z.string().min(1).optional(),
  DIRECT_URL: z.string().min(1).optional(),
  AUTH_SECRET: z.string().min(32).optional(),
  AUTH_TRUST_HOST: z.enum(["true", "false"]).default("true"),
  TRUST_PROXY: z.enum(["true", "false"]).default("false"),
  NEXT_PUBLIC_APP_URL: z.string().url().default("http://localhost:3000"),
  CSRF_ALLOWED_ORIGINS: z.string().optional(),
  RATE_LIMIT_BACKEND: z.enum(["memory", "postgres"]).default("memory"),
  SESSION_MAX_AGE_SECONDS: z.coerce.number().int().min(300).max(86_400).default(28_800),
  LOG_LEVEL: z.enum(["debug", "info", "warn", "error"]).default("info"),
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
});

export const env = environmentSchema.parse(process.env);

const placeholderPatterns = [
  /replace[_-]?me/i,
  /replace_with/i,
  /change[_-]?me/i,
  /dev[_-]?only/i,
  /example/i,
  /^your[-_]/i,
  /localhost/i,
];

function isPlaceholder(value: string | undefined): boolean {
  return !value || placeholderPatterns.some((pattern) => pattern.test(value));
}

function parseOriginValue(value: string, label: string): URL {
  let parsed: URL;
  try {
    parsed = new URL(value);
  } catch {
    throw new Error(`Invalid ${label}: ${value}`);
  }

  if (
    (parsed.protocol !== "http:" && parsed.protocol !== "https:") ||
    parsed.username ||
    parsed.password ||
    parsed.pathname !== "/" ||
    parsed.search ||
    parsed.hash ||
    parsed.href !== `${parsed.origin}/`
  ) {
    throw new Error(`Invalid ${label}: ${value}`);
  }

  return new URL(parsed.origin);
}

function parseOriginList(value: string | undefined): URL[] {
  if (!value) return [];

  const origins = new Map<string, URL>();
  for (const item of value.split(",")) {
    const trimmed = item.trim();
    if (!trimmed) continue;
    const parsed = parseOriginValue(trimmed, "CSRF_ALLOWED_ORIGINS entry");
    origins.set(parsed.origin, parsed);
  }

  return [...origins.values()];
}

export function getCanonicalOrigin(): URL {
  return parseOriginValue(env.NEXT_PUBLIC_APP_URL, "NEXT_PUBLIC_APP_URL");
}

export function getCsrfAllowedOrigins(): URL[] {
  const origins = new Map<string, URL>();
  for (const origin of [...parseOriginList(env.CSRF_ALLOWED_ORIGINS), getCanonicalOrigin()]) {
    origins.set(origin.origin, origin);
  }

  return [...origins.values()];
}

export function assertProductionSecrets(): void {
  if (env.NODE_ENV !== "production") {
    return;
  }

  const missing: string[] = [];
  if (!env.DATABASE_URL) missing.push("DATABASE_URL");
  if (!env.AUTH_SECRET) missing.push("AUTH_SECRET");
  if (process.env.AUTH_TRUST_HOST === undefined) missing.push("AUTH_TRUST_HOST");
  if (process.env.TRUST_PROXY === undefined) missing.push("TRUST_PROXY");
  if (!env.CSRF_ALLOWED_ORIGINS) missing.push("CSRF_ALLOWED_ORIGINS");
  if (env.RATE_LIMIT_BACKEND !== "postgres") missing.push("RATE_LIMIT_BACKEND=postgres");

  const invalid = new Set<string>();
  if (isPlaceholder(env.DATABASE_URL)) invalid.add("DATABASE_URL");
  if (isPlaceholder(env.AUTH_SECRET)) invalid.add("AUTH_SECRET");

  let canonicalOrigin: URL | undefined;
  try {
    canonicalOrigin = getCanonicalOrigin();
  } catch {
    invalid.add("NEXT_PUBLIC_APP_URL");
  }

  if (canonicalOrigin) {
    if (canonicalOrigin.protocol !== "https:") {
      invalid.add("NEXT_PUBLIC_APP_URL=https");
    }
    if (isPlaceholder(canonicalOrigin.hostname)) {
      invalid.add("NEXT_PUBLIC_APP_URL");
    }
  }

  let configuredOrigins: URL[] = [];
  try {
    configuredOrigins = parseOriginList(env.CSRF_ALLOWED_ORIGINS);
  } catch {
    invalid.add("CSRF_ALLOWED_ORIGINS");
  }

  const hasDistinctConfiguredOrigin = configuredOrigins.some(
    (origin) => origin.origin !== canonicalOrigin?.origin,
  );
  if (!hasDistinctConfiguredOrigin) {
    invalid.add("CSRF_ALLOWED_ORIGINS");
  }

  for (const origin of configuredOrigins) {
    if (origin.protocol !== "https:" || isPlaceholder(origin.hostname)) {
      invalid.add("CSRF_ALLOWED_ORIGINS");
    }
  }

  if (missing.length > 0 || invalid.size > 0) {
    const details = [
      missing.length ? `Missing: ${missing.join(", ")}` : "",
      invalid.size ? `Placeholder or invalid: ${[...invalid].join(", ")}` : "",
    ]
      .filter(Boolean)
      .join("; ");
    throw new Error(`Unsafe production configuration. ${details}`);
  }
}
