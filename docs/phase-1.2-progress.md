# Phase 1.2 Progress

## Batch 1 — CI Origin Mismatch Remediation

Status: **Verified**

Date: 2026-11-25

Scope: CI origin mismatch only. No other Phase 1.2 batch was started or marked complete.

### Verification evidence

| Check | Result |
|---|---|
| Affected test with CI canonical origin values | Passed: 4 tests |
| Affected test with default local values | Passed: 4 tests |
| Full unit/integration suite with CI canonical origin values | Passed: 34 tests, 2 skipped |
| Full unit/integration suite with default local values | Passed: 34 tests, 2 skipped |
| `npm run typecheck` | Passed |
| `npm run lint` | Passed |

Batch 1 is verified locally and under simulation of the CI origin configuration. No CI run was triggered from this workspace.

## Batch 2 — Login Abuse Protection

Status: **Verified with documented database-test limitation**

Date: 2026-11-25

Scope: Login rate limiting, source/account abuse detection, privacy-preserving identity keys, generic failure behavior, bounded temporary restrictions, and deterministic regression tests. No other Phase 1.2 batch was started or marked complete.

### Threat model and design

| Threat | Mitigation |
|---|---|
| Password brute-force | Account failure limiter: 5 attempts per 15-minute fixed window. |
| Credential stuffing | Source attempt limiter: 300 attempts per 15-minute fixed window. |
| Repeated failures against one account | Account-keyed counter resets after successful authentication and expires automatically. |
| Many accounts from one source | Source-keyed counter applies across all login attempts from that source. |
| One account from changing sources | Account-keyed counter is independent of source identity. |
| Distributed attacks | Account-level protection remains effective per account; broad distributed credential-stuffing across many accounts and sources remains partially mitigated. |
| IP spoofing | Forwarded headers are ignored unless `TRUST_PROXY=true`; source identity comes from `getClientKey`. |
| Account enumeration | All failed paths return `null` to Auth.js, producing the existing generic UI error. Unknown, invalid, restricted, and rate-limited paths perform an equivalent dummy verification. |
| Legitimate user disruption | No account status mutation or permanent lockout; restrictions are bounded 15-minute windows. Successful login clears the relevant account failure counter. |
| Bypass via malformed input | Both account and source counters are consumed before schema validation. |
| Privacy leakage | Account identity is HMAC-SHA256 of normalized email using `AUTH_SECRET`; source identity is HMAC-SHA256 of the existing hashed client key. Raw email, IP, password, and token values are not logged. |

Implementation is server-side in the Auth.js `Credentials.authorize` path via `authorizeLoginCredentials`. Existing `RateLimiter` infrastructure is reused and extended with `reset` for in-memory and Postgres implementations. No database schema change, new dependency, proxy/CI/Docker change, or authentication redesign was introduced.

### Verification evidence

| Check | Result |
|---|---|
| Targeted login/rate-limit tests | Passed: 3 files passed, 1 skipped; 16 tests passed, 3 skipped |
| Full unit/integration suite with default local values | Passed: 10 files passed, 1 skipped; 47 tests passed, 3 skipped |
| Full unit/integration suite with CI canonical origin values | Passed: 10 files passed, 1 skipped; 47 tests passed, 3 skipped |
| `npm run typecheck` | Passed |
| `npm run lint` | Passed |
| `npm run build` | Passed: 27 routes generated |
| `npm run prisma:validate` | Passed |
| Postgres limiter integration tests | Skipped locally because `DATABASE_URL` is absent; no Docker or local PostgreSQL binaries are available in this workspace |

Batch 2 is verified in the available local environment. The Postgres-backed path uses the existing tested limiter plus a new `reset` integration test, but that test could not be executed here without a database. Production must set `RATE_LIMIT_BACKEND=postgres` for cross-instance enforcement and must set `TRUST_PROXY=true` only behind a sanitizing proxy.

## Batch 3 — Suspended User Enforcement

Status: **Verified in available environment**

