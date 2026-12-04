# Full Project Status Audit

> Current status addendum (Phase 0.7): this audit is preserved as a historical point-in-time report. Later commits and the Phase 0.6/0.7 documentation set supersede its Git baseline and planning status for current decisions. Use `docs/replication-audit/current-readiness-status.md` for current status.

Date: 2026-11-25  
Repository: `F:\AI Project\Noor-e-islam`  
Scope: whole-project inspection and verification only. No implementation, migration, dependency, Git, test, or configuration changes were made except creating this report.

## A. Executive Summary

ILM has a substantial, internally consistent foundation: Next.js App Router, TypeScript, Tailwind design system, Prisma schema/migration, RBAC, API envelope, Auth.js credentials flow, CSP nonces, rate-limit primitives, CI/Docker scaffolding, and responsive public pages are present. Core checks available in this audit were clean: `npm run typecheck`, `npm run lint`, `npm run test` without `DATABASE_URL`, `npm run prisma:validate`, and `npm audit --omit=dev --audit-level=high` passed.

The repository is **not a production-ready Islamic knowledge product**. It is a verified foundation/demo build with no licensed or qualified-reviewed religious content, no working CMS, no production deployment/backup/monitoring/rollback, and several high-risk security and CI/runtime configuration gaps. Public launch should not proceed until P0 items in section R are closed and the launch checklist in section T is green.

Current Git state is a single baseline commit `02217cf chore: establish Noor-e-Islam foundation` on `main`, tracking `origin/main`. Before this report was created, the only untracked repository file was `docs/phase-1.1-audit-report.md`; that report is stale in its Git-baseline section because it described the pre-commit state.

Overall judgment:

| Dimension | Judgment |
|---|---|
| Foundation architecture | Mostly complete |
| Foundation verification | Strong for local checks; CI still not green |
| Product feature completeness | Partial; many core user/CMS features absent |
| Religious content integrity architecture | Designed, but no real content or editorial sign-off |
| Security | Good primitives, incomplete operational wiring |
| Deployment/operations | Early scaffolding only |
| Public launch readiness | No |

## B. Scope, Method, and Evidence Rules

This audit used repository reads, Git inspection, local safe verification commands, prior verified evidence from the Phase 1.1 audit, and structured subagent inventories. Documentation claims were treated as claims, not proof, unless backed by code, migration, seed, tests, or a command result.

Evidence labels used in this report:

| Label | Meaning |
|---|---|
| Verified now | Directly observed or executed during this audit |
| Verified earlier | Executed in the earlier Phase 1 audit in this same workstream; not re-run now |
| Static review | Read directly from source/config but not runtime-tested |
| Reported | Carried forward from a prior structured audit result |
| Unverified / unsupported | Claim exists in docs or expectation exists, but evidence was not found or was contradicted |

Constraints honored:

- No implementation files were changed.
- No migration, dependency, test, or configuration file was changed.
- No Git staging, commit, push, reset, clean, branch, or remote change was performed.
- No destructive command was run.
- No secrets were printed, created, or committed.
- No religious text, grade, tafsir, translation, or claim was generated.

## C. Evidence Baseline and Current Checks

### C.1 Git baseline

| Item | Finding | Evidence |
|---|---|---|
| Branch | `main`, tracking `origin/main` | Verified now: `git status --short --branch` |
| HEAD | `02217cf` | Verified now: `git log --oneline -10` |
| Commit subject | `chore: establish Noor-e-Islam foundation` | Verified now |
| Working tree | Clean except untracked `docs/phase-1.1-audit-report.md` before this report | Verified now |
| Remote | `origin` configured; no push performed | Verified now: `git remote -v` |
| Stale report | `docs/phase-1.1-audit-report.md` still says no `HEAD`, 0 commits, and staged-file state | Static review; current Git state contradicts it |

### C.2 Commands executed in this audit

| Command | Result | Evidence class |
|---|---|---|
| `git status --short --branch` | `main...origin/main`; untracked `docs/phase-1.1-audit-report.md` | Verified now |
| `git log --oneline -10` | One commit: `02217cf` | Verified now |
| `git remote -v` | `origin` configured to the project GitHub repository | Verified now |
| `npm run typecheck` | Passed | Verified now |
| `npm run lint` | Passed | Verified now |
| `npm run test` | 8 files passed, 1 skipped; 33 tests passed, 2 skipped | Verified now; no `DATABASE_URL` |
| `npm run prisma:validate` | Passed; “The schema ... is valid” | Verified now |
| `npm run db:verify` | Failed with `P3025`: shadow database appears same as main database | Verified now in the current local environment |
| `npm audit --omit=dev --audit-level=high` | 0 vulnerabilities | Verified now |
| `npm run prisma:migrate:deploy`, seed twice, full DB tests, build, E2E, CSP runtime checks | Passed in earlier audit with temporary PostgreSQL and production-like env | Verified earlier; not re-run now |

Important nuance: `db:verify` passed earlier when a separate shadow database URL was supplied. The current local failure is an environment/configuration reproducibility issue, not evidence that the migration diff itself is broken. It is tracked as issue `M11`.

### C.3 Verification caveats

- The current `npm run test` result excludes the PostgreSQL integration test because no `DATABASE_URL` was supplied.
- `npm run build`, `npm run test:e2e`, database migration/seed, and runtime CSP header checks were verified earlier, not during this audit.
- CI truth is still negative: the earlier simulation with the workflow’s documented env values failed `tests/security/same-origin.test.ts`.
- Docker production startup was statically reviewed and would fail fail-fast checks; it was not executed.

## D. Progress Dashboard

Completion percentages are informed judgments, not measured code coverage. They indicate usable implementation depth relative to the intended product, not test pass rate.

