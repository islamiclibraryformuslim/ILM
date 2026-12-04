# Phase 1 Implementation Plan — Quran Reader MVP

Status: planning-only handoff. No batch in this plan is authorized by Phase 0.6. Start only after the remaining approval gates in `phase-0.6-blocker-register.md` are closed and a later instruction explicitly authorizes implementation.

## Guiding constraints

- Keep the existing modular monolith and public App Router structure.
- Do not put provider requests in client components.
- Do not download, scrape, or ship source content until an approved ingestion batch is authorized.
- Do not add tafsir, audio, morphology, word-by-word, transliteration, search, bookmarks, personalization, or page-level mushaf features.
- Do not commit, stage, reset, or clean the pre-existing `next-env.d.ts` modification unless explicitly instructed.
- Keep Phase 0 and Phase 0.5 audit documents unchanged.
- Use existing UI primitives where possible: `Container`, `PageHero`, `SectionHeading`, `ReadingPanel`, `StatePanel`, `Card`, `Breadcrumbs`, and `ActionLink`.
- Preserve existing navigation invariants covered by `tests/e2e/home.spec.ts`.

## Likely files and components

Only create these when implementation is authorized.

### Existing files likely to change

- `src/app/(public)/quran/page.tsx` — replace demo hub with data-backed hub or truthful unavailable state.
- `src/modules/navigation/catalog.ts` — only if the Quran entry/description must be updated; avoid unnecessary churn.
- `prisma/schema.prisma` — only in the schema batch and only after source approval.
- `tests/e2e/home.spec.ts` — only if navigation assertions must expand; do not weaken the no-`More` invariant.

### New route files

- `src/app/(public)/quran/surah/[slug]/page.tsx`
- `src/app/(public)/quran/surah/[slug]/[ayahNumber]/page.tsx`
- `src/app/(public)/quran/juz/[juzNumber]/page.tsx`
- `src/app/(public)/quran/loading.tsx` if needed.

### New Quran module files

- `src/modules/quran/types.ts`
- `src/modules/quran/quran.service.ts`
- `src/modules/quran/source-registry.ts`
- `src/modules/quran/routes.ts`

### New server files

- `src/server/repositories/quran.repository.ts`
- `src/server/validators/quran.ts`
- `src/server/services/quran-import.service.ts`
- `src/server/services/quran-publication.service.ts`

### New components

- `src/components/quran/QuranHub.tsx`
- `src/components/quran/SurahReader.tsx`
- `src/components/quran/AyahRow.tsx`
- `src/components/quran/JuzReader.tsx`
- `src/components/quran/SourceAttribution.tsx`
- `src/components/quran/QuranUnavailable.tsx`

### New tests

- Unit tests for slug/ayah/juz validation and ordering.
- Unit/integration tests for publication filtering and provenance completeness.
- Component tests for unavailable states and attribution rendering if the test setup supports them.
- `tests/e2e/quran.spec.ts` for hub navigation, surah reading, ayah anchors, juz navigation, RTL container direction, and keyboard access.

### Source records

- A source registry in code containing provider metadata, URLs, version, license, checksum, and attribution text only.
- No raw source file, snapshot, or content dump should be added unless a later instruction explicitly permits it.

## Batch 0 — approval gates

Purpose: make implementation safe to start.

Actions:

1. Approve Tanzil Uthmani v1.1 Arabic text source and exact download options.
2. Select the single QuranEnc translation edition and record publisher, version/date, transcript info, and source URL.
3. Confirm QuranEnc terms directly.
4. Confirm Tanzil metadata reuse/attribution.
5. Confirm or reject any new Arabic font asset.
6. Decide whether QF content is out of scope for Phase 1; default is out of scope unless redistribution clarification is obtained.
7. Assign a reviewer for content verification.

Stop check:

- If any gate is unresolved for Arabic text, translation, metadata, or attribution, do not start Batch 4 or later.
- Route/shell work in Batches 1–3 may proceed only if a later implementation instruction allows it, but public content must remain unavailable.

## Batch 1 — route skeleton and truthful unavailable states

Purpose: replace the demo-only route shape without introducing fake content.

Likely changes:

- Add route files listed above.
- Update `src/app/(public)/quran/page.tsx`.
- Add `QuranUnavailable.tsx`.
- Keep `DemoNotice` behavior or equivalent truthful no-content messaging until publication gates pass.

Acceptance:

- All planned routes resolve to safe unavailable/not-found states when no published content exists.
- Invalid route parameters do not crash.
- No Quranic text, fabricated ayahs, or placeholder translations are displayed.
- Existing public shell and navigation still render.

Verification:

- `npm run typecheck`
- `npm run lint`
- `npm run test`

Stop check:

- No source data, schema change, or translation content was added.

## Batch 2 — domain types and route contracts

Purpose: define the minimal domain surface before database or UI work.

Likely changes:

- `src/modules/quran/types.ts`
- `src/modules/quran/routes.ts`
- `src/modules/quran/source-registry.ts`
- `src/server/validators/quran.ts`

Acceptance:

- Types cover chapter, verse, division metadata, provenance, review state, and publication state.
- Validators reject invalid surah numbers, ayah numbers, juz numbers, and malformed slugs.
- Source registry contains metadata and attribution only, not source content.
- No UI depends on raw provider fields.

Verification:

- `npm run typecheck`
- `npm run lint`
- Unit tests for validators and route helpers.

Stop check:

- Domain design matches `quran-reader-mvp-final-spec.md`; no extra MVP features are encoded.

## Batch 3 — minimal persistence model

Purpose: add the smallest database model needed for provenance-backed content.

Likely changes:

