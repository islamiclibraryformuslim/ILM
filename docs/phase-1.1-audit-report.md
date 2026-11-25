# Phase 1.1 — Foundation Audit and Git Baseline Report

Date: 2026-11-25  
Scope: foundation verification, repository hygiene, security review, and baseline preparation only. No Phase 2 implementation was started.

## Executive summary

The Phase 1 foundation is substantially implemented and mostly verifiable locally: Prisma validation/generation, migration/schema parity, typecheck, lint, unit/integration tests, production build, E2E tests, CSP nonce behavior, and the production dependency audit passed in this environment.

The repository is **not yet ready for a clean, CI-green, production-reliable baseline commit**. There is no Git `HEAD`, all 135 candidate files are untracked, the documented CI configuration fails a test because of an origin mismatch, Docker Compose would fail production fail-fast checks, `dotenv` is imported by runtime code but declared as a dev dependency, and several security controls are present but not fully wired into real flows.

No secrets were exposed in this report. Found credentials or test-only values are masked.

Status update as of Phase 1.2 checkpoint (2026‑11‑25): The Phase 1.2 security checkpoint `e446503` added 24 files addressing login‑abuse protection, account‑status enforcement, origin/host validation, environment hardening, Docker/runtime hardening, and new unit/security tests. Several previously outstanding findings (e.g., CI origin mismatch, Docker Compose env requirements, dotenv dependency) are now resolved or mitigated by the checkpoint, though certain verification gaps (Docker runtime, PostgreSQL integration, full CI green, real proxy behavior) remain open as classified B/C in the closure audit. The checkpoint does not retroactively green any P0/P1 items from the original audit but provides a new baseline for subsequent verification.

## Repository structure

Current Git state:

| Item | Finding |
|---|---|
| Branch | `main` |
| `HEAD` | Missing; no commits |
| Committed files | `0` |
| Files in index | `135` |
| Untracked files | `1` — this audit report |
| Remote | Configured, but no push was performed |
| Git hooks/default config | No project-specific hooks found |

Top-level candidate/index groups:

| Path | Files |
|---|---:|
| `src/` | 84 |
| `docs/` | 18 |
| `tests/` | 10 |
| `prisma/` | 4 |
| `public/` | 2 |
| Root config files | 15 |
| `.github/workflows/ci.yml` | 1 |
| `Dockerfile`, `docker-compose.yml` | 2 |

Notable root files: `.gitignore`, `.dockerignore`, `.env.example`, `package.json`, `package-lock.json`, `next.config.ts`, `tsconfig.json`, `next-env.d.ts`, `eslint.config.mjs`, `postcss.config.mjs`, `vitest.config.ts`, `playwright.config.ts`, `prisma.config.ts`, `README.md`.

## Verified checks and results

All commands were executed from the repository root. Database-backed checks used a temporary local PostgreSQL instance with masked development credentials outside the repository.

| Check | Result | Notes |
|---|---|---|
| `git status`, `git ls-files`, `git rev-parse HEAD` | Passed as inspection | No `HEAD`; 0 committed files; 135 files in index; 1 untracked audit report |
| `.gitignore` / `git check-ignore` | Passed | `.env*`, `node_modules/`, `.next/`, `src/generated/`, `test-results/`, `*.tsbuildinfo` ignored; `.env.example` remains visible |
| Secret pattern scan | Passed | No private keys, provider API keys, hardcoded production credentials, or `dev_only` values found in candidate repo files |
| Staged-file hygiene scan | Passed | `git diff --cached --check` clean; no sensitive files staged except explicitly allowed `.env.example` placeholder file |
| `npm run prisma:validate` | Passed | Schema valid |
| `npm run prisma:generate` | Passed | Client generated into ignored `src/generated/prisma` |
| `npm run db:verify` | Passed | Migration history and schema in sync; output: “No difference detected” |
| `npx prisma migrate status` with shadow URL | Passed | “Database schema is up to date” |
| `npx prisma migrate status` without `SHADOW_DATABASE_URL` | Failed | `P1013`: `datasource.shadowDatabaseUrl` must not be empty |
| `npm run prisma:seed` twice | Passed | Both runs completed; idempotent upserts converged on the existing DB |
| `npm run typecheck` | Passed | No errors |
| `npm run lint` | Passed | No errors or warnings |
| `npm run test` with `DATABASE_URL` | Passed | 9 files, 35 tests |
| `npm run test` without `DATABASE_URL` | Passed with skips | 8 files passed, 1 skipped; 33 tests passed, 2 skipped |
| `npm run test` with documented CI env values | Failed | `tests/security/same-origin.test.ts`: 1 failed, 34 passed |
| `npm run build` with production-like env | Passed | 27 routes generated |
| `npm run test:e2e` | Passed | 18 tests across Chromium, tablet-768, mobile-390 |
| `npm audit --omit=dev --audit-level=high` | Passed | 0 vulnerabilities |
| Runtime CSP header check, development | Passed | Per-request nonce, `strict-dynamic`; dev-only `unsafe-eval` and style `unsafe-inline` present |
| Runtime CSP header check, production | Passed | Per-request nonce, `strict-dynamic`; no script `unsafe-inline`, no `unsafe-eval`, no style `unsafe-inline`; `upgrade-insecure-requests` present |
| Docker Compose production startup | Not executed | Static review shows required env vars are missing, so fail-fast would trigger |
| Backup/restore drill | Not executed | Out of scope |
| Penetration test | Not executed | Out of scope |