| Area | Estimated completion | Status | Basis |
|---|---:|---|---|
| Build/tooling foundation | 90% | Complete | Pinned Next/React/TS/Tailwind/ESLint/Vitest/Playwright; clean typecheck/lint/audit |
| Design system and shared UI | 80% | Mostly complete | Tokens, Button, Card, Badge, Container, SectionHeading, StatePanel, responsive layout |
| Public layout and navigation | 75% | Partial | Header, footer, mobile nav, search box, skip link, SEO metadata; locale continuity incomplete |
| Homepage | 65% | Partial | Hero, module promotion, FAQ, JSON-LD, About, CTA; mostly static/demo and one broken anchor |
| Eight module pages | 55% | Partial | All routes and shell IA exist; no real content fetch or detail views; demo notices visible |
| Search | 20% | Partial | Demo in-memory search, normalization, filters, API envelope; no DB-backed content search |
| Auth and sessions | 55% | Partial | Auth.js credentials, bcrypt, JWT, cookie hardening; no verification, lockout, rate limit, or reset delivery |
| RBAC and authorization | 60% | Partial | Role matrix, permissions, fresh DB roles, API wrappers; page status checks and CMS enforcement incomplete |
| API layer | 40% | Partial | Health, search, register, corrections, Auth.js routes; small endpoint surface and gaps in auth/audit |
| Database schema/migration | 80% | Mostly complete | Prisma schema, migration, relations, indexes, seed parity; some lifecycle constraints still weak |
| Content/domain data | 10% | Not started in product sense | Only demonstration records; no licensed Quran/Hadith/tafsir/grade/translation content |
| Admin/CMS | 10% | Partial shell | Protected admin page lists planned sections; no forms, queues, publishing, or moderation UI |
| Personalization/user features | 5% | Not started | Permissions/schema exist; bookmarks, favorites, progress, lists, preferences have no UI/API |
| Donations | 10% | Partial notice only | Donate page explicitly disables payments; no provider/webhooks |
| Legal/editorial readiness | 15% | Partial | Privacy/terms foundation notices; no final legal review, deletion/export workflow, or editorial sign-off |
| Security controls | 55% | Partial | Strong primitives; no auth rate limiting, page status checks, audit wiring, or host trust hardening |
| Testing/QA | 45% | Partial | Some unit, integration, security, and E2E coverage; major route/service/CMS/DB gaps |
| Documentation | 40% | Partial | Many docs exist; several materially stale or contradicted by code |
| Infrastructure/operations | 15% | Early | Dockerfile and Compose exist; no deployment, backup/restore, monitoring, rollback, HTTPS/CDN plan |
| Mobile readiness | 10% | Partial | Versioned API shell exists; no app, offline mode, push, or mobile-specific product flows |
| Overall launch readiness | 10-15% | Not ready | Foundation verified; content, CMS, security hardening, and operations absent |

## E. Completed Work

### E.1 Foundation

- Next.js 16 App Router foundation with strict TypeScript, Tailwind 4, ESLint 9, Vitest 5, and Playwright.
- Pinned dependency set; current production dependency audit reports 0 vulnerabilities.
- Root metadata, Open Graph/Twitter metadata, viewport, robots, sitemap, icon, and 404 page.
- Dynamic CSP nonce generation in `src/proxy.ts`; earlier runtime checks confirmed nonce/strict-dynamic behavior in dev and production-like mode.
- Baseline Git commit exists.

### E.2 Design and public shell

- Design tokens, named text styles, brand palette, motion primitives, and responsive UI primitives.
- Public header/footer, mobile navigation, language selector, skip link, and eight-module catalog.
- Homepage sections: hero, search, module promotion, principles, FAQ + JSON-LD, tagline reveal, About, and footer.
- Eight module routes exist: Quran, Hadith, Dua, Daily Life, Concepts, Myth vs Fact, Prophets, Teachings.
- Search page and demo search service with diacritic removal, alias matching, module filters, validation, and limits.
- Login, registration, and forgot-password entry pages.
- Donate page that correctly states payments are disabled and no card data is collected.
- Privacy and terms pages that explicitly describe foundation/demo status.

### E.3 Auth, RBAC, and API foundation

- Auth.js credentials flow, bcrypt password hashing, JWT session foundation, and secure session cookie settings.
- Role/permission matrix with denied unknown roles/permissions.
- Fresh database role checks in API authorization wrappers, including lifecycle-aware `expiresAt`/`revokedAt`.
- Centralized API response envelope, error mapping, sensitive-key redaction, same-origin checks, Zod validation, and rate-limit helpers.
- Implemented endpoints:
  - `GET`/`HEAD /api/v1/health`
  - `GET /api/v1/search`
  - `POST /api/v1/auth/register`
  - `POST /api/v1/corrections`
  - `GET`/`POST /api/auth/[...nextauth]` and Auth.js subpaths
- Publishing policy/service with source, license, provenance, review, version, and translation-independence rules.
- Audit helper services for admin, review, and session event structures.

### E.4 Database

- Prisma schema with content, variant, translation, source, license, reference, review, correction, RBAC, session, audit, and rate-limit models.
- Initial migration SQL, migration lock, trigram/GIN indexes, and `RateLimitCounter` table.
- Idempotent demonstration seed with 8 demo content items, 7 roles, 21 permissions, and no published/reviewed real content.
- Prisma validation passed now; migration/schema parity passed earlier with a valid shadow DB.

### E.5 Tests and docs

- Unit tests: design tokens, RBAC, publishing policy, rate limit, search.
- Security test: same-origin enforcement.
- Integration tests: health API, search API, PostgreSQL rate limiter.
- E2E tests: homepage, module pages, locale, 404, and mobile navigation across Chromium, tablet-768, and mobile-390.
- Documentation exists for implementation status, admin CMS plan, architecture, security, deployment, backup, access control, database, content, and Phase 1.1 audit.

## F. Partially Implemented Work

| Area | What exists | What is missing |
|---|---|---|
| Homepage | Static sections, demo notices, FAQ, metadata | Dynamic content, correct module anchor, real language propagation |
| Modules | Route shells, breadcrumbs, search box, topic outlines, source rules | Real content, detail pages, references, translations, reader tools |
| Search | Demo index, normalization, filters, API | DB-backed search over published, licensed, reviewed content |
| Auth | Credentials login/register, sessions, cookies | Email verification, password reset delivery, login lockout/rate limit, audit events |
| RBAC | Permission matrix, fresh API role checks | Consistent page status checks, CMS page/API enforcement, role management UI |
| Admin | Protected shell and planned section cards | All actual CMS forms, queues, publishing, moderation, settings, audit viewer |
| Audit | Helpers and schema | No real call sites in sign-in/sign-out/register/permission-denied/correction/publishing flows |
| i18n | Locale codes, RTL/LTR direction, selector | Full UI translations, persisted preference, cross-page locale continuity |
| Donations | Disabled page and planned safeguards | Provider, signed webhooks, idempotent donation events |
| Operations | Dockerfile, Compose, CI scaffolding | Green CI, production env, backups, monitoring, rollback, HTTPS/proxy/CDN |
| Docs | Broad documentation set | Stale claims conflict with code; several plans are misrepresented as implemented |

