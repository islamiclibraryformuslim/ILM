# Implementation Roadmap for Quran.com-Inspired ILM Features

Audit date: 2026-11-28

This roadmap is a planning artifact. It does not authorize implementation in this audit workstream.

## Phase 0: Decisions and licensing gate

**Outcome:** decide what ILM will adapt and what content sources may be used.

- Confirm that the target is structural/UX parity, not visual or content cloning.
- Approve source/license records for any Quran text, translation, tafsir, recitation, dua, or hadith data.
- Confirm attribution text, edition identity, and redistribution permissions.
- Define which observed features are out of scope for ILM: radio, calendar, certain social links, donation destination.
- Document all unverified reference behaviors before design commits.

**Exit criteria:** no production content enters the repository without a verified source/license/reviewer record.

## Phase 1: Shared shell and navigation reconciliation

**Outcome:** one predictable global shell.

- Audit the actual rendered header/nav/footer on public, app, and auth routes.
- Consolidate primary navigation in shared layout components.
- Keep `More` removed.
- Make Categories a real module directory.
- Verify desktop/tablet/mobile and keyboard behavior.
- Preserve the auth split-screen as an explicit exception or bring it into the shell by product decision.

**Evidence anchors:** `src/app/layout.tsx:58-69`, `src/app/(public)/layout.tsx:4-5`, `src/app/(app)/layout.tsx:4-5`, `src/app/(auth)/layout.tsx:7-54`.

**Exit criteria:** navigation exists once in the layout, works across breakpoints, and has no duplicate/mobile-only dead ends.

## Phase 2: Quran data foundation

**Outcome:** trusted data before reader UI.

- Implement/verify surah, ayah, juz, page, translation, transliteration, tafsir, recitation, and study-material contracts.
- Keep canonical Arabic, translation, transliteration, tafsir, and editorial explanation separate.
- Add immutable source/version identifiers.
- Add ingestion validation and publication gates.
- Add no fabricated sample verses or grades.

**Evidence anchors:** `docs/architecture/system-architecture.md:69-82`, `docs/content/editorial-policy.md:7-30`, `docs/content/source-licensing.md:3-41`.

**Exit criteria:** a licensed, reviewed, attributable content set can be published and traced end-to-end.

## Phase 3: Quran reader MVP

**Outcome:** a real reading surface.

- Routes for `/quran`, surah, ayah, juz, and page.
- Arabic reading surface with correct RTL handling.
- Translation panel with named source/edition.
- Ayah context actions: share, copy, context, study.
- Continue Reading using server-side progress after sign-in and safe guest state where applicable.
- SEO metadata per verified surah/ayah.

**Exit criteria:** a user can read a complete verified surah in Arabic and a licensed translation, navigate by surah/juz/page, and open ayah context.

## Phase 4: Tafsir, word-by-word, and study mode

**Outcome:** ayah-centered study tools.

- Word-token display with source-backed meanings/pronunciation only.
- Tafsir layers and source/language selectors.
- Lessons/reflections/related verses/hadith references kept as separate entities.
- Study drawer/panel accessible from ayah number as described on Quran.com product updates.
- Copy/share/bookmark actions with provenance preserved.

**Exit criteria:** study panels never merge source types and all displayed explanations have attribution/review state.

## Phase 5: Search and discovery

**Outcome:** useful search and topic entry points.

- Production search over Quran text, translations, tafsir, duas, and topics.
- Filters by source/translation/module/reference.
- Result snippets with identifier and source attribution.
- Query validation, rate limiting, and abuse protection.
- Explore/topics and category pages linked to verified content.

**Evidence anchors:** `src/app/api/v1/search/route.ts` exists; current implementation is demo-level.

**Exit criteria:** search results are traceable, license-aware, and verified for exact/fuzzy/Arabic/Latin-query behavior.

## Phase 6: Personalization

**Outcome:** authenticated and guest-safe reading continuity.

- Bookmarks and collections.
- Multiple collections, create/remove/rename behavior.
- Reading progress/history with privacy controls.
- Preferences for translation, reciter, font size, layout, and theme.
- Guest-to-account merge policy.
- Server-side ownership checks.

**Evidence anchors:** schema includes `Bookmark`, `ReadingList`, `ReadingProgress`, `UserPreference`, `FavoriteDua` (`docs/architecture/system-architecture.md:78`).

**Exit criteria:** personalization works across devices for signed-in users and does not expose private state.

## Phase 7: Audio and recitation

**Outcome:** licensed recitation playback.

- Reciter catalog with source/license metadata.
- Player with play/pause, repeat, and ayah offsets.
- Radio/station feature only if product-approved and licensed.
- No download/offline behavior unless rights are explicit.

**Exit criteria:** every audio item has a named reciter, source, license, and playback behavior verified in browser.

## Phase 8: Admin CMS and reviewer workflow

**Outcome:** operational content management.

- Ingestion, translation, reference, review, approval, publish, archive workflow.
- Research Reviewer approval separate from editorial roles.
- Immutable audit records.
- Correction submissions remain evidence intake and never directly alter published content.

**Evidence anchors:** `docs/content/editorial-policy.md:31-45`, `docs/content/editorial-policy.md:66-68`, `docs/architecture/module-boundaries.md:53-60`.

**Exit criteria:** no content can bypass server-side publication gates.

## Phase 9: Verification and launch readiness

**Outcome:** proof, not assumptions.

- Run existing typecheck/lint/test/build commands in an allowed workstream.
- Run Playwright smoke flows for desktop/tablet/mobile.
- Verify keyboard nav, screen-reader labels, focus states, contrast, RTL, and Arabic rendering.
- Verify search, audio, study mode, bookmarks, collections, progress, and auth flows in browser.
- Confirm backups, restore, rate-limit production adapter, secrets, and monitoring.
- Reconcile all status docs with verified implementation state.

**Exit criteria:** no launch claim until both content and technical gates pass.

## Suggested sequencing rationale

1. Navigation can be corrected before content exists.
2. Reader UI without trusted data would violate ILM's editorial policy.
3. Study/search/personalization depend on stable content identity and references.
4. Audio and advanced discovery are high-value but must wait for licensing.
5. Verification should be continuous, with a final launch gate.