## Unverified or unsupported claims

| Claim / document | Status | Evidence |
|---|---|---|
| “CI pipeline passes” | **Contradicted** | Direct simulation with the workflow’s `NEXT_PUBLIC_APP_URL` and `CSRF_ALLOWED_ORIGINS` fails `tests/security/same-origin.test.ts:12` |
| “Seed cannot run without DB” in older docs | Superseded | Seed ran successfully twice in this audit |
| “Clean-DB migration and seed are reproducible from repo alone” | Unverified | Archived docs rely on an external temporary DB; no committed local DB bootstrap/shadow DB automation exists |
| “PostgreSQL FTS + trigram search implemented” | Unsupported | `docs/architecture/system-architecture.md:103`; actual search is demo in-memory data in `src/modules/search/search.service.ts` |
| “Repositories are the only layer that constructs Prisma queries” | Unsupported | `docs/architecture/module-boundaries.md:34`; routes, auth, and security helpers call Prisma directly |
| “Pagination for all collection queries” | Unsupported | `docs/architecture/system-architecture.md:128`; not implemented |
| “Audit logging is implemented” | Partial | Helpers exist in `src/server/security/audit.ts`, but no route/Auth.js call sites write audit rows |
| “CSP unsafe-inline remains / nonce pending” in security docs | Stale | Runtime checks confirm nonce CSP is active |
| “Rate-After header” in implementation report | Incorrect | Code sets standard `Retry-After` in `src/lib/api/response.ts:26` |
| Stale role names/helpers in access-control docs | Stale | Docs name `moderator`, `finance_team`, `requireSession`; code uses different roles and `requireApiPermission` |
| Data dictionary/ERD fields and models | Stale | Several documented models/fields do not exist in `prisma/schema.prisma` |
| Full UI translations, email/password reset delivery, payments, upload pipeline | Not implemented | Consistently marked partial/not implemented; no verification evidence needed |

## Security findings

Severity reflects foundation/launch risk, not an active exploit demonstration.

### High