## G. Not Started or Blocked Work

- No licensed Quranic text, Hadith text, tafsir, authenticity grades, or verified translations.
- No qualified editorial review or public-content sign-off.
- No admin CMS editing, review, publish/archive, correction triage, user/role management, media management, donations viewer, or audit viewer.
- No bookmarks UI, favorites, reading lists, reading progress, persisted language preference, or account deletion/export.
- No email provider, email verification, password reset delivery, or login lockout.
- No payment provider, webhooks, receipts, refunds, or donation administration.
- No production deployment, HTTPS termination, sanitized proxy trust, backup/restore drill, monitoring, alerting, error tracking, or rollback procedure.
- No immutable external audit log shipping.
- No distributed rate-limit backend beyond PostgreSQL; no Redis implementation.
- No penetration test or formal security sign-off.
- No mobile app, offline mode, or push notifications.
- No reproducible committed local shadow-database workflow.

## H. Product and Frontend Audit

### H.1 Homepage

The homepage implements a strong visual/information architecture but is not a functional library homepage. Key sections describe planned experiences rather than current data.

Evidence:

- `src/app/(public)/page.tsx:39-357` contains static promotion sections.
- `src/app/(public)/page.tsx:61-63` states every published item must pass checks.
- `src/app/(public)/page.tsx:88` states the build is demonstration-only.
- `src/components/content/DemoNotice.tsx` is used to disclose demo status.
- `src/app/(public)/page.tsx:57` links “Browse all modules” to `#all-modules-heading`, but the matching static ID is on the footer heading (`src/components/layout/SiteFooter.tsx:19`), while module grids use the same default ID (`src/components/content/ModuleGrid.tsx:6,13`), creating an ambiguous/broken target on pages where both render.

Verdict: Good IA and visual implementation; partial functionality.

### H.2 Eight module pages

All eight module routes render through `ModulePage`, which provides breadcrumb, title, description, search, demo notice, planned topic outline, and source-standard cards. It does not query content.

Evidence:

- `src/components/content/ModulePage.tsx:33` says search indexes demonstration records only.
- `src/components/content/ModulePage.tsx:42` renders `DemoNotice`.
- `src/components/content/ModulePage.tsx:45,61-70` labels content as “Planned structure” and “Information architecture implemented”.
- `src/components/content/ModulePage.tsx:81` renders only `ModuleGrid`.

Verdict: IA complete; product content and reader experience not started.

### H.3 Navigation and user-facing roles

The dashboard shows an admin link to users with `CONTENT_UPDATE` or `CORRECTION_REVIEW`, but `/admin` requires `USER_MANAGE`.

Evidence:

- `src/app/dashboard/page.tsx:18-21` computes `canAccessAdmin` using three permissions.
- `src/app/dashboard/page.tsx:45-50` renders the admin link.
- `src/app/admin/page.tsx:36-38` redirects users without `USER_MANAGE`.

Verdict: Confusing role-linked navigation; fix by sharing one server-derived visibility rule.

### H.4 Locale and RTL

Locale codes, direction rules, HTML attributes on the server, and client-side effects exist. The selector uses a query parameter and dispatches `langchange`, but internal links do not propagate `lang`, and server locale is fixed to English.

Evidence:

- `src/lib/i18n/locales.ts:3-9` defines locales and content-language flags.
- `src/lib/i18n/locales.ts:45-52`: `getClientLocale()` reads `?lang`, while `getServerLocale()` always returns `EN`.
- `src/components/layout/LanguageSelector.tsx:23-27` rewrites only the current path with `?lang=...`.
- `src/proxy.ts:22` sets `x-ilm-locale` from the request query parameter.
- `src/app/layout.tsx:41-45` resolves server locale from that header.
- Header/footer/module links generally use plain paths without preserving `lang`.

Verdict: Layout direction works; cross-page locale continuity and full translations do not.

### H.5 Accessibility and responsive behavior

Positive evidence:

- Public layout has a skip link and `main#main-content` (`src/app/(public)/layout.tsx:8-18`).
- Mobile navigation manages focus, Escape, body overflow, `aria-expanded`, `aria-controls`, and `inert` (`src/components/navigation/MobileNav.tsx:17-36,40-59`).
- E2E passed across desktop, tablet, and mobile viewports earlier.

Gaps:

- Duplicate/ambiguous `all-modules-heading` ID.
- Language selector is rendered twice (desktop and mobile panels), though not with duplicate IDs.
- Accessibility was not verified with axe or keyboard-only manual QA.
- Auth/admin layouts do not have the same public skip-link evidence.

Verdict: Good foundation; not fully audited for WCAG conformance.

## I. Backend and API Audit

### I.1 Endpoint inventory

Verified from route files:

| Route | Methods | Purpose | Key implementation notes |
|---|---|---|---|
| `/api/v1/health` | GET, HEAD | Health check | Earlier integration test passed |
| `/api/v1/search` | GET | Demo search | Rate limited; returns `isDemo: true` |
| `/api/v1/auth/register` | POST | Registration | Same-origin, rate limit, bcrypt, new-user role |
| `/api/v1/corrections` | POST | Correction intake | Same-origin, permission check, rate limit, stores `submitterId` |
| `/api/auth/[...nextauth]` | GET, POST | Auth.js | Raw Auth.js handlers; no wrapper/rate limit |

No admin CMS API, content CRUD API, publishing API, user-role management API, reading-list API, bookmark API, donation webhook, upload API, or email/reset API exists.

### I.2 API security patterns

Correctly implemented:

- `withApiHandler` envelope and error mapping.
- Zod validation on exposed `/api/v1` inputs.
- Same-origin checks on state-changing `/api/v1` routes.
- Centralized rate-limit helpers on public API routes.
- Corrections require `CORRECTION_SUBMIT` and use the authenticated actor ID for attribution.

Gaps:

