# Deployment Guide

## Prerequisites

- Node.js 22 (matches the container image)
- PostgreSQL 16 (matches the Compose image)
- HTTPS termination
- Secret manager or encrypted environment store
- Backup destination outside the application database

## Environment

Copy `.env.example` and set every production value. Do not commit `.env`.

| Variable | Requirement |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string used by host-run Prisma commands, migrations, and Postgres rate limiting. Use host `localhost` for native local runs. The Compose app container receives a URL that uses the `postgres` service hostname. |
| `SHADOW_DATABASE_URL` | Separate database used only by `npm run db:verify`; never point it at `DATABASE_URL`. It must use host `localhost` for host-run verification and a database name distinct from `POSTGRES_DB` (for example `ilm_shadow`). |
| `DOCKER_DATABASE_URL` | Optional override for the Compose app container's `DATABASE_URL`. Leave unset to use the built-in `postgres` service URL; set it only when the container must use an external database. |
| `AUTH_SECRET` | Long random secret; rotate on exposure. |
| `AUTH_TRUST_HOST` | Auth.js host-trust setting; set it deliberately. The application sets Auth.js `AUTH_URL` from `NEXT_PUBLIC_APP_URL`, so a separate `AUTH_URL` or `NEXTAUTH_URL` is not required and conflicting values are overridden. |
| `TRUST_PROXY` | `true` only behind a single trusted proxy that strips client-supplied forwarding headers and sets the rightmost `X-Forwarded-For` value to the real client address. Compose preserves the existing default of `false`. |
| `NEXT_PUBLIC_APP_URL` | Public canonical origin for sitemap, CSRF, and Auth.js. Production requires an HTTPS, non-placeholder origin. It is inlined at build time, so set it before `npm run build` and pass the same value as the Docker build argument. |
| `CSRF_ALLOWED_ORIGINS` | Comma-separated additional allowed origins. Production requires HTTPS, non-placeholder, origin-only values and at least one distinct origin beyond the canonical origin; malformed entries fail validation. |
| `RATE_LIMIT_BACKEND` | Must be `postgres` in production. |
| `SESSION_MAX_AGE_SECONDS` | Session lifetime in seconds. |
| `LOG_LEVEL` | `info` or `debug` in non-production. |
| `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB` | Compose database credentials; `POSTGRES_PASSWORD` is required. |
| `POSTGRES_PORT`, `APP_PORT` | Loopback host ports published by Compose. |

## Build and migration

```powershell
npm ci
npm run prisma:generate
npm run typecheck
npm run lint
npm run test
npm run build
```

Run migrations as a separate deployment job before starting the application:

```powershell
npm run prisma:migrate:deploy
```

Do not run `prisma migrate dev` in production. Do not run `prisma:seed` in production unless the environment is intentionally a demonstration instance.

## Docker

```powershell
docker compose up --build --detach
```

Compose passes `NEXT_PUBLIC_APP_URL` as a non-secret build argument and as a runtime variable. It does not pass secrets as build arguments. The application and PostgreSQL ports are bound to loopback by default; terminate TLS at a reverse proxy and override the ports only when the surrounding network requires it.

The app container always talks to PostgreSQL through the `postgres` service hostname. Do not copy a host-run `DATABASE_URL` containing `localhost` into the container; leave `DOCKER_DATABASE_URL` unset unless you are intentionally using an external database.

Compose waits for PostgreSQL readiness but does not run migrations or seed data. Run `prisma migrate deploy` through the agreed deployment job using the same database URL before exposing the application. Run `npm run db:verify` from the host with `localhost` URLs, or against the deployment database from an environment that can reach it.

## Health check

`GET /api/v1/health` returns API identity and version. The Compose and container healthchecks use this endpoint as a liveness probe only; it does not prove database connectivity or migration state.

## Reverse proxy requirements

- Force HTTPS and HSTS.
- Reject unknown `Host` values; only the canonical host and explicitly configured trusted hosts may reach the application.
- Strip inbound `Host`, `X-Forwarded-Host`, `X-Forwarded-Proto`, and `X-Forwarded-For` values from clients, then set them to known values at the trusted edge.
- Preserve the `Origin` header for state-changing requests.
- Set `TRUST_PROXY=true` only when the proxy strips client-supplied `X-Forwarded-For` and makes the rightmost value the actual client address. With multiple appending proxy hops, client identity degrades to the last trusted hop.
- Leave `TRUST_PROXY=false` when no trusted proxy supplies client identity; forwarded headers are ignored and all clients share the same bounded source bucket.
- Block direct network access to the application port so clients cannot set forwarded headers themselves.
- Do not cache authenticated responses.
- Set `NEXT_PUBLIC_APP_URL` to the exact canonical origin before building the image.
- Set `AUTH_TRUST_HOST` according to the actual proxy topology; Auth.js URL identity comes from `NEXT_PUBLIC_APP_URL`.
- The application cannot inspect or prove this proxy configuration. These are operational assumptions that must be verified in the target environment.

## Production gates

Do not deploy publicly until:

- Licensed content is approved.
- Editorial workflow has been exercised end to end.
- Distributed rate limiting is configured.
- CSP nonce strategy is implemented.
- Backup/restore drill passes.
- Security review is complete.
- Payment provider approval exists if donations are enabled.
- The Docker image, Compose plan, production fail-fast validation, and container startup have been exercised in the target environment.

## Rollback

Keep the previous image tag and database migration identifier. Roll back application code first, then assess whether a forward migration fix is safer than a database rollback. Never roll back a migration blindly after dependent data has been written.
