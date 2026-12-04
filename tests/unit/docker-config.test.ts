import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

function readProjectFile(path: string): string {
  return readFileSync(resolve(process.cwd(), path), "utf8");
}

const dockerfile = readProjectFile("Dockerfile");
const compose = readProjectFile("docker-compose.yml");
const envExample = readProjectFile(".env.example");
const packageJson = JSON.parse(readProjectFile("package.json")) as {
  dependencies: Record<string, string>;
  devDependencies: Record<string, string>;
};

describe("production docker configuration", () => {
  it("uses the documented Node version and a non-root runtime", () => {
    expect(dockerfile).toContain("FROM node:22-alpine AS builder");
    expect(dockerfile).toContain("FROM node:22-alpine AS runner");
    expect(dockerfile).toContain("USER node");
    expect(dockerfile).toContain("RUN chown -R node:node /app");
    expect(dockerfile).not.toMatch(/^USER root$/m);
  });

  it("installs production-only runtime dependencies and starts Next directly", () => {
    expect(dockerfile).toContain("npm ci --omit=dev");
    expect(dockerfile).toContain('CMD ["node", "node_modules/next/dist/bin/next", "start"]');
    expect(dockerfile).not.toContain('CMD ["npm", "start"]');
    expect(dockerfile).not.toContain("COPY --from=builder /app/prisma ./prisma");
    expect(dockerfile).not.toContain("COPY --from=builder /app/src ./src");
  });

  it("passes the canonical public URL as a build argument", () => {
    expect(dockerfile).toContain("ARG NEXT_PUBLIC_APP_URL");
    expect(dockerfile).toContain("ENV NEXT_PUBLIC_APP_URL=${NEXT_PUBLIC_APP_URL}");
    expect(compose).toContain("NEXT_PUBLIC_APP_URL: ${NEXT_PUBLIC_APP_URL:?NEXT_PUBLIC_APP_URL is required}");
  });

  it("passes every production fail-fast variable to the app container", () => {
    const appSection = compose.slice(compose.indexOf("  app:"));
    for (const variable of [
      "DATABASE_URL",
      "AUTH_SECRET",
      "AUTH_TRUST_HOST",
      "TRUST_PROXY",
      "NEXT_PUBLIC_APP_URL",
      "CSRF_ALLOWED_ORIGINS",
      "RATE_LIMIT_BACKEND: postgres",
    ]) {
      expect(appSection).toContain(variable);
    }
  });

  it("bounds published ports, forwards signals, and defines an app healthcheck", () => {
    expect(compose).toContain('"127.0.0.1:${POSTGRES_PORT:-5432}:5432"');
    expect(compose).toContain('"127.0.0.1:${APP_PORT:-3000}:3000"');
    expect(compose).toContain("stop_grace_period: 30s");
    expect(compose).toContain("init: true");
    expect(compose).toContain("/api/v1/health");
    expect(dockerfile).toContain("STOPSIGNAL SIGTERM");
  });

  it("provides host-run example values and a separate Docker database override", () => {
    expect(envExample).toContain('POSTGRES_PASSWORD="replace_me_with_strong_password"');
    expect(envExample).toContain("@localhost:5432/ilm");
    expect(envExample).toContain("@localhost:5432/ilm_shadow");
    expect(envExample).toContain('TRUST_PROXY="false"');
    expect(envExample).toContain('RATE_LIMIT_BACKEND="postgres"');
    expect(envExample).toContain('NEXT_PUBLIC_APP_URL="https://ilm.local.test"');
    expect(compose).toContain("${DOCKER_DATABASE_URL:-");
    expect(compose).toContain("@postgres:5432/${POSTGRES_DB:-ilm}");
  });

  it("classifies dotenv as a runtime dependency", () => {
    expect(packageJson.dependencies.dotenv).toBe("18.0.10");
    expect(packageJson.devDependencies.dotenv).toBeUndefined();
  });
});