- Auth.js route is not wrapped with rate limiting or audit logging (`src/app/api/auth/[...nextauth]/route.ts:1-3`).
- Registration reveals existing emails (`src/app/api/v1/auth/register/route.ts:24-27`).
- No email verification after registration.
- No CMS/admin mutations exist to prove RBAC enforcement in real privileged flows.
- Audit helpers are not called by these routes.

Verdict: Good versioned API foundation; narrow surface and incomplete auth/audit hardening.

## J. Data and Database Audit

### J.1 Schema and migration

Strengths:

- Prisma schema is valid now.
- Migration/schema parity passed earlier with a proper shadow DB.
- Relations for translations, sources, licenses, reviews, corrections, roles, permissions, sessions, audits, and rate limits exist.
- Lifecycle fields `expiresAt`/`revokedAt` exist on `UserRole`.
- `RateLimitCounter` supports PostgreSQL-backed limiting.
- Trigram/GIN indexes are present for search foundations.

Gaps:

- Current `db:verify` fails without a separate shadow DB (`P3025`), and `SHADOW_DATABASE_URL` is not documented in `.env.example`.
- Lifecycle/provenance constraints are weak: role reissue after revocation can be blocked by global uniqueness; nullable source/edition fields weaken variant uniqueness; multiple canonical/current rows are possible; no CHECK constraints.
- Several docs still describe models/fields that do not match the current schema.

### J.2 Seed and content data

Evidence:

- `prisma/seed.ts:129-152` creates `Demonstration Only` license and `Demonstration Placeholder` source with `verified: false`.
- `prisma/seed.ts:156-196` creates one demo item per module with `status: DRAFT`, `isDemo: true`, and a placeholder translation text.
- `prisma/seed.ts:187` explicitly states no Quranic, Hadith, or other religious text has been loaded.
- Earlier seed runs were idempotent and produced 8 demo content items, 7 roles, 21 permissions, 0 published records, and 0 reviews.

Verdict: The seed is safely demonstration-only; it is not a content pipeline.

## K. Content, CMS, Donations, and Legal Audit

### K.1 Religious content integrity

The repository has architecture and policy for provenance, but no actual religious content.

- No licensed source edition is loaded.
- No verified Quranic text, Hadith collection/book/narrator data, grading source, tafsir, or authoritative translation is loaded.
- `docs/admin-cms-plan.md` defines correct rules: source, license, provenance, qualified review, independent translator approval, versioning, and no demo record publication.
- Those rules are planned, not implemented in CMS UI or APIs.
- Publishing policy/service exists, but no real content reaches it.

Verdict: Integrity design is present; content and editorial operation are absent.

### K.2 Admin/CMS

Evidence:

- `src/app/admin/page.tsx:42-51` labels the page “Foundation only” and lists planned cards.
- `src/app/admin/page.tsx:45` states editing, publishing, review, donation, and audit interfaces are not implemented.
- `docs/admin-cms-plan.md:38-54` lists intended admin IA that does not exist as routes.
- `docs/admin-cms-plan.md:119-135` defines future delivery phases and acceptance criteria.

Verdict: Protected shell only.

### K.3 Donations

Evidence:

- `src/app/(public)/donate/page.tsx:19-22` states payments are disabled and no card data is collected.
- `src/app/(public)/donate/page.tsx:29-35` lists planned safeguards only.

Verdict: Correctly disabled; no payment product exists.

### K.4 Legal/privacy

Positive:

- `src/app/(public)/privacy/page.tsx:15-32` describes what is stored and demo status.
- `src/app/(public)/terms/page.tsx:15-31` clearly states the site is a foundation build and not a public religious reference.

Gaps:

- No account deletion or data export workflow, although privacy page says planned (`privacy/page.tsx:33-36`).
- No final legal review evidence.
- No retention schedule, DPA, content-licensing register, or editorial liability workflow.

## L. Security and Authorization Audit

### L.1 Controls that appear correctly implemented

- No hardcoded production secrets found in the earlier secret scan; `.env.example` contains placeholders only.
- Production config fail-fast for DB, auth, origin, proxy, and rate-limit settings: `src/lib/config/env.ts:53-80`, `src/instrumentation.ts:3-6`.
- Secure session cookies: `src/lib/auth/auth.ts:12-26`.
- API authorization re-reads user status and lifecycle-aware roles: `src/server/security/authorization.ts:15-66`.
- RBAC denies unknown roles/permissions: `src/modules/auth/rbac.ts:79-96`.
- Same-origin allowlist fails closed: `src/server/security/same-origin.ts:5-22`.
- Zod validation on exposed API inputs.
- Prisma parameterized queries; raw SQL uses bound parameters in the rate limiter.
- Generic 500 responses and sensitive-key redaction.
- CSP nonce, `strict-dynamic`, `base-uri`, `object-src`, `frame-ancestors`, and `form-action` implemented in `src/proxy.ts:5-28`.
- No upload endpoint or exposed user-controlled `dangerouslySetInnerHTML` sink except static JSON-LD.
- Generic redirects are internal.

### L.2 Material security gaps

The most serious gaps are:

- No rate limiting/lockout on Auth.js login route.
- Page guards do not check user status; suspended users may retain page access until JWT expiry.
- CI origin mismatch makes CI fail.
- Docker production config omits required env vars and would fail fast.
- `dotenv` is imported by runtime code but declared as a dev dependency.
- Host/canonical-origin trust is incomplete.
- Rate-limit identity can be shared/spoofed depending on proxy trust.
- Audit helpers are not wired into real flows.
- CSP matcher excludes `/api`, including Auth.js pages.
- Registration enumerates existing emails and has no verification.

Verdict: Security foundation is good, but public exposure is not safe until P0 hardening is complete.

## M. Infrastructure and Operations Audit

### M.1 Present

- Multi-stage Dockerfile using Node 26 Alpine.
- Docker Compose with PostgreSQL healthcheck and app dependency.
- CI workflow with generated disposable credentials, two PostgreSQL containers, migration, seed, verification, typecheck, lint, tests, build, audit, Playwright install, and E2E.
- Production fail-fast config code.

### M.2 Missing or not proven