Date: 2026-11-25

Scope: Suspended/inactive account enforcement for protected pages, APIs, administrative access, and existing JWT sessions. No Batch 4 work was started.

### Findings

| Entry point | Finding |
|---|---|
| `User` model | Uses existing `isActive` and `isSuspended` booleans; no user-status enum and no schema change needed. |
| Login | Batch 2 already blocks suspended/inactive credentials at sign-in with a generic failure. |
| Auth.js session/JWT | Roles and user identity are copied into the token at sign-in and are not refreshed by Auth.js; session roles can become stale. |
| Page guards | `requireUser` and `requireUserWithFreshRoles` previously checked only the JWT user id and refreshed roles, not account status, so suspended/inactive users with live JWTs could reach `/dashboard` and `/admin`. |
| API wrappers | `getApiActor` already checked status and fresh roles; it now shares the same resolver used by page guards. |
| Admin access | `/admin` combines the page guard with `USER_MANAGE` permission checks; active admins remain allowed, suspended/inactive admins are denied generically. |
| Server actions | None exist in the codebase. |
| Proxy/middleware | `src/proxy.ts` is CSP/locale only and excludes `/api`; status enforcement is server-side at page and API boundaries. |
| Status mutation workflows | No user-management route, server action, or admin page can suspend/reactivate accounts yet. |

### Enforcement behavior

| Account state | Protected pages | Protected APIs | Admin pages/permissions | Existing sessions |
|---|---|---|---|---|
| Active | Allowed with database-current identity and roles | Allowed with database-current roles and permissions | Allowed only with fresh required permission | Revalidated on every protected request |
| Suspended | Redirected to `/login` | `401 Unauthorized` | Denied before permission checks | Denied on next protected request without changing login rate limiting |
| Inactive/disabled | Redirected to `/login` | `401 Unauthorized` | Denied before permission checks | Denied on next protected request |
| Unauthenticated | Redirected to `/login` | `401 Unauthorized` | Denied | Not applicable |
| Authenticated without required role | Page allowed; admin link/permission-gated page denied | `403 Forbidden` where route requires permission | Denied by existing RBAC | Revalidated against database roles |

`resolveActiveActor` in `src/server/security/account-status.ts` is the centralized status and fresh-role resolver. `resolvePageActor`, `requireUser`, and `requireUserWithFreshRoles` use it for all protected pages. `getApiActor`, `requireApiActor`, `requireApiPermission`, and `requireApiRole` use it for all protected APIs. Authentication remains in Auth.js; status and RBAC remain separate authorization concerns. Denials use the existing generic `/login` redirect and `401`/`403` API responses, without revealing account status.

### Verification evidence

| Check | Result |
|---|---|
| Targeted account-status, login-protection, and RBAC tests | Passed: 3 files; 26 tests |
| Full unit/integration suite with default local values | Passed: 11 files passed, 1 skipped; 57 tests passed, 3 skipped |
| Full unit/integration suite with CI canonical origin values | Passed: 11 files passed, 1 skipped; 57 tests passed, 3 skipped |
| `npm run typecheck` | Passed |
| `npm run lint` | Passed |
| `npm run build` | Passed: 27 routes generated |
| `npm run prisma:validate` | Passed |
| Postgres limiter integration tests | Skipped locally because `DATABASE_URL` is absent; no Docker or local PostgreSQL binaries are available in this workspace |

Batch 3 is verified in the available local environment. No schema change, login rate limiting change, canonical host/proxy trust change, Docker/production configuration change, CI modification, dependency addition, commit, push, branch change, reset, or clean was performed.

### Remaining limitations

- Auth.js JWT/session `roles` values can still be stale; protected code must use the centralized actors instead of `session.user.roles` for authorization.
- Existing cookies are not actively invalidated when status changes; access is denied on the next protected server request through database revalidation.
- There is still no admin workflow or API to suspend/reactivate users, so status changes must currently be made directly in the database.
- `isActive` and `isSuspended` are independent booleans; contradictory values are treated as denied because suspension or inactivity blocks access.
- No database-backed integration test was run for the new resolver because no local PostgreSQL environment is available; resolver behavior is covered with injected deterministic tests.

