import { describe, expect, it } from "vitest";
import { formatTarget, validateDatabaseConfig } from "../../scripts/verify-db-config";

const localConfig = {
  databaseUrl: "postgresql://ilm:strong-password@localhost:5432/ilm?schema=public",
  shadowDatabaseUrl: "postgresql://ilm:strong-password@localhost:5432/ilm_shadow?schema=public",
};

const hostOptions = { inContainer: false };

describe("database configuration preflight", () => {
  it("accepts distinct localhost databases", () => {
    expect(validateDatabaseConfig(localConfig, hostOptions)).toEqual({
      errors: [],
      warnings: [],
    });
  });

  it("reports both missing URLs with safe messages", () => {
    const { errors } = validateDatabaseConfig({}, hostOptions);
    expect(errors.join("\n")).toMatch(/DATABASE_URL is not set/);
    expect(errors.join("\n")).toMatch(/SHADOW_DATABASE_URL is not set/);
  });

  it("rejects identical main and shadow targets", () => {
    const { errors } = validateDatabaseConfig(
      { ...localConfig, shadowDatabaseUrl: localConfig.databaseUrl },
      hostOptions,
    );
    expect(errors.join("\n")).toMatch(/different database names/);
    expect(errors.join("\n")).toMatch(/same database target/);
  });

  it("rejects the same database name on different hosts", () => {
    const { errors } = validateDatabaseConfig(
      {
        databaseUrl: "postgresql://ilm:strong-password@localhost:5432/ilm",
        shadowDatabaseUrl: "postgresql://ilm:strong-password@127.0.0.1:5432/ilm",
      },
      hostOptions,
    );
    expect(errors.join("\n")).toMatch(/different database names/);
  });

  it("rejects placeholder credentials", () => {
    const { errors } = validateDatabaseConfig(
      {
        databaseUrl: "postgresql://ilm:replace_me_with_strong_password@localhost:5432/ilm",
        shadowDatabaseUrl: "postgresql://ilm:replace_me_with_strong_password@localhost:5432/ilm_shadow",
      },
      hostOptions,
    );
    expect(errors.join("\n")).toMatch(/placeholder credentials/);
  });

  it("does not leak credentials in messages", () => {
    const { errors } = validateDatabaseConfig(
      {
        databaseUrl: "postgresql://ilm:supersecret@localhost:5432/ilm",
        shadowDatabaseUrl: "postgresql://ilm:supersecret@localhost:5432/ilm",
      },
      hostOptions,
    );
    expect(errors.join("\n")).not.toContain("supersecret");
  });

  it("warns when host-run URLs use the Docker service hostname", () => {
    const { warnings } = validateDatabaseConfig(
      {
        databaseUrl: "postgresql://ilm:strong-password@postgres:5432/ilm",
        shadowDatabaseUrl: "postgresql://ilm:strong-password@postgres:5432/ilm_shadow",
      },
      hostOptions,
    );
    expect(warnings.join("\n")).toMatch(/postgres.*Docker Compose service name/);
  });

  it("formats targets without credentials", () => {
    expect(formatTarget({ host: "localhost", port: "5432", database: "ilm" })).toBe(
      "localhost:5432/ilm",
    );
  });
});