- HTTPS termination and canonical host enforcement.
- Sanitized reverse-proxy configuration and explicit proxy hop trust.
- Production secrets management.
- Deployment procedure and rollback.
- Backup/restore drill.
- Monitoring, alerting, error tracking, uptime checks.
- Immutable audit log shipping.
- CDN/cache policy.
- Distributed rate-limit backend configuration.
- Reproducible local shadow DB bootstrap.
- Toolchain version alignment across package, CI, Docker, and docs.
- Production image slimming; current runner copies full `node_modules` from builder.

Verdict: Deployment scaffolding only; not operational.

## N. Testing and Quality Audit

### N.1 Test inventory

Verified files:

- `tests/e2e/home.spec.ts`
- `tests/integration/postgres-rate-limit.test.ts`
- `tests/integration/api-search.test.ts`
- `tests/integration/api-health.test.ts`
- `tests/security/same-origin.test.ts`
- `tests/unit/search.test.ts`
- `tests/unit/rbac.test.ts`
- `tests/unit/rate-limit.test.ts`
- `tests/unit/publishing-policy.test.ts`
- `tests/unit/design-tokens.test.ts`

### N.2 Current results

- With no `DATABASE_URL`: 8 files passed, 1 skipped; 33 tests passed, 2 skipped.
- Earlier with `DATABASE_URL`: 9 files, 35 tests passed.
- Earlier E2E: 18 tests passed across 3 projects.
- CI simulation with documented workflow values: 1 failed / 34 passed due to origin mismatch.

### N.3 Coverage gaps

No targeted tests for:

- Registration route behavior.
- Corrections route authorization and validation.
- Auth.js login/session flows.
- Zod validators.
- `Retry-After` header.
- Production fail-fast.
- Seed and migration failure modes.
- Repository/publishing services.
- Admin permission enforcement.
- CMS workflows.
- DB-backed content search.
- Locale persistence/cross-page propagation.
- Accessibility scans.
- Backup/restore or deployment.

Verdict: Useful smoke/regression suite; insufficient as a release gate.

## O. Documentation Audit

### O.1 Strong documentation

- `docs/implementation-report.md` accurately identifies verified foundation, demo content, partial items, and not-implemented features overall.
- `docs/admin-cms-plan.md` is a good implementation blueprint with clear security and editorial rules.
- `docs/phase-1.1-audit-report.md` contains a detailed issue register and controls review, but its Git section is stale.

### O.2 Contradictions and stale claims

- Phase 1.1 report says no `HEAD`/0 committed files; current state has one commit.
- `docs/implementation-report.md:41` says `Rate-After`; code sets standard `Retry-After`.
- Architecture docs claim PostgreSQL FTS/trigram search, pagination for all collections, and repository-only Prisma access; actual search is demo in-memory and some routes/helpers query Prisma directly.
- Security docs claim CSP nonce is pending/unsafe-inline remains; runtime checks contradict that.
- Access-control docs use stale role/helper names.
- Database docs have stale models/fields.
- `SHADOW_DATABASE_URL` is required but absent from `.env.example`.
- Toolchain versions differ across package, CI, Docker, and deployment docs.

Verdict: Documentation is broad but must be reconciled before it can be used as an operational source of truth.

## P. Performance, Accessibility, SEO, i18n, and Mobile Audit

### P.1 Performance

- Static/dynamic rendering strategy exists; route build passed earlier with 27 routes.
- Motion primitives use CSS transitions/animation; no measured Core Web Vitals.
- Search is in-memory and small; no DB query performance evidence.
- No caching/CDN/image optimization strategy for future content.

### P.2 SEO

- Metadata, canonical-style `metadataBase`, Open Graph, Twitter, robots, sitemap, and FAQ JSON-LD exist.
- JSON-LD is static today, but future dynamic content would need escaping (`FaqSection.tsx:48-78`).
- No per-content item metadata, structured data for Quran/Hadith, or canonical religious-content URLs.

### P.3 Accessibility

- Skip link, labeled landmarks, ARIA current state, breadcrumb, focus handling, and inert mobile panel are present.
- Duplicate/ambiguous `all-modules-heading` ID needs correction.
- No axe or manual screen-reader audit evidence.

### P.4 i18n

- Locale list and RTL/LTR rules are correct.
- Arabic, Urdu, Hindi, English, and Roman Urdu are modeled.
- Full UI translations are not present; server locale is fixed English; cross-page locale propagation is broken.

### P.5 Mobile

- Responsive E2E passed across mobile viewport earlier.
- Mobile nav is functional with focus management.
- No native app, PWA/offline support, push notifications, or mobile-specific reader features.

## Q. Full Issue Register

Severity definitions:

- **High**: launch blocker, exploitable/security-critical, materially misleading, or prevents reliable CI/production operation.
- **Medium**: correctness, maintainability, product-completeness, or security-hardening issue that should be fixed before scale/launch.
- **Low**: hygiene, robustness, or future-risk issue.

### High severity