## Batch 4 — Production Docker & Configuration Hardening

Status: **Not fully verified — Docker build/container execution unavailable locally**

Date: 2026-11-25

Scope: Dockerfile, Compose, env example, runtime dependency classification, deployment documentation, and deterministic config/env tests. No Batch 5 work was started.

### Findings and root cause

| Finding | Evidence and impact |
|---|---|
| Compose omitted required production variables | `NODE_ENV=production` plus `assertProductionSecrets()` requires explicit `TRUST_PROXY`, `CSRF_ALLOWED_ORIGINS`, and `RATE_LIMIT_BACKEND=postgres`; Compose supplied none of them. Startup would fail before serving requests. |
| Localhost defaults were not production-valid | `NEXT_PUBLIC_APP_URL=http://localhost:3000` is treated as a placeholder by `env.ts`; `DATABASE_URL` using `localhost` inside the app container points to the app, not the `postgres` service. |
| `NEXT_PUBLIC_APP_URL` was runtime-only in Compose | Next inlines `NEXT_PUBLIC_*` at build time; the old Dockerfile had no build argument, freezing localhost into built assets. |
| Runtime image was not production-minimal | Root user, full dev `node_modules`, tests/lint/Playwright/Prisma CLI artifacts, migrations and source tree copied into runtime, and npm as PID 1. |
| Runtime dependency misclassified | `src/lib/db/prisma.ts` imports `dotenv/config`, but `dotenv` was a dev dependency; a production-only install would fail at runtime. |
| Unsafe network exposure | PostgreSQL and app ports were published on all host interfaces. |
| Migration responsibility was unclear | Docs separated migrations from startup, but Compose ran neither and gave no explicit operator/build guidance. |
| Readiness was overstated | No app healthcheck existed; `/api/v1/health` is liveness-only and does not verify database connectivity or migration state. |
| Version drift | Dockerfile used floating `node:26-alpine`, docs allowed Node 20.19+/22+, and CI used PostgreSQL 18 while Compose used PostgreSQL 16. |

Root cause: the Docker/Compose path was written as a convenience wrapper while application fail-fast and Next build-time public-environment behavior assume a deliberate production configuration. CI bypassed that path by setting a complete env before build and never building the image or running Compose.

### Implementation changes

- `Dockerfile`: aligned builder/runner to `node:22-alpine`; added non-secret `NEXT_PUBLIC_APP_URL` build argument; runtime stage installs only production dependencies; copies only `.next`, `public`, generated Prisma client, and `next.config.ts`; chowns `/app` and runs as `node`; adds `STOPSIGNAL SIGTERM`, healthcheck, and direct `next start` process.
- `docker-compose.yml`: requires explicit secrets and canonical origin at deploy time; forwards every production fail-fast variable; keeps existing `AUTH_TRUST_HOST` and `TRUST_PROXY` defaults unchanged; sets Postgres rate limiting; derives the Compose database host as `postgres`; binds both published ports to loopback; adds app healthcheck, `init`, and grace period; passes `NEXT_PUBLIC_APP_URL` as the only build argument.
- `.env.example`: added Compose credentials/ports, switched database URLs to the `postgres` service host, added `SHADOW_DATABASE_URL`, set non-placeholder canonical URL, added CSRF origins, and set `RATE_LIMIT_BACKEND=postgres`.
- `package.json` / `package-lock.json`: moved `dotenv` from dev dependencies to runtime dependencies without changing its version.
- `docs/deployment/deployment-guide.md`: documented complete env requirements, build-time vs runtime canonical URL, separation of migrations and startup, no production seeding, loopback ports, liveness-only healthchecks, and proxy trust responsibilities.
- Added `tests/unit/docker-config.test.ts` and `tests/unit/environment.test.ts` for static Docker/config invariants and production fail-fast behavior.

