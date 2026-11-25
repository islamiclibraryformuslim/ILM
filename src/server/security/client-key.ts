import { createHash } from "node:crypto";
import { isIP } from "node:net";
import { env } from "@/lib/config/env";

function getTrustedForwardedIp(request: Request): string | undefined {
  const forwardedFor = request.headers.get("x-forwarded-for");
  if (!forwardedFor) {
    return undefined;
  }

  const candidates = forwardedFor
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

  for (let index = candidates.length - 1; index >= 0; index -= 1) {
    if (isIP(candidates[index])) {
      return candidates[index];
    }
  }

  return undefined;
}

export function getClientKey(request: Request, scope: string): string {
  const forwardedFor = env.TRUST_PROXY === "true" ? getTrustedForwardedIp(request) : undefined;
  const fingerprint = forwardedFor ?? "local";
  const hash = createHash("sha256").update(fingerprint).digest("hex").slice(0, 32);
  return `${scope}:${hash}`;
}