| ID | Severity | Area | Issue | Evidence | Recommended fix |
|---|---|---|---|---|---|
| H1 | High | Security | Authentication endpoints have no rate limiting or lockout. | `src/app/api/auth/[...nextauth]/route.ts:1-3`; limiter used by `/api/v1` only | Add per-IP and per-email limits, temporary backoff/lockout, and sign-in audit events. |
| H2 | High | Security | Page-level guards do not check `isActive`/`isSuspended`; API guards do. | `src/server/security/require-user.ts:6-28`; `src/server/security/authorization.ts:39` | Reuse `getApiActor`/`requireApiActor` status logic in page guards. |
| H3 | High | CI | CI workflow would fail because its canonical origin excludes `http://localhost:3000`, which the same-origin unit test expects. | `.github/workflows/ci.yml:33-34`; `tests/security/same-origin.test.ts:6-12`; `src/server/security/same-origin.ts:19-21` | Align CI env with test fixture or make the test derive allowed origin from env. |
| H4 | High | Operations | Compose starts app with `NODE_ENV=production` but omits `TRUST_PROXY`, `CSRF_ALLOWED_ORIGINS`, and `RATE_LIMIT_BACKEND=postgres`. | `Dockerfile:21`; `docker-compose.yml:26-31`; `src/lib/config/env.ts:61-64` | Add required env vars and canonical production URL to deployment config. |
| H5 | High | Runtime/dependencies | `dotenv/config` is imported by runtime code but `dotenv` is a dev dependency. | `src/lib/db/prisma.ts:1`; `package.json:48`; `Dockerfile:8,25` | Move `dotenv` to dependencies or remove it from runtime imports. |
| H6 | High | Security | Host/canonical-origin trust is incomplete; `AUTH_TRUST_HOST` defaults true and no canonical host allowlist is enforced. | `src/lib/config/env.ts:7,53-70`; `src/lib/auth/auth.ts:10`; `docker-compose.yml:29` | Require canonical `AUTH_URL`, set `AUTH_TRUST_HOST=false` unless behind sanitizing proxy, reject unknown hosts at edge. |
| H7 | High | Content | No licensed or qualified-reviewed religious content exists; all content records are demo placeholders. | `prisma/seed.ts:129-195`; module demo notices; `docs/implementation-report.md:60-76` | Acquire licensed sources, perform qualified editorial review, and ingest through CMS only after P1 admin work. |
| H8 | High | CMS | Admin is a protected shell; no editing, review, publishing, moderation, user/role, audit, or donation admin exists. | `src/app/admin/page.tsx:42-51`; `docs/admin-cms-plan.md:38-54,119-135` | Implement the CMS delivery phases in `docs/admin-cms-plan.md` with server-enforced permissions and audit writes. |
| H9 | High | Operations | No production deployment, HTTPS termination, backup/restore, monitoring, rollback, immutable audit shipping, distributed limiting, DB health checks for app, or CDN/cache strategy. | Static review of `Dockerfile`, `docker-compose.yml`, `.github/workflows/ci.yml`, docs; earlier infra audit | Build deployment runbook, backup/restore drill, monitoring/alerting, rollback, proxy/HTTPS config, and operational sign-off. |

### Medium severity

| ID | Severity | Area | Issue | Evidence | Recommended fix |
|---|---|---|---|---|---|
| M1 | Medium | Security | Rate-limit identity can be globally shared or spoofed depending on proxy config. | `src/server/security/client-key.ts:5-10`; `src/lib/config/env.ts:8,61-64` | Use authenticated actor ID plus sanitized configured proxy IP and proxy hop count. |
| M2 | Medium | Security/audit | Audit helpers exist but are not wired into sign-in, sign-out, registration, denials, corrections, role changes, or publishing. | `src/server/security/audit.ts:36-75`; `src/server/services/audit.service.ts:19-27`; route scan | Wire append-only audit writes into real flows and add tests. |
| M3 | Medium | Auth | Registration reveals whether an email exists and has no email verification. | `src/app/api/v1/auth/register/route.ts:24-27` | Return a generic response; add verification before privileged use. |
| M4 | Medium | Validation | `evidenceUrl` uses `z.url()`, which can accept non-HTTP(S) schemes. | `src/server/validators/correction.ts:8` | Restrict to HTTPS or an explicit host/scheme allowlist; validate again at render time. |
| M5 | Medium | Auth | Password validator accepts up to 128 characters while bcrypt truncates at 72 bytes. | `src/server/validators/auth.ts:5`; `src/modules/auth/password.ts:1-10` | Enforce 72-byte maximum or prehash; consider Argon2id. |
| M6 | Medium | Security | CSP matcher excludes `/api`, including Auth.js-rendered pages under `/api/auth/*`. | `src/proxy.ts:31-41`; `next.config.ts:19-21` | Apply CSP to those responses or move auth pages under protected routes. |
| M7 | Medium | Docs | Multiple docs conflict with implemented code. | `docs/security/*`, `docs/architecture/*`, `docs/database/*`, `docs/implementation-report.md:41`; Phase 1.1 report | Correct stale docs or label them historical before using them operationally. |
| M8 | Medium | Database | Lifecycle/provenance constraints allow ambiguity: role reissue after revocation blocked, nullable source/edition weakens uniqueness, multiple canonical/current rows possible, no CHECK constraints. | `prisma/schema.prisma:177-183,301,318,530-537`; migration SQL | Add partial unique indexes/checks before content ingestion. |
| M9 | Medium | Testing | No tests for auth, registration, corrections, validators, `Retry-After`, fail-fast, seed/migration, repositories, publishing, admin, or DB search. | `vitest.config.ts:15`; test inventory | Add targeted tests tied to release gates. |
| M10 | Medium | Operations | Production image copies full dev `node_modules`, including test tooling. | `Dockerfile:8,10,25` | Use production-only install and separate build dependencies. |
| M11 | Medium | Database/config | `SHADOW_DATABASE_URL` required by config and `db:verify` but absent from `.env.example`; current bare `db:verify` fails `P3025`. | `prisma.config.ts:10-13`; `.env.example`; `package.json:25`; verified now | Document the variable and provide a local shadow-DB workflow. |
| M12 | Medium | Toolchain | Node/PostgreSQL versions drift across package, CI, Docker, and deployment docs. | `package.json:7`; `.github/workflows/ci.yml:13,51`; `Dockerfile:2,18`; `docker-compose.yml:4` | Pin one supported Node/PostgreSQL version set. |
| M13 | Medium | i18n | Cross-page locale continuity is broken: selector uses query-only state; server locale is fixed EN; internal links drop `lang`. | `src/lib/i18n/locales.ts:45-52`; `src/components/layout/LanguageSelector.tsx:23-27`; `src/proxy.ts:22` | Persist locale in cookie/path and preserve it in all links; implement full UI translations. |
| M14 | Medium | Accessibility/UI | `all-modules-heading` is duplicated or mis-targeted: homepage CTA points to footer heading; module grids reuse the same ID. | `src/app/(public)/page.tsx:57`; `src/components/layout/SiteFooter.tsx:19`; `src/components/content/ModuleGrid.tsx:6,13` | Give the module grid a unique ID and update the hero CTA target. |
| M15 | Medium | UI/RBAC | Dashboard shows admin link to roles that cannot access `/admin`. | `src/app/dashboard/page.tsx:18-21,45-50`; `src/app/admin/page.tsx:36-38` | Use one shared permission rule for both visibility and access. |
| M16 | Medium | Search | Search is demo in-memory despite schema trigram indexes and docs claiming FTS/trigram search. | `src/modules/search/search.service.ts:1,37-59`; `src/app/api/v1/search/route.ts:20-26` | Implement DB-backed search over published, licensed, reviewed content; correct docs until then. |
| M17 | Medium | Product | Bookmarks, favorites, reading lists, reading progress, and persisted preferences have permissions/schema but no UI or API. | `src/app/dashboard/page.tsx:30-42`; seed permissions in `prisma/seed.ts:29-38` | Implement user feature APIs and UI with ownership checks. |
| M18 | Medium | Legal | Privacy page promises planned account deletion/export but no workflow exists; no final legal review. | `src/app/(public)/privacy/page.tsx:33-36` | Implement deletion/export or remove/qualify the statement; obtain legal review. |