No database schema, login protection, account-status enforcement, authentication behavior, CI workflow, proxy/canonical runtime values, or deployment was changed. The placeholder canonical URL in `.env.example` was necessary because the existing localhost example cannot pass production validation.

### Verification evidence

| Check | Result |
|---|---|
| Targeted config/env/origin tests | Passed: 3 files; 16 tests |
| Full unit/integration suite with default local values | Passed: 13 files passed, 1 skipped; 69 tests passed, 3 skipped |
| Full unit/integration suite with CI canonical origin values | Passed: 13 files passed, 1 skipped; 69 tests passed, 3 skipped |
| `npm run typecheck` | Passed |
| `npm run lint` | Passed |
| `npm run build` | Passed: 27 routes generated |
| `npm run prisma:validate` | Passed |
| `npm audit --omit=dev --audit-level=high` | Passed: 0 vulnerabilities |
| `npm ls dotenv --omit=dev` | Passed: `dotenv@18.0.10` present as runtime dependency |
| Compose YAML static parse and service check | Passed: `postgres`, `app` |
| Docker CLI / `docker compose config` | Not executed: Docker CLI unavailable |
| Dockerfile build and container smoke test | Not executed: Docker CLI unavailable |
| Postgres integration tests | Skipped locally because `DATABASE_URL` is absent; no Docker or local PostgreSQL binaries are available |

### What was not verified

- No `docker build`, `docker compose config`, `docker compose up`, image scan, container startup, graceful shutdown, healthcheck execution, or non-root runtime smoke test was performed.
- No production migration job or database connectivity from a built container was exercised.
- CI was not modified and does not currently build or validate the Dockerfile/Compose path.

### Remaining risks

- The Dockerfile uses `node:22-alpine` without a digest pin; reproducible digest pinning remains a future hardening step.
- The app healthcheck is liveness-only and does not prove migrations or database connectivity.
- Compose requires correctly URL-encoded credentials in `DATABASE_URL`; misconfigured secrets can still cause startup or connection failures.
- `AUTH_TRUST_HOST` and `TRUST_PROXY` deliberately keep their existing values/defaults and must still be set according to the real reverse-proxy topology.
- Database-backed Postgres limiter tests remain locally skipped, and migrations remain an explicit external responsibility.

Batch 4 is **not fully verified** because Docker-dependent checks could not be executed in this workspace; all available static, application, dependency, env, typecheck, lint, build, and Prisma checks passed.

## Batch 5 — Canonical Host, Origin & Proxy Trust Hardening

Status: **Verified in available environment; proxy runtime behavior not verified**

Date: 2026-11-25

Scope: canonical origin validation, request `Host` and `X-Forwarded-Host` enforcement, trusted proxy source identity, Auth.js canonical URL initialization, environment validation, regression tests, and deployment documentation. No Batch 6 work was started.

### Security issues addressed

| Issue | Finding before Batch 5 | Change |
|---|---|---|
| Canonical origin ambiguity | `NEXT_PUBLIC_APP_URL` was a parseable URL but production did not require HTTPS or reject localhost/placeholder origins. | Production now requires HTTPS and rejects localhost/placeholder/path-bearing canonical origins. |
| Silent origin-list corruption | Invalid `CSRF_ALLOWED_ORIGINS` entries were silently dropped; duplicates could satisfy the old count check. | Origin entries are strict origin-only URLs, malformed entries fail, and duplicates are deduplicated. |
| Host-header manipulation | `requireSameOrigin` checked `Origin` only. | State-changing routes now require `Origin`, request `Host`, and every `X-Forwarded-Host` value to be trusted. |
| Forwarded IP spoofing | `TRUST_PROXY=true` trusted the leftmost `X-Forwarded-For` value, which is commonly client-controlled. | `TRUST_PROXY=true` now uses the rightmost valid IP address and ignores malformed values. |
| Auth.js host/protocol confusion | Auth.js could derive its URL from `X-Forwarded-Host`/`X-Forwarded-Proto` because no canonical URL was configured. | The application sets `AUTH_URL` from `NEXT_PUBLIC_APP_URL` before `NextAuth()` initializes. |