- `prisma/schema.prisma`
- new migration under `prisma/migrations/`
- `src/server/repositories/quran.repository.ts`

Acceptance:

- Records can represent chapter, verse, division metadata, source/provenance, review state, and publication state.
- Every public-facing record can be tied to provenance.
- Repository methods can fetch only `PUBLISHED` content for public routes.
- No raw blob field is required for MVP.
- Migration is reviewed before application.

Verification:

- `npm run prisma:validate`
- `npm run db:verify`
- `npm run typecheck`
- `npm run lint`

Stop check:

- No migration is applied to a shared environment without explicit authorization.
- No content rows are inserted in this batch.

## Batch 4 — reviewed import and publication gate

Purpose: create the ingestion path only after approvals are closed.

Likely changes:

- `src/server/services/quran-import.service.ts`
- `src/server/services/quran-publication.service.ts`
- integration with `src/modules/content/publishing-policy.ts`
- integration with `src/server/services/publishing.service.ts` and `src/server/services/audit.service.ts`
- reviewer authorization via existing auth/RBAC modules

Acceptance:

- Import requires source ID, version, checksum, fetched timestamp, license, and attribution.
- Imported records default to non-public state.
- Reviewer approval is required before `PUBLISHED`.
- Changing source version invalidates prior publication or requires re-review.
- Failed checksum or missing provenance blocks import/publication.
- No source endpoint is called from client code.
- No scraping or dynamic live fetch is used for public rendering.

Verification:

- Unit/integration tests for missing provenance, invalid checksum, non-reviewer publishing, and version change.
- `npm run typecheck`, `npm run lint`, `npm run test`.

Stop check:

- Do not run import against production or shared data without explicit authorization.
- Do not publish generated, guessed, or model-written content.

## Batch 5 — reader components

Purpose: render only approved data.

Likely changes:

- `src/components/quran/QuranHub.tsx`
- `src/components/quran/SurahReader.tsx`
- `src/components/quran/AyahRow.tsx`
- `src/components/quran/JuzReader.tsx`
- `src/components/quran/SourceAttribution.tsx`

Acceptance:

- Components receive typed view models from the Quran module/server layer.
- Arabic text container uses RTL; surrounding English UI remains unaffected.
- Translation is labeled as meanings/translation.
- Source attribution is visible.
- No component contains hardcoded Quran text.
- No excluded feature UI appears.

Verification:

- `npm run typecheck`, `npm run lint`, component/unit tests where configured.

Stop check:

- If content is not published, components must not be reachable with real data; unavailable states remain.

## Batch 6 — wire public routes

Purpose: connect reader pages to repository-backed published data.

Likely changes:

- Four route files from Batch 1.
- Server-side data loading through the Quran service/repository.
- Metadata helpers for page titles/descriptions where the app already uses them.

Acceptance:

- `/quran` lists published surahs only.
- `/quran/surah/[slug]` renders published ayahs in order.
- `/quran/surah/[slug]/[ayahNumber]` resolves the requested ayah safely.
- `/quran/juz/[juzNumber]` renders approved juz sequence.
- Unpublished or invalid routes use truthful unavailable/not-found states.
- No route exposes draft/archived content.

Verification:

- `npm run typecheck`, `npm run lint`, `npm run test`, `npm run build`.

Stop check:

- Review Git diff carefully; no unrelated files or the pre-existing `next-env.d.ts` modification should be staged or altered.

## Batch 7 — tests and QA

Purpose: prove behavior without overstating unsupported verification.

Likely changes:

- New unit/integration tests.
- `tests/e2e/quran.spec.ts`.
- Minimal updates to existing E2E only if needed for new nav links.

Acceptance:

- Tests cover route validation, publication filtering, missing provenance, ordering, unavailable states, attribution, and no-excluded-feature assertions where practical.
- E2E covers browser-backed navigation, responsive layout checks, RTL rendering, anchor behavior, and keyboard focus.
- Home navigation/no-`More` invariant remains intact.

Verification:

- `npm run test`
- `npm run test:e2e`
- `npm run build`
- Full environment check: `npm run check:full` if the environment supports Playwright and database verification.

Stop check:

- Do not claim screenshots, viewport tests, audio behavior, or reference-site interaction parity unless actually executed in a browser-enabled phase.

## Batch 8 — final review and handoff

Purpose: close implementation evidence.

Actions:

1. Inspect `git status --short --untracked-files=all`.
2. Inspect diff and confirm only intended files changed.
3. Confirm Phase 0/0.5 audit docs unchanged.
4. Confirm no commits or pushes unless explicitly requested.
5. Record provider version/checksum/reviewer status for published content.
6. Record any unresolved browser/manual QA gaps.

Final verification commands:

- `npm run typecheck`
- `npm run lint`
- `npm run test`
- `npm run build`
- `npm run db:verify`
- `npm run test:e2e` where supported

## Rollback boundaries

- Batch 1 changes can be reverted without touching schema/data.
- Batch 2 changes can be reverted without touching schema/data.
- Batch 3 migration must be reviewed before application; reverting after application needs an explicit migration strategy.
- Batch 4 import/publication changes must not be run against shared data until approved.
- Batch 5 components are inert without published data.
- Batch 6 wire-up is the first user-visible content change; keep the demo/unavailable state until production and reviewer gates pass.
- Batch 7/8 only add verification and documentation beyond the safe wired reader.

## Scope guard for implementers

If a task appears to require tafsir, audio, timestamps, morphology, word-by-word data, transliteration, search, bookmarks, personalization, page maps, scraping, ad placement around translations, or a new font asset, stop and request a separate phase decision.