### Low severity

| ID | Severity | Area | Issue | Evidence | Recommended fix |
|---|---|---|---|---|---|
| L1 | Low | Security/SEO | JSON-LD is static today, but dynamic content containing `</script>` would break out. | `src/components/content/FaqSection.tsx:48-56,78` | Escape `<`, `>`, U+2028, U+2029 before JSON injection. |
| L2 | Low | Security | Audit IP/UA hashes use plain SHA-256 and DB rows are mutable by ordinary clients. | `src/server/security/audit.ts:31-34`; `prisma/schema.prisma:683-695` | Use keyed HMAC and append-only storage/roles. |
| L3 | Low | Services | Service APIs accept caller-supplied actor IDs/roles. | `src/server/services/publishing.service.ts:8-13,42-47`; `src/server/services/audit.service.ts:22-26` | Derive/verify actor identity inside services. |
| L4 | Low | CI/deps | CI uses mutable action tags; npm allowlist omits `fsevents`; unexplained `effect` override exists. | `.github/workflows/ci.yml:12-13`; `package.json:58-65` | Pin action SHAs and document/verify allowlist and override. |
| L5 | Low | Testing | E2E uses `networkidle`, retries in CI, and duplicate viewport tests across all projects. | `playwright.config.ts:9,15-28`; `tests/e2e/home.spec.ts:61-62` | Use explicit readiness waits and scope viewport tests to one project. |
| L6 | Low | Testing | Conditional Postgres tests skip on env var presence, not connectivity. | `tests/integration/postgres-rate-limit.test.ts:6` | Probe DB connectivity before running. |
| L7 | Low | Config | Empty-string DSN fallbacks can obscure misconfiguration. | `prisma.config.ts:11-12`; `src/lib/db/prisma.ts:11` | Fail fast with explicit messages. |
| L8 | Low | Docs | Implementation report says `Rate-After`; code sets standard `Retry-After`. | `docs/implementation-report.md:41`; `src/lib/api/response.ts:26` | Correct report wording. |
| L9 | Low | SEO | No escaping strategy for future dynamic structured data; no per-content structured data design. | `src/components/content/FaqSection.tsx:48-78` | Add a serializer and per-content metadata plan. |

## R. Prioritized Task Table

| Priority | Task | Closes issues | Why now | Suggested owner area |
|---|---|---|---|---|
| P0-1 | Fix CI origin mismatch and rerun full CI | H3 | Baseline CI cannot be trusted; blocks all later verification | DevOps |
| P0-2 | Add auth rate limiting/lockout and sign-in audit events | H1, M2 | Login is publicly exposed and brute-forceable | Security/Auth |
| P0-3 | Add status checks to page guards | H2 | Suspended users can retain page access | Security/Auth |
| P0-4 | Fix production env config: Compose, shadow DB, proxy, origins, dotenv, host trust | H4, H5, H6, M11, L7 | Production startup and deployment are unsafe/unreproducible | DevOps/Security |
| P0-5 | Decide launch scope: keep demo-only or delay until content/CMS exist | H7, H8 | Product cannot be presented as a religious reference yet | Product/Editorial |
| P0-6 | Reconcile stale docs after code fixes | M7, L8 | Docs currently misstate security, search, CI, and DB readiness | Docs |
| P1-1 | Implement read-only admin shell routes with fresh permission checks | H8 | Safe foundation for CMS work | Admin/Backend |
| P1-2 | Implement content draft editor with source/license/reference models | H7, H8 | Required before any real content ingestion | Admin/Backend |
| P1-3 | Implement review/publish workflow using existing publishing policy | H8, M2 | Enforces provenance and reviewer independence | Admin/Editorial |
| P1-4 | Wire audit writes into auth, registration, permissions, corrections, and publishing | M2, L2 | Accountability becomes operational | Security/Backend |
| P1-5 | Add registration verification and generic response | M3 | Reduces enumeration and unverified accounts | Auth |
| P1-6 | Restrict evidence URLs and password length | M4, M5 | Closes input/hash mismatches | Security |
| P2-1 | Implement DB-backed published-content search | M16, M8 | Turns search from demo into product feature | Search/Backend |
| P2-2 | Implement bookmarks, favorites, reading lists/progress, preferences | M13, M17 | Core registered-user value | Product/Frontend |
| P2-3 | Fix locale propagation and full translations | M13 | Required for multilingual product promise | Frontend/i18n |
| P2-4 | Fix duplicate ID and admin-link role mismatch | M14, M15 | Accessibility and role clarity | Frontend |
| P2-5 | Expand tests for routes, validators, services, CMS, and locale | M9, L5, L6 | Release confidence | QA |
| P3-1 | Add deployment, backup/restore, monitoring, rollback, HTTPS/CDN runbook | H9, M10, M12 | Production operation readiness | DevOps |
| P3-2 | Add account deletion/export and legal review | M18 | Privacy commitments become real | Legal/Backend |
| P3-3 | Add payment provider/webhooks only after legal/security review | H8 scope | Donations remain safely disabled until then | Payments |
| P3-4 | Harden CI/dependency supply chain | L4 | Reduces mutable dependency/action risk | DevOps |

## S. Delivery Roadmap

### Phase 1.2 — Release-gate hardening

Goal: make the existing foundation reliable and safe enough for internal review.

1. Fix CI origin mismatch and confirm CI green end-to-end.
2. Add auth rate limiting/lockout and audit events.
3. Add user-status checks to page guards.
4. Fix production env fail-fast inputs, Compose, shadow DB, dotenv runtime dependency, proxy trust, and host/canonical URL enforcement.
5. Correct stale docs, especially security, architecture, database, and implementation report wording.
6. Add targeted tests for each fix.
7. Rerun: `npm run check:full`, `npm run db:verify` with an explicit shadow DB, seed twice, and runtime CSP checks.