### Threat model and trust-boundary design

| Threat | Mitigation |
|---|---|
| Attacker-controlled `Origin` | Same-origin checks still reject every origin outside the configured allowlist. |
| Host-header manipulation | `Host` must match the canonical or configured trusted hosts. |
| Forwarded-host manipulation | Every `X-Forwarded-Host` value must be trusted; mixed trusted/untrusted chains are rejected. |
| Forged forwarded IP prefixes | Source identity ignores malformed entries and uses the rightmost valid IP address. |
| Rate-limit identity rotation | Rotating spoofed prefixes no longer changes the source key when the rightmost valid address is stable. |
| Auth.js host/protocol spoofing | Auth.js canonical URL comes from `NEXT_PUBLIC_APP_URL`, not client-supplied forwarded headers. |
| Unsafe production configuration | Production fail-fast rejects invalid canonical origins, malformed CSRF entries, non-HTTPS CSRF origins, localhost/placeholder origins, duplicate-only origin lists, and non-Postgres rate limiting. |
| Direct app access | Remains an operational assumption: the trusted proxy must block direct client access and sanitize forwarded headers. The application cannot verify this itself. |

The supported source-identity contract is a single trusted edge that strips client-supplied forwarding headers and sets the rightmost `X-Forwarded-For` value to the real client address. `TRUST_PROXY=false` remains unchanged: all forwarded headers are ignored and all clients share the same bounded `"local"` source bucket. With multiple appending proxy hops, the rightmost value represents the last trusted hop rather than the original client, so per-client source granularity is reduced.

### Files changed

- `src/lib/config/env.ts`: strict origin parsing, canonical origin helper, deduplicated CSRF origins, and stronger production fail-fast checks.
- `src/server/security/same-origin.ts`: strict `Origin`, request `Host`, and `X-Forwarded-Host` validation.
- `src/server/security/client-key.ts`: rightmost-valid-IP source identity when `TRUST_PROXY=true`.
- `src/lib/auth/auth.ts`: canonical `AUTH_URL` initialization from `NEXT_PUBLIC_APP_URL` before Auth.js initialization.
- `tests/security/same-origin.test.ts`: real `NextRequest` host/origin/forwarded-host regression coverage.
- `tests/security/login-source-key.test.ts`: rightmost valid IP, malformed value, spoofed rotation, and login source-limiter coverage.
- `tests/security/auth-canonical-url.test.ts`: Auth.js initialization contract coverage.
- `tests/unit/environment.test.ts`: production/canonical/CSRF/local/CI validation coverage.
- `docs/deployment/deployment-guide.md`: proxy trust contract and operational assumptions.
- `docs/phase-1.2-progress.md`: Batch 5 record.

No database schema, dependency, login rate-limit threshold, account-status enforcement, CI workflow, Docker image, Compose topology, commit, push, reset, clean, branch change, or deployment was performed.

### Verification evidence

| Check | Result |
|---|---|
| Targeted Batch 5 security tests | Passed: 4 files; 35 tests |
| Full unit/integration suite with default local values | Passed: 14 files passed, 1 skipped; 93 tests passed, 3 skipped |
| Full unit/integration suite with CI canonical origin values | Passed: 14 files passed, 1 skipped; 93 tests passed, 3 skipped |
| `npm run typecheck` | Passed |
| `npm run lint` | Passed |
| `npm run build` | Passed; route table listed 27 routes |
| `npm run prisma:validate` | Passed |
| `git diff` review | Reviewed application, auth, origin, client identity, and test diffs |
| `git status` review | Reviewed; expected Batch 1–5 working tree remains uncommitted |
| `next-env.d.ts` after build | Restored to its previous tracked contents |

