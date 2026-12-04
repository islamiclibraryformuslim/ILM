import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import "dotenv/config";

export type DatabaseTarget = {
  host: string;
  port: string;
  database: string;
};

export type DatabaseConfig = {
  databaseUrl?: string;
  shadowDatabaseUrl?: string;
};

export type ValidationOptions = {
  inContainer?: boolean;
};

export type ValidationResult = {
  errors: string[];
  warnings: string[];
};

const PLACEHOLDER_PATTERN = /(replace[_-]?me|change[_-]?me|your[_-]?password|placeholder)/i;

function decode(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

function parseDatabaseUrl(
  name: string,
  raw: string | undefined,
  errors: string[],
): { url: URL; target: DatabaseTarget } | null {
  if (!raw || raw.trim() === "") {
    errors.push(`${name} is not set. Add it to .env (see .env.example).`);
    return null;
  }

  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    errors.push(`${name} is not a valid URL. Use a postgresql:// connection string.`);
    return null;
  }

  if (url.protocol !== "postgresql:" && url.protocol !== "postgres:") {
    errors.push(`${name} must use the postgresql:// scheme.`);
    return null;
  }

  const database = decode(url.pathname.replace(/^\//, ""));
  if (!database) {
    errors.push(`${name} is missing a database name in its path.`);
    return null;
  }

  const username = decode(url.username);
  const password = decode(url.password);

  if (!username) {
    errors.push(`${name} is missing a database user.`);
  }
  if (!password) {
    errors.push(`${name} is missing a database password.`);
  } else if (PLACEHOLDER_PATTERN.test(username) || PLACEHOLDER_PATTERN.test(password)) {
    errors.push(`${name} still contains placeholder credentials. Replace them in .env.`);
  }

  return {
    url,
    target: {
      host: url.hostname.toLowerCase(),
      port: url.port || "5432",
      database,
    },
  };
}

export function formatTarget(target: DatabaseTarget): string {
  return `${target.host}:${target.port}/${target.database}`;
}

function isRunningInContainer(): boolean {
  return existsSync("/.dockerenv") || Boolean(process.env.DOCKER_CONTAINER);
}

export function validateDatabaseConfig(
  config: DatabaseConfig,
  options: ValidationOptions = {},
): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  const inContainer = options.inContainer ?? isRunningInContainer();

  const main = parseDatabaseUrl("DATABASE_URL", config.databaseUrl, errors);
  const shadow = parseDatabaseUrl("SHADOW_DATABASE_URL", config.shadowDatabaseUrl, errors);

  if (main && shadow) {
    if (main.target.database.toLowerCase() === shadow.target.database.toLowerCase()) {
      errors.push(
        "DATABASE_URL and SHADOW_DATABASE_URL must use different database names (for example ilm and ilm_shadow).",
      );
    }
    if (formatTarget(main.target) === formatTarget(shadow.target)) {
      errors.push(
        "DATABASE_URL and SHADOW_DATABASE_URL point to the same database target. Prisma requires a separate shadow database.",
      );
    }
  }

  if (!inContainer) {
    for (const [name, parsed] of [
      ["DATABASE_URL", main],
      ["SHADOW_DATABASE_URL", shadow],
    ] as const) {
      if (parsed?.target.host === "postgres") {
        warnings.push(
          `${name} uses host "postgres", which is the Docker Compose service name. When running Prisma from the Windows host, use "localhost" instead.`,
        );
      }
    }
  }

  return { errors, warnings };
}

export function runCli(env: NodeJS.ProcessEnv = process.env): number {
  const { errors, warnings } = validateDatabaseConfig({
    databaseUrl: env.DATABASE_URL,
    shadowDatabaseUrl: env.SHADOW_DATABASE_URL,
  });

  for (const warning of warnings) {
    console.warn(`Database config warning: ${warning}`);
  }

  if (errors.length > 0) {
    console.error("Database configuration check failed:");
    for (const error of errors) {
      console.error(`- ${error}`);
    }
    console.error(
      "Fix .env before running db:verify. See .env.example and docs/deployment/deployment-guide.md.",
    );
    return 1;
  }

  console.log("Database configuration check passed.");
  return 0;
}

const invokedPath = process.argv[1] ? pathToFileURL(resolve(process.argv[1])).href : "";
if (import.meta.url === invokedPath) {
  process.exitCode = runCli();
}
