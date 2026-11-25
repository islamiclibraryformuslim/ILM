import type { NextRequest } from "next/server";
import { getCsrfAllowedOrigins } from "@/lib/config/env";
import { ForbiddenError } from "@/lib/errors/app-error";

function parseStrictOrigin(value: string): URL {
  let parsed: URL;
  try {
    parsed = new URL(value);
  } catch {
    throw new ForbiddenError("Invalid Origin header");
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
    throw new ForbiddenError("Invalid Origin header");
  }

  return parsed;
}

function normalizeHost(value: string): string | null {
  const normalized = value.trim().toLowerCase();
  if (!normalized || normalized !== normalized.split(/\s/)[0]) {
    return null;
  }
  return normalized;
}

function getAllowedHosts(): Set<string> {
  const hosts = new Set<string>();
  for (const origin of getCsrfAllowedOrigins()) {
    const hostname = origin.hostname.toLowerCase();
    hosts.add(hostname);
    hosts.add(origin.host.toLowerCase());
    if (origin.protocol === "https:") {
      hosts.add(`${hostname}:443`);
    }
    if (origin.protocol === "http:") {
      hosts.add(`${hostname}:80`);
    }
  }
  return hosts;
}

function assertAllowedHost(value: string | null, allowedHosts: Set<string>, message: string): void {
  if (!value) {
    throw new ForbiddenError(message);
  }

  const host = normalizeHost(value);
  if (!host || !allowedHosts.has(host)) {
    throw new ForbiddenError(message);
  }
}

export function requireSameOrigin(request: NextRequest): void {
  const origin = request.headers.get("origin");
  if (!origin) {
    throw new ForbiddenError("Origin header is required for state-changing requests");
  }

  const parsedOrigin = parseStrictOrigin(origin);
  const allowedOrigins = new Set(getCsrfAllowedOrigins().map((item) => item.origin));
  if (!allowedOrigins.has(parsedOrigin.origin)) {
    throw new ForbiddenError("Cross-origin request rejected");
  }

  const allowedHosts = getAllowedHosts();
  let requestHost: string | null = request.headers.get("host");
  if (!requestHost) {
    try {
      requestHost = new URL(request.url).host;
    } catch {
      requestHost = null;
    }
  }
  assertAllowedHost(requestHost, allowedHosts, "Untrusted request host");

  const forwardedHost = request.headers.get("x-forwarded-host");
  if (forwardedHost !== null) {
    const forwardedHosts = forwardedHost
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
    if (forwardedHosts.length === 0) {
      throw new ForbiddenError("Untrusted forwarded host");
    }
    for (const host of forwardedHosts) {
      assertAllowedHost(host, allowedHosts, "Untrusted forwarded host");
    }
  }
}
