# ILM

**Islamic Library for Muslim** — foundation build of an enterprise-grade Islamic knowledge and learning platform.

## Current status

This repository contains a **foundation implementation**, not a public religious-content release. All content modules, layouts, governance models, and APIs use clearly marked demonstration records. No Quranic verses, Hadith, translations, or authenticity grades have been added.

## Stack

- Next.js 16 App Router, React 19, TypeScript strict mode
- Tailwind CSS 4 design tokens
- PostgreSQL 16 + Prisma 7
- Auth.js 5 with JWT sessions
- Zod validation, Vitest, Playwright, ESLint
- Modular monolith with versioned REST API under `/api/v1`

## Quick start

```powershell
npm ci
npm run prisma:generate
Copy-Item .env.example .env
# Replace the placeholder database credentials and AUTH_SECRET in .env.
# Host-run commands use localhost; ensure the ilm and ilm_shadow databases exist.
npm run db:verify
npm run prisma:migrate:dev -- --name init
npm run prisma:seed
npm run dev
```

Open `http://localhost:3000`.

## Database hostnames

- Prisma, migrations, and `npm run db:verify` running on the Windows host use `localhost:5432`.
- The application container started by Docker Compose uses the `postgres` service hostname. Compose builds that URL from `POSTGRES_*`; set `DOCKER_DATABASE_URL` only to override it.
- `DATABASE_URL` and `SHADOW_DATABASE_URL` must point at different databases (`ilm` and `ilm_shadow`). `db:verify` checks for missing URLs, placeholder credentials, and identical targets before running Prisma.
- Create the shadow database once, for example `CREATE DATABASE ilm_shadow;`, and use a database user that can create and drop its own shadow database.

## scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Development server |
| `npm run build` | Production build validation |
| `npm run typecheck` | TypeScript strict check |
| `npm run lint` | ESLint |
| `npm run test` | Unit and integration tests |
| `npm run test:e2e` | Playwright browser tests |
| `npm run prisma:validate` | Validate schema |
| `npm run prisma:generate` | Generate Prisma client |
| `npm run prisma:migrate:deploy` | Apply migrations in staging/production |
| `npm run prisma:seed` | Insert demonstration-only records |
| `npm run db:verify` | Check database URLs, then verify migration history matches the schema |
| `npm run check` | Typecheck, lint, tests, build |

## Architecture

See `docs/architecture/system-architecture.md` and `docs/architecture/module-boundaries.md`.

Key rules:

- UI components never access the database.
- Business rules live in domain modules and server services.
- All external input is validated with Zod.
- Authorization is enforced on the server.
- Publishing is a state machine with mandatory reviewer approval.
- Canonical Arabic text is never modified by ordinary editorial operations.

## Content safety

- No fabricated religious content is seeded.
- Demonstration records are marked `isDemo: true` and visibly labeled.
- Hadith grading requires grade, grader, grading source, edition, and verification status.
- Translation and transliteration are stored separately from canonical source text.
- Publication is blocked unless source, reference, license, provenance, and reviewer approval exist.

## Important limitations

- Admin dashboard is a protected shell; editing/publishing screens are not implemented.
- Bookmarks, reading lists, preferences, and progress are modeled but not exposed in the UI.
- Password reset requires an email provider and is not connected.
- Payments are disabled; no card data is collected.
- File uploads are not enabled.
- Rate limiting uses an in-memory development adapter; a distributed adapter is required before production.
- Full RTL and multilingual content QA remains pending.

## Verification

Run `npm run check` before committing changes. Production readiness additionally requires security testing, backup/restore drills, licensed content, qualified editorial review, and deployment approval.