| ID | Finding | Evidence | Recommended action |
|---|---|---|---|
| H1 | Authentication endpoints have no rate limiting or lockout. `/api/auth/[...nextauth]` only exports Auth.js handlers; the limiter is used by `/api/v1` routes. | `src/app/api/auth/[...nextauth]/route.ts:1-3`, `src/server/security/rate-limit.ts:132-135` | Add per-IP and per-email limits, temporary backoff/lockout, and failed/successful sign-in audit events before exposing login publicly. |
| H2 | Page-level guards do not check `isActive` or `isSuspended`; API guards do. A suspended admin can retain page access until JWT expiry. | `src/server/security/require-user.ts:6-28`, `src/server/security/authorization.ts:39` | Reuse `getApiActor`/`requireApiActor` logic in page guards or add the same status checks. |
| H3 | CI workflow would fail before E2E because its canonical origin excludes `http://localhost:3000`, which the same-origin unit test expects. | `.github/workflows/ci.yml:44-45`, `tests/security/same-origin.test.ts:6-12`, `src/server/security/same-origin.ts:19-21` | Align CI env with the test fixture or make the test derive its allowed origin from env. |
| H4 | Docker Compose starts the app with `NODE_ENV=production` but omits `TRUST_PROXY`, `CSRF_ALLOWED_ORIGINS`, and `RATE_LIMIT_BACKEND=postgres`, all required by fail-fast. | `Dockerfile:21`, `docker-compose.yml:26-31`, `src/lib/config/env.ts:61-64` | Add required env vars and a canonical production app URL to Compose/deployment docs. |
| H5 | `dotenv/config` is imported by runtime code but `dotenv` is a dev dependency; `npm ci --omit=dev` would break. Current Dockerfile masks this by copying full `node_modules`. | `src/lib/db/prisma.ts:1`, `package.json:48`, `Dockerfile:8,25` | Move `dotenv` to runtime dependencies or remove it from runtime import path. |
| H6 | Host/canonical-origin trust is incomplete. `AUTH_TRUST_HOST` defaults to true and production validation only checks presence; no canonical `AUTH_URL`/host allowlist is enforced. | `src/lib/config/env.ts:7,53-70`, `src/lib/auth/auth.ts:10`, `docker-compose.yml:29` | Require canonical `AUTH_URL`, set `AUTH_TRUST_HOST=false` unless behind a sanitizing proxy, and reject unknown `Host` headers at the edge. |

### Medium

| ID | Finding | Evidence | Recommended action |
|---|---|---|---|
| M1 | Rate-limit identity can be globally shared or spoofed. With `TRUST_PROXY=false`, all clients use the same key; with `true`, unsanitized `X-Forwarded-For` is accepted. | `src/server/security/client-key.ts:5-10`, `src/lib/config/env.ts:8,61-64` | Use authenticated actor ID plus a sanitized trusted proxy IP; configure known proxy hop count. |
| M2 | Audit helpers exist but are not wired into sign-in, sign-out, registration, permission denials, corrections, role changes, or publishing routes. | `src/server/security/audit.ts:36-75`, `src/server/services/audit.service.ts:19-27`, route scan | Wire append-only audit writes into real flows and add tests. |
| M3 | Registration reveals whether an email exists and has no email verification. | `src/app/api/v1/auth/register/route.ts:24-27` | Return a generic response and add verification before privileged use. |
| M4 | `evidenceUrl` uses `z.url()`, which can accept non-HTTP(S) schemes. | `src/server/validators/correction.ts:8` | Restrict to `https:` (and optional host allowlist); validate again at render time. |
| M5 | Auth accepts up to 128 characters while bcrypt truncates at 72 bytes. | `src/server/validators/auth.ts:5`, `src/modules/auth/password.ts:1-10` | Enforce a 72-byte maximum or prehash; consider Argon2id. |
| M6 | CSP is excluded from `/api` responses, including Auth.js-rendered pages under `/api/auth/*`. | `src/proxy.ts:31-41`, `next.config.ts:19-21` | Add CSP to those responses or move auth pages under the protected matcher. |
| M7 | Multiple docs conflict with implemented code, which could mislead reviewers/operators. | `docs/security/security-policy.md:13,26,27,39`, `docs/security/threat-model.md:11-12`, `docs/architecture/*`, `docs/database/*`, `docs/implementation-report.md:41` | Correct stale docs before baseline commit or mark them historical. |
| M8 | Schema constraints allow lifecycle/provenance ambiguity: role reissue after revocation is blocked by global unique `(userId, roleId)`; nullable `sourceId`/`edition` weakens variant uniqueness; multiple “canonical/current” rows are possible; no CHECK constraints. | `prisma/schema.prisma:177-183,301,318,530-537`, migration SQL | Add partial unique indexes/checks before content ingestion. |
| M9 | Test coverage gaps: no tests for registration/corrections routes, Zod validators, `Retry-After`, production fail-fast, seed/migration behavior, repository/publishing services, admin flows, or DB-backed search. | `vitest.config.ts:15`, route/test scan | Add targeted tests before Phase 2. |
| M10 | Production image copies full dev `node_modules`, including Vitest/Playwright tooling. | `Dockerfile:8,10,25` | Use production-only install and separate build deps. |
| M11 | `SHADOW_DATABASE_URL` is required by `prisma.config.ts` and `db:verify` but absent from `.env.example`; `migrate status` fails without it. | `prisma.config.ts:10-13`, `.env.example:1-9`, `package.json:25` | Document the variable and provide a local shadow DB workflow. |
| M12 | Node/PostgreSQL/toolchain versions drift across `package.json`, CI, Docker, and deployment docs. | `package.json:7`, `.github/workflows/ci.yml:13,51`, `Dockerfile:2,18`, `docker-compose.yml:4`, `docs/deployment/deployment-guide.md:5-6` | Pin one supported Node and PostgreSQL version set. |

