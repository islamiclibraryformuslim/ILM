# Phase 1 Batch 1 Authorization Proposal

Status: **PROPOSED ONLY — NOT AUTHORIZED**.

This document defines a future content-free implementation batch. It is not an authorization statement and must not be treated as permission to code.

## Proposed batch

- **Phase:** Phase 1
- **Batch:** 1 — Route Skeleton and Truthful Unavailable States
- **Objective:** Replace the demo-only Quran route shape with a safe route skeleton and truthful unavailable states, without religious content.

This batch is the closest documented next implementation step to `phase-1-implementation-plan.md:88-114`. It is not a functional Quran reader.

## Why this batch is proposed

- The current `/quran` page is a demo module page (`src/app/(public)/quran/page.tsx:10-11`).
- `tests/e2e/home.spec.ts:37-42` asserts demonstration content on `/quran`.
- `quran-reader-mvp-specification.md:137-150` identifies shell/navigation, route guards, empty/loading/error/unavailable states, RTL containers, and content-free tests as safe to design/build when a future workstream is authorized.
- Source/content approval is still `NOT APPROVED`, so no text payload may be used.

## Proposed scope, if separately authorized

Permitted subjects only after an explicit authorization statement:

- Quran route skeleton:
  - `/quran`
  - `/quran/surah/[slug]`
  - `/quran/surah/[slug]/[ayahNumber]`
  - `/quran/juz/[juzNumber]`
- Quran module shell within the existing public App Router group.
- Truthful unavailable/empty states using ILM-owned copy only.
- Loading and error states.
- Basic route/navigation handling within existing shell components.
- Responsive layout scaffolding using existing UI primitives.
- Accessibility foundations: semantic headings, landmarks, focusable controls, meaningful link text, `lang`/`dir` where relevant.
- Content-free tests asserting that no fabricated ayah/translation text is rendered.
- Minimal test updates if the demonstration-content assertion must be adjusted while remaining truthful.
- `src/components/quran/QuranUnavailable.tsx` or equivalent unavailable-state component.

## Explicit exclusions

The first batch must not include:

- Quran text.
- Translation text.
- Transliteration.
- Audio.
- Tafsir.
- Word-by-word Quran analysis.
- Morphology/syntax.
- Quran search.
- Verse data.
- Page-based Mushaf.
- Juz data.
- Bookmark persistence.
- Reading progress.
- Notes.
- Personalization.
- Content ingestion.
- Source downloads.
- Database schema changes.
- Database migrations.
- CMS.
- Publication workflow.
- API integrations or provider calls.
- Mobile application work.
- Offline functionality.
- New dependencies.
- New fonts or tied assets.
- Any religious content payload.

## Permitted files/directories, if authorized

Only these areas are candidates:

- `src/app/(public)/quran/`
- `src/components/quran/` for unavailable/shell-only components
- content-free test files under existing test directories
- minimal existing E2E updates required to keep assertions truthful

Forbidden areas:

- `prisma/schema.prisma`
- `prisma/migrations/`
- any `data/` or content ingestion directory
- source/license record creation with production claims
- provider SDKs/API clients
- `next-env.d.ts`
- dependency/config files unless explicitly listed in a future authorization
- unrelated status/docs outside the authorized batch

## Dependencies

- No new dependencies.
- No provider/network data calls.
- No database access required.
- No schema/version change.
- No migration.
- Use existing shell, navigation, UI primitives, and test setup.

## Acceptance criteria, if authorized

- All planned routes render truthful unavailable/not-found states when no published content exists.
- Invalid route parameters do not crash.
- No route displays Quranic verses, translations, tafsir, audio, or fabricated metadata.
- No placeholder ayahs or sample translations are present.
- Existing public shell and navigation continue to render.
- Primary navigation and no-`More` invariant remain intact.
- Basic responsive scaffolding exists without runtime parity claims.
- Accessibility foundations are present.
- Tests assert absence of fabricated religious content.
- `npm run typecheck`, `npm run lint`, and `npm run test` pass.
- Git diff contains only authorized files.
- Pre-existing `next-env.d.ts` modification remains untouched.

## Verification commands, if authorized

- `npm run typecheck`
- `npm run lint`
- `npm run test`
- optional browser/E2E: `npm run test:e2e` if environment supports it
- `git status --short --untracked-files=all`
- `git diff --name-only`
- `git diff --cached --name-only`

Do not claim screenshots, viewport parity, audio behavior, or reference-site interaction parity unless actually executed.

## Git safeguards

- Do not stage or commit.
- Do not push.
- Do not reset, clean, checkout-discard, or restore-discard.
- Do not modify or overwrite `next-env.d.ts`.
- Do not alter frozen Phase 0/0.5/0.6 documents.
- Do not include generated artifacts unrelated to the batch.

## Stop conditions

Stop immediately if the work would:

- add or display any religious content;
- download or ingest source data;
- call a provider API;
- change schema, migrations, dependencies, or config outside explicit authorization;
- implement CMS, review, publication, or ingestion workflows;
- add tafsir, audio, word-by-word, morphology, transliteration, page view, search, bookmarks, progress, notes, or personalization;
- claim runtime/browser parity without real verification;
- touch `next-env.d.ts`;
- commit, push, reset, clean, or discard changes.

## Required future authorization statement

A future authorization must explicitly state:

1. Exact phase and batch: Phase 1 Batch 1 only.
2. Objective: content-free route skeleton and truthful unavailable states.
3. Permitted files/directories.
4. Forbidden files/directories.
5. Permitted dependencies: none.
6. Scope exclusions listed above.
7. Required tests.
8. Verification commands.
9. Acceptance criteria.
10. Git safeguards.
11. Schema changes permitted: **no**.
12. Content/data changes permitted: **no**.
13. Religious content display permitted: **no**.
14. Stop conditions.
15. Whether commit/push is permitted: default **no**.

Until such an authorization is issued, this proposal remains inactive.
