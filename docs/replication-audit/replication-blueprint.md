# Quran.com-Inspired ILM Replication Blueprint

Audit date: 2026-11-28

## Objective

Adapt the useful information architecture, reading patterns, and discovery flows observed on Quran.com into ILM without copying content, assets, code, branding, or unverified claims.

This blueprint is a recommendation document only. It does not authorize source edits or content ingestion.

## Design principles

1. **Reading first**: Quran reading routes and controls should be directly reachable from the homepage and primary navigation.
2. **Provenance before content**: no verse, translation, tafsir, recitation, hadith grade, or dua is displayed until source/license/reviewer records are complete.
3. **Separate evidence types**: Arabic text, translation, transliteration, tafsir, editorial explanation, and scholarly opinions remain distinct entities.
4. **Shared shell**: primary navigation belongs in the shared layout, not per-page components.
5. **Intentional auth exception**: auth pages may remain visually distinct, but the exception must be explicit and audited.
6. **Progressive enhancement**: guest users can read; account users can personalize after explicit sign-in.
7. **Accessible accents**: use `#7a5b1f` for small text/meaningful borders on light surfaces; reserve `#c6a45a` for decoration and dark-surface accents.
8. **No scraping**: reference pages inform structure only.

## Recommended global information architecture

### Primary navigation

Retain the approved ILM primary navigation:

- Home
- Quran
- Hadith
- Teachings
- Daily Life
- Categories

Do not reintroduce `More`. Categories should expose actual modules rather than placeholder content.

### Shell policy

- Root layout remains responsible for metadata, locale attributes, and global effects.
- `AppFrame` remains the shared public/app shell.
- Verify that header, primary nav, mobile nav, footer, skip link, and language controls are present on all public/app routes.
- Treat `(auth)` as a deliberate shell exception with a clear back-to-home path.
- Keep navigation definitions in `src/modules/navigation/catalog.ts` or a dedicated config consumed by layout components.

### Secondary navigation

Each major module should own a small, explicit secondary nav:

- Quran: Surah, Juz, Page, Search, Study, Bookmarks.
- Hadith: Collections, Books, Search, Grading Guide.
- Dua: Collections, Categories, Search.
- Teachings/Daily Life/Concepts/Prophets: Topics and related references.
- Categories: module directory and topic directory.

## Quran route model

Recommended route family, adapted to ILM's existing `/quran` module:

```text
/quran
/quran/surah/[slug]
/quran/surah/[slug]/[ayahNumber]
/quran/juz/[juzNumber]
/quran/page/[pageNumber]
/quran/search
/quran/bookmarks
/quran/collections
/quran/[slug]/info
/quran/[slug]/[ayahNumber]/tafsir
/quran/[slug]/[ayahNumber]/study
```

Route names are proposals. Final slugs should respect existing route conventions and avoid breaking current public URLs.

## Reader composition

A ILM reader should be composed from explicit, replaceable panels:

1. **Context bar**
   - Surah name/number, juz/page, reading position, translation language, reciter.
   - Back/continue-reading affordance.
2. **Arabic reading surface**
   - Arabic script with RTL support.
   - Configurable font size and mushaf/page mode.
   - Tajweed rendering only if source data and license support it.
3. **Word-by-word layer**
   - Token boundaries, meanings, pronunciation, and morphology as optional data.
   - No inferred meanings without source records.
4. **Translation panel**
   - Named translation/source/edition and attribution.
   - Selector only among licensed translations.
5. **Audio panel**
   - Licensed reciter/audio source.
   - Play/pause, surah/ayah offsets, repeat, and optional ayah highlighting.
6. **Study panel**
   - Tafsir layers, lessons, reflections, related verses, hadith references, copy/share.
   - Guest-safe actions; account-only persistence.
7. **Personal reading tools**
   - Bookmarks, collections, notes, reading progress, and preferences.
   - Server-side ownership checks and guest-to-account merge policy.

## Data contracts required before UI

The following records are prerequisites for real reader UI:

- `Source`: name, author/institution, publisher, edition, copyright holder, license, attribution text, permissions, URL, verification status.
- `Translation`: language, source, edition, translator, license, attribution, review status, version snapshot.
- `Recitation`: reciter, style, source, license, audio URL/provider, verification status.
- `Tafsir`: source, author, edition, language, license, attribution, reviewer, version.
- `QuranText`: canonical reference, surah/ayah identity, text version, immutable source identity.
- `WordToken`: ayah reference, token position, Arabic token, meaning source, pronunciation source if any.
- `StudyMaterial`: tafsir/lesson/reflection/related-reference entities kept separate.
- `Bookmark` / `Collection`: owner, ayah reference, labels, visibility, audit fields.
- `ReadingProgress`: owner/guest session, last surah/ayah/page/juz, timestamp, privacy policy.
- `SearchDocument`: normalized search text, aliases, references, source identity, no in-place mutation of canonical text.

These contracts align with the existing schema direction documented in `docs/architecture/system-architecture.md:69-82` and the evidence separation rules in `docs/content/editorial-policy.md:19-30`.

## Content workflow

Use ILM's documented publishing state machine rather than direct publication:

```text
draft -> translated -> referenced -> reviewed -> approved -> published -> archived
```

Requirements:

- Server-side enforcement only.
- Source and license verified before publication.
- Translator cannot approve their own translation.
- Research Reviewer approval for religious authenticity.
- Version snapshot and immutable audit record on publication.
- No bare hadith grade without grader/source/edition/notes (`docs/content/editorial-policy.md:47-52`).

## Responsive behavior to verify after implementation

| Breakpoint | Reader expectation | Primary nav expectation |
|---|---|---|
| Desktop | Context bar plus reading/study panels side by side | Full horizontal primary nav |
| Tablet | Reading surface primary; study/translation panels in drawer or stacked layout | Collapsible nav with clear labels |
| Mobile | Single-column reading with sticky context and bottom/side study access | Accessible mobile nav; no `More` fallback |

These are requirements to test, not current verified behaviors.

## Accessibility requirements

- Keyboard-operable nav, tabs, selectors, drawers, and audio controls.
- Visible focus states using contrast-safe tokens.
- Skip link in shared shell.
- Correct `lang` and `dir` per locale/text surface.
- Arabic text must not inherit LTR-only layout assumptions.
- Meaningful color never relies on gold `#c6a45a` on ivory/white.
- Screen-reader labels for reader controls and ayah actions.
- No unlabeled icon-only controls.

## SEO and metadata

- Root metadata already exists (`src/app/layout.tsx:9-56`).
- Reader routes should add per-surah/ayah/page metadata only after verified names/references exist.
- Do not generate fabricated descriptions or snippets.
- Canonical URLs should be defined for duplicate numeric/slug routes.
- OpenGraph images must use ILM-owned assets.

## Explicit non-goals for this blueprint

- No visual pixel-matching to Quran.com.
- No copied Quran.com code, text, images, audio, or branding.
- No claim that static-fetch observations prove interactive behavior.
- No production launch until licensing, reviewer workflow, backup/restore, security, accessibility, and responsive verification are complete.