### Low

| ID | Finding | Evidence | Recommended action |
|---|---|---|---|
| L1 | JSON-LD is built from static data today, but dynamic content containing `</script>` would break out. | `src/components/content/FaqSection.tsx:48-56,78` | Escape `<`, `>`, U+2028, U+2029 before JSON string injection. |
| L2 | Audit IP/UA hashes use plain SHA-256 and DB rows are mutable by ordinary clients. | `src/server/security/audit.ts:31-34`, `prisma/schema.prisma:683-695` | Use keyed HMAC and append-only roles/storage for production. |
| L3 | Service APIs accept caller-supplied actor IDs/roles. No current route abuses this, but future callers could spoof attribution. | `src/server/services/publishing.service.ts:8-13,42-47`, `src/server/services/audit.service.ts:22-26` | Derive/verify actor identity inside services. |
| L4 | CI uses mutable action tags instead of commit SHAs; npm install-script allowlist omits `fsevents`; unexplained `effect` override exists. | `.github/workflows/ci.yml:12-13`, `package.json:58-65`, `package-lock.json` | Pin SHAs, document/verify allowlist and override. |
| L5 | E2E tests use `networkidle`, retries in CI, and duplicate “390px” tests across all three projects because `test.use` overrides viewport. | `playwright.config.ts:9,15-28`, `tests/e2e/home.spec.ts:61-62` | Use explicit readiness waits and scope viewport tests to one project. |
| L6 | Conditional Postgres tests skip on env var presence, not connectivity. | `tests/integration/postgres-rate-limit.test.ts:6` | Probe DB connectivity before running. |
| L7 | Empty-string DSN fallbacks can obscure misconfiguration. | `prisma.config.ts:11-12`, `src/lib/db/prisma.ts:11` | Fail fast with explicit messages instead of empty fallback. |

### Controls that appear correctly implemented

- No hardcoded production secrets found; `.env.example` contains placeholders only.
- Production fail-fast rejects missing/placeholder database, auth, origin, proxy, and rate-limit configuration: `src/lib/config/env.ts:53-80`, `src/instrumentation.ts:3-6`.
- Session cookies are httpOnly, same-site Lax, secure in production, path-scoped, and time-bounded: `src/lib/auth/auth.ts:12-26`.
- API authorization wrapper re-reads user status and lifecycle-aware role assignments: `src/server/security/authorization.ts:15-66`.
- RBAC denies unknown roles/permissions: `src/modules/auth/rbac.ts:79-96`.
- Same-origin/CSRF check uses an exact allowlist and fails closed on missing/invalid Origin: `src/server/security/same-origin.ts:5-22`.
- Zod validation is present on exposed API inputs.
- Prisma parameterized queries are used; the only raw SQL uses a tagged template with bound parameters: `src/server/security/rate-limit.ts:73-103`.
- Generic 500 responses and recursive sensitive-key redaction reduce unsafe logging: `src/lib/api/response.ts:45-62`, `src/lib/logging/logger.ts:3-20`.
- CSP nonce, `strict-dynamic`, `base-uri`, `object-src`, `frame-ancestors`, and `form-action` are implemented and runtime-verified: `src/proxy.ts:5-28`.
- No upload endpoint or user-controlled `dangerouslySetInnerHTML` sink is exposed; redirects are fixed internal paths.
- Seed data is demonstration-only and contains no Quranic, Hadith, tafsir, grade, or real translation content.

## Git hygiene findings