### What was not verified

- No Docker CLI was available, so `docker build`, `docker compose config`, `docker compose up`, container startup, and container healthcheck execution were not run.
- No PostgreSQL service or `DATABASE_URL` was available locally, so Postgres integration tests were skipped.
- No reverse proxy configuration exists in the repository; header stripping, unknown-host rejection, direct-access blocking, and real client-IP insertion were not verified.
- The Auth.js unit test verifies the canonical URL initialization boundary with a mocked `next-auth` boundary because Vitest could not import the package's internal env module under the current resolution rules.

### Remaining risks

- If clients can reach the app directly, they can still forge forwarded headers under `TRUST_PROXY=true`; the proxy contract remains an external operational requirement.
- Multiple appending proxy hops reduce source identity to the last trusted hop.
- IPv6 textual variants are not canonicalized beyond IP validation and may create distinct source keys if a proxy emits non-normalized forms.
- `CSRF_ALLOWED_ORIGINS` remains an explicit trust decision; adding an attacker-controlled origin still broadens CSRF trust.
- Production build-time and runtime `NEXT_PUBLIC_APP_URL` values must still be kept identical by the deployment process.

Batch 5 is verified in the available local and CI-origin-simulated environment.

## Phase 1.2 Checkpoint Addendum (2026‑11‑25)
The 24‑file Phase 1.2 security checkpoint `e446503` added the following environment, configuration, and test changes (verified against the committed baseline):

- **`.env.example`**: updated `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB`, `POSTGRES_PORT`, `APP_PORT`, `DATABASE_URL`, `SHADOW_DATABASE_URL`; added `AUTH_SECRET`, `AUTH_TRUST_HOST`, `TRUST_PROXY`, `NEXT_PUBLIC_APP_URL`, `CSRF_ALLOWED_ORIGINS`, `RATE_LIMIT_BACKEND` as production values; moved `dotenv` to runtime dependencies.
- **`Dockerfile`**: switched to `node:22-alpine`, added `NEXT_PUBLIC_APP_URL` build argument, production‑only dependency install (`npm ci --omit=dev`), runtime stage copies only `.next`, `public`, generated Prisma client, and `next.config.ts`; adds `chown -R node:node /app`, `USER node`, `STOPSIGNAL SIGTERM`, `HEALTHCHECK`, `next start`; binds ports to loopback.
- **`docker-compose.yml`**: binds PostgreSQL and app ports to `127.0.0.1`, requires explicit `NEXT_PUBLIC_APP_URL`, `CSRF_ALLOWED_ORIGINS`, `RATE_LIMIT_BACKEND=postgres`, `TRUST_PROXY` defaults; adds `init`, `stop_grace_period`, healthcheck.
- **`docs/deployment/deployment-guide.md`**: documents complete env requirements, build‑time vs runtime canonical URL, separation of migrations and startup, no production seeding, loopback ports, liveness‑only healthchecks, and proxy trust responsibilities.
- **`package.json`/`package-lock.json`**: moved `dotenv` from dev to runtime dependencies.
- **`src/lib/config/env.ts`**: strict origin parsing, canonical origin helper, deduplicated CSRF origins, and stronger production fail‑fast checks.
- **`src/server/security/same-origin.ts`, `client-key.ts`, `rate-limit.ts`, `login-protection.ts`**: implemented rightmost‑valid‑IP, origin/host checks, and rate‑limit reset.
- **New/updated tests**: `tests/security/same-origin.test.ts`, `tests/security/login-source-key.test.ts`, `tests/unit/environment.test.ts`, `tests/unit/docker-config.test.ts`, `tests/unit/rate-limit.test.ts`.

All changes are scoped to the approved 24‑file Phase 1.2 Class A set; no visual, brand, product, or generated‑asset files were modified. These addenda are dated 2026‑11‑25 and supersede any previously informal environment descriptions. Docker runtime, PostgreSQL integration, and real reverse-proxy behavior remain unverified.