Exit criteria: all P0 tasks closed; CI green; no known high-severity issue unresolved; demo-only status still explicit.

### Phase 2 — Admin CMS foundation

Goal: make content governance operational without publishing real content.

1. Read-only admin routes for content, sources, licenses, references, reviews, corrections, users, and audit.
2. Draft editor with Zod validation and version records.
3. Source/license/reference management.
4. Translation editor with translator attribution from authenticated actor.
5. Review and publish workflow using `assertCanPublishContent` and `assertCanApproveTranslation`.
6. Audit writes in the same transaction as privileged mutations.

Exit criteria: every privileged route/page fails server-side for unauthenticated/under-privileged/inactive users; no demo record can be published without real provenance and review.

### Phase 3 — Licensed content and user features

Goal: turn the shell into a usable library.

1. Acquire licensed, verified sources and obtain qualified editorial sign-off.
2. Ingest limited Quran/Hadith/Dua/content records through CMS.
3. Implement DB-backed search over published content.
4. Implement bookmarks, favorites, reading lists, progress, and preferences.
5. Complete translations and locale persistence.
6. Add content-level SEO metadata and structured data.

Exit criteria: editorial sign-off recorded; published content has source/license/review/version; user features pass ownership tests.

### Phase 4 — Production launch

Goal: operate safely under public traffic.

1. Deployment pipeline with secrets management.
2. HTTPS termination, canonical host enforcement, and sanitized proxy.
3. Backups, restore drill, monitoring, alerting, error tracking, and rollback.
4. Immutable audit log shipping.
5. Load test, penetration test, accessibility audit, and legal review.
6. Final go/no-go decision.

Exit criteria: launch checklist in section T fully green.

## T. Launch Checklist

| Item | Current status | Evidence / required proof |
|---|---|---|
| Baseline commit exists | PASS | `02217cf` |
| Local typecheck/lint pass | PASS | Verified now |
| Unit tests pass without DB | PASS | 33 passed, 2 skipped |
| Full DB-backed tests pass | PASS earlier | Not re-run now; should be rerun after P0 |
| Prisma schema valid | PASS | Verified now |
| Migration/schema parity with valid shadow DB | PASS earlier | Current bare `db:verify` failed `P3025`; rerun with shadow DB |
| Seed is idempotent and demo-only | PASS earlier | Earlier two-seed verification |
| Build passes | PASS earlier | 27 routes |
| E2E passes | PASS earlier | 18 tests / 3 projects |
| CI green | FAIL | H3 origin mismatch |
| Production config fail-fast can start successfully | FAIL | H4, H5, H6 |
| Auth rate limiting/lockout | FAIL | H1 |
| Page-level suspended-user enforcement | FAIL | H2 |
| Audit logging wired into real flows | FAIL | M2 |
| Licensed religious content | FAIL | H7 |
| Qualified editorial sign-off | FAIL | Section K |
| Admin CMS | FAIL | H8 |
| Search over real content | FAIL | M16 |
| Account deletion/export | FAIL | M18 |
| Payment provider | NOT APPLICABLE until enabled | Donate page correctly disables payments |
| HTTPS/canonical host/proxy hardening | FAIL | H6, H9 |
| Backup/restore drill | FAIL | H9 |
| Monitoring/alerting/error tracking | FAIL | H9 |
| Rollback procedure | FAIL | H9 |
| Penetration test | FAIL | Not performed |
| Accessibility audit | FAIL | Not performed |
| Legal review | FAIL | Not performed |
| Documentation reconciled with code | FAIL | M7 |

## U. Unverified or Unsupported Claims

| Claim | Status | Evidence |
|---|---|---|
| “CI pipeline passes” | Contradicted | CI env simulation failed `tests/security/same-origin.test.ts`. |
| “Clean-DB migration and seed reproducible from repo alone” | Unverified | Requires external DB/shadow env not committed. |
| “PostgreSQL FTS + trigram search implemented” | Unsupported | Actual search service imports demo index and filters in memory. |
| “Repositories are the only layer that constructs Prisma queries” | Unsupported | Routes/auth/security helpers use Prisma directly. |
| “Pagination for all collection queries” | Unsupported | Not implemented in visible routes/services. |
| “Audit logging is implemented” | Partial | Helpers and tables exist; no real flow call sites. |
| “CSP nonce pending / unsafe-inline remains” | Stale | Runtime checks confirmed nonce CSP active. |
| “Rate-After header” | Incorrect | Code uses `Retry-After`. |
| “Full UI translations available” | Unsupported | Server locale fixed EN; no translation catalogs found. |
| “Production deployment ready” | Unsupported | No deployment/backup/monitoring evidence. |
| “Public religious reference ready” | Contradicted | Site and seed explicitly state demonstration-only. |

## V. Decision Criteria

A future launch decision should require all of the following:

1. All P0 issues closed and verified by tests plus runtime checks.
2. CI fully green with no skipped critical checks.
3. `db:verify` green with an explicit shadow database, and seed verified twice.
4. Auth rate limiting, lockout, status checks, and audit events verified.
5. Production config demonstrated with a safe canonical URL, proxy settings, and secrets management.
6. At least one real licensed content item ingested through the CMS with source, license, provenance, reviewer, and version evidence.
7. Admin permissions tested for unauthenticated, under-privileged, inactive, and expired-role users.
8. Backup/restore drill completed and documented.
9. HTTPS, monitoring, alerting, error tracking, and rollback verified.
10. Legal, editorial, security, and accessibility sign-off recorded.

If any criterion is missing, the correct status remains “foundation/demo build”, not “public product”.

## W. Final Verdict

ILM is a **well-structured foundation with strong local verification and several high-value security primitives**, but it is **not ready for public launch or real religious content publication**.

The immediate blockers are not visual polish: they are CI correctness, auth hardening, production configuration, audit wiring, CMS implementation, licensed content acquisition/editorial review, and operational readiness. Completing section R’s P0 items would make the foundation trustworthy for internal review. Completing phases 2-4 would make the project a credible public Islamic knowledge platform.

Recommended next command after remediation begins: rerun the full gate with `npm run check:full` plus a shadow-DB-backed `npm run db:verify`, then regenerate this audit or append a verification addendum with current evidence.