- `.gitignore` correctly excludes environment files, build output, dependencies, generated Prisma client, reports, logs, DB dumps, keys, and temp files.
- `.env.example` is intentionally re-included and appears as an untracked candidate file; no real `.env` exists in the repository.
- Generated artifacts are ignored and were not staged.
- Index state changed during the audit: 135 safe candidate files are staged; this audit report remains untracked. The staged set matches the proposed staging plan and contains no sensitive files.
- No destructive Git operations were performed: no `reset --hard`, `clean`, force push, or commit.
- No secrets were printed or modified.
- The remote is configured, but nothing was pushed.

## Proposed staging plan

Observed index state: 135 safe candidate files are already staged and pass `git diff --cached --check`; this audit report is untracked. No additional staging or commit was performed during this audit.

Do not commit until the blockers and documentation corrections are reviewed and you explicitly approve a baseline commit.

Currently staged / recommended staging groups:

| Group | Action |
|---|---|
| Root config | Stage `.gitignore`, `.dockerignore`, `.env.example`, `package.json`, `package-lock.json`, `next.config.ts`, `tsconfig.json`, `next-env.d.ts`, `eslint.config.mjs`, `postcss.config.mjs`, `vitest.config.ts`, `playwright.config.ts`, `prisma.config.ts`, `README.md` |
| CI/Docker | Stage `.github/workflows/ci.yml`, `Dockerfile`, `docker-compose.yml` |
| Prisma | Stage `prisma/schema.prisma`, `prisma/seed.ts`, `prisma/migrations/0001_init/migration.sql`, `prisma/migrations/migration_lock.toml` |
| Source | Stage all files under `src/` |
| Tests | Stage all files under `tests/` |
| Docs | Stage all files under `docs/`, including this audit report |
| Public assets | Stage `public/.gitkeep`, `public/og-image.svg` |

Excluded from staging:

| Path / pattern | Reason |
|---|---|
| `.env`, `.env.*` except `.env.example` | Secrets/config must never be committed |
| `node_modules/` | Installed dependencies |
| `.next/`, `out/`, `build/`, `coverage/` | Build/test output |
| `src/generated/` | Generated Prisma client |
| `test-results/`, `playwright-report/` | Test artifacts |
| `*.tsbuildinfo`, `*.log`, `tmp/`, `temp/`, `*.tmp` | Generated/temp files |
| `*.pem`, `*.key`, `*.p12`, `*.pfx`, `credentials*.json`, `*.db`, `*.sqlite*`, `*.backup`, `*.dump` | Sensitive/private artifacts |

## Remaining risks

- A baseline commit made now would encode a CI failure and a Docker production startup failure.
- Suspended users can still access protected pages until JWT expiry.
- Login endpoints are exposed to brute-force/credential-stuffing without rate limiting or lockout.
- Audit logging is structurally present but not operationally wired.
- Several architecture/security/database documents are stale and conflict with implementation.
- No production deployment, backup/restore drill, penetration test, or editorial sign-off has been performed.
- No licensed religious content exists; the repository is a foundation, not a publishable library.
- Local verification depends on an external temporary PostgreSQL setup that is not committed as reproducible automation.

## Recommended next phase

Before any Phase 2 work, complete a short Phase 1.2 hardening pass:

1. Fix CI origin mismatch so `.github/workflows/ci.yml` and `tests/security/same-origin.test.ts` agree; rerun full CI.
2. Add `SHADOW_DATABASE_URL`, `TRUST_PROXY`, `CSRF_ALLOWED_ORIGINS`, and `RATE_LIMIT_BACKEND` to local/deployment configuration; verify Docker Compose startup with production-like config.
3. Move `dotenv` to runtime dependencies or remove it from runtime imports.
4. Add authentication rate limiting/lockout and status checks to page guards.
5. Wire admin/session/review audit writes into real flows and add tests.
6. Correct stale documentation and the `Rate-After` → `Retry-After` wording.
7. After you approve the staged file list, create the first baseline commit explicitly.

Only after the baseline commit and CI are green should CMS development, content ingestion, deployment, payments, or unrelated improvements begin.

## Baseline readiness decision

**Not ready yet for a clean production/CI baseline.** The index already contains a safe candidate file set, but a snapshot commit today would preserve known blocking defects. The repository is ready for baseline review and explicit commit approval, not for an unattended baseline commit or push.
