# Quran Reader MVP Final Specification — Phase 0.6

Status: frozen design specification for the first safe Quran Reader slice. This document authorizes planning only; it does not authorize source download, content ingestion, schema changes, or implementation.

## Product intent

Deliver a small, authentic, read-only Quran experience inside ILM that replaces the current demo-only `/quran` page with a hub, surah reading views, ayah anchors, and juz navigation. The first slice must prove content integrity and legal traceability before expanding into study features.

## Frozen MVP scope

### Included

- `/quran` hub with the 114 surahs.
- `/quran/surah/[slug]` surah reading view.
- `/quran/surah/[slug]/[ayahNumber]` ayah anchor view.
- `/quran/juz/[juzNumber]` juz reading view.
- Verbatim Uthmani Arabic text from the approved Tanzil source.
- One verbatim translation stream from the approved QuranEnc edition.
- Structural metadata: surah number, ayah count, revelation order, Arabic/English names, juz/hizb/ruku where supplied by the source.
- Source attribution and provenance display.
- Publication gate requiring reviewer-approved content only.
- Empty, not-found, and unpublished-state handling.
- Responsive behavior within the existing ILM shell.
- Accessibility basics: semantic headings, landmarks, link text, keyboard-focusable controls, sufficient contrast.

### Excluded

- Tafsir.
- Audio recitation and verse/word timestamps.
- Morphology, syntax, grammar, and word-by-word study tools.
- Transliteration of Quran text.
- Mushaf page-by-page viewing.
- Search.
- Bookmarks, collections, notes, and personalization.
- Continue-reading state.
- Admin CMS.
- Multiple translation editions.
- Scraping, crawling, AI-generated text, placeholder Quranic text, or guessed punctuation.
- Bundled raw provider snapshots or unapproved datasets.
- Advertising around translations.
- Any content that has not passed provenance and reviewer gates.

## Route specification

| Route | Purpose | Required content | Success condition |
| --- | --- | --- | --- |
| `/quran` | Hub/list of all 114 surahs | Published surah metadata | User can see surahs and navigate to a surah or juz |
| `/quran/surah/[slug]` | Read a surah in order | Published surah metadata and all published ayah rows for that surah | User can read Arabic text and the single translation stream in ayah order |
| `/quran/surah/[slug]/[ayahNumber]` | Direct ayah anchor/deep link | One published ayah plus surah context | The requested ayah is highlighted or scroll target is prepared without changing text |
| `/quran/juz/[juzNumber]` | Read ayahs in juz order | Published juz boundary metadata and ayah rows in the juz | User can read the juz sequence using approved metadata only |

Route rules:

- Invalid slugs, invalid ayah numbers, invalid juz numbers, and unpublished content must render a safe not-found/unavailable state.
- No route may synthesize missing ayahs or metadata.
- Page-level reading remains out of scope.
- Search and bookmark UI must not be introduced as hidden placeholders.

## Content contract

The implementation plan may refine names, but every published content record must carry enough information to satisfy provenance and display obligations.

### Required fields

- Chapter:
  - stable ID and number `1..114`.
  - slug used by routes.
  - name in Arabic and English.
  - revelation order where source supplies it.
  - ayah count where source supplies it.
  - source/provenance reference.
- Verse:
  - stable ID.
  - chapter ID.
  - verse number.
  - canonical key such as `chapter:verse` for display/deep links.
  - verbatim Arabic Uthmani text from the approved source.
  - verbatim translation text from the approved edition.
  - source/provenance references for both text and translation.
- Division metadata:
  - juz number.
  - hizb/quarter/ruku/manzil where source supplies them.
  - no inferred page equivalence.
- Source/provenance:
  - provider name.
  - source URL.
  - license URL.
  - edition/resource ID.
  - version or issue date.
  - fetched timestamp.
  - checksum of imported source artifact.
  - attribution text required for display.
  - reviewer identity/status.
  - publication status.

### Publication states

Only reviewer-approved content may be visible in public routes.

- `DRAFT` — imported but not displayable.
- `REVIEWED` — checked against the approved source; still not public.
- `PUBLISHED` — eligible for public display.
- `ARCHIVED` — retained for traceability but not public.

A missing reviewer, missing provenance, missing version, or failed integrity check must prevent `PUBLISHED`.

## Display rules

- Arabic text must be displayed verbatim; do not alter, normalize, punctuate, summarize, or auto-correct it.
- Translation text must be labeled as a translation of meanings, not as Quran text.
- The selected translation edition must be named with its version/date and publisher/source attribution.
- Tanzil attribution must include the source name and link required by its terms.
- If exact attribution text is not available, do not publish; return to the source report and approval gate.
- Ayah numbers must come from approved metadata and must not be inferred from text shape.
- Juz/hizb/ruku labels must come from approved metadata and must not be invented.
- Ads must not be placed with QuranEnc translation content.
- No content block may be hidden behind a “demo” notice once publication gates are satisfied; until then, the existing no-content notice behavior must remain truthful.

## Feature acceptance criteria

### F-01 — Quran hub

- `/quran` renders a page titled for the Quran hub within the existing ILM app shell.
- The hub lists all 114 surahs when their metadata is published.
- Each listed surah links to its canonical `/quran/surah/[slug]` route.
- A juz navigation entry links to `/quran/juz/[juzNumber]`.
- If no metadata is published, the page renders a truthful unavailable state and no fabricated surah list.
- The hub does not expose search, bookmarks, tafsir, audio, or page controls.

### F-02 — Surah reading view

- `/quran/surah/[slug]` resolves only published surahs.
- The page shows approved surah metadata.
- The page shows ayahs in ascending canonical order.
- Each ayah shows verbatim Arabic text and the single approved translation.
- Each ayah has a stable anchor suitable for `/quran/surah/[slug]/[ayahNumber]`.
- Missing translation data does not display guessed replacement text; it shows an unavailable state for that field or blocks publication.
- Invalid slugs render not-found behavior.

### F-03 — Ayah anchor view

- `/quran/surah/[slug]/[ayahNumber]` resolves only for a published surah and published ayah.
- The target ayah is identifiable to the reader without duplicating or rewriting its text.
- The page preserves the same content and attribution rules as the surah view.
- Invalid ayah numbers render not-found behavior.
- No new content type is introduced for the anchor view.

### F-04 — Juz reading view

- `/quran/juz/[juzNumber]` resolves only for approved/published juz metadata.
- The view lists ayahs in the approved juz sequence.
- Juz boundaries come only from provenance-backed metadata.
- The view does not claim mushaf page equivalence.
- Invalid juz numbers render not-found behavior.

### F-05 — Arabic and translation display

- Arabic Uthmani text is rendered verbatim and in RTL context.
- Translation text is rendered as the single approved translation stream.
- Text is not generated, summarized, translated live, or altered by client code.
- Attribution for Arabic source and translation source is visible to the user.
- The translation is labeled as meanings/translation where the UI context could otherwise imply Quranic Arabic text.

### F-06 — Metadata display

- Surah number, ayah count, and names are shown only when provenance-backed.
- Revelation order is shown only when source-supplied.
- Juz/hizb/ruku/manzil labels are shown only when source-supplied.
- Unknown metadata is omitted, not inferred.
- No “page number” feature is present.

### F-07 — Source attribution and provenance

- Public reader pages display the required source credits and links for Arabic text and translation.
- Source version/date is available in the UI or from a clearly accessible attribution area.
- Internal records retain checksum, fetched timestamp, license, reviewer, and publication state.
- Removing attribution information makes the affected content non-publishable.

### F-08 — ILM shell and navigation

- Existing app shell/navigation continues to frame the reader.
- The Quran entry in navigation reaches `/quran`.
- Reader routes remain public routes.
- Desktop and mobile layouts do not rely on hidden-only interactive controls.
- No layout change may remove or weaken the existing home navigation/no-`More` invariant.

### F-09 — Empty, not-found, and unpublished states

- Draft or archived content is not visible on public routes.
- Missing or unpublished content shows a truthful unavailable state.
- No route shows placeholder ayahs, generated text, or “coming soon” content masquerading as Quran text.
- Error states preserve app navigation and do not leak internal source paths.

### F-10 — Responsive and accessibility basics

- Reader pages use semantic headings and landmarks.
- All navigation controls are keyboard-focusable and have meaningful accessible names.
- Arabic text uses RTL direction in its own container without reversing unrelated English UI.
- Color/contrast must meet normal app accessibility expectations.
- Responsive behavior must be verified in a later browser-enabled QA pass; Phase 0.6 makes no runtime claim.

### F-11 — Content integrity gate

- Every public content record has provenance and reviewer approval.
- No generated, guessed, model-written, summarized, or placeholder Quranic text is present.
- Imported source files are checksummed before use.
- Changing a source version requires re-review and re-publication.
- A failed integrity check blocks publication.

### F-12 — Scope exclusions

- No tafsir route, field, or component.
- No audio player, recitation selector, or timestamp UI.
- No morphology, grammar, syntax, word-by-word, or transliteration UI.
- No search input, bookmarks, notes, collections, personalization, or continue-reading state.
- No page-by-page mushaf view.
- No admin CMS in the public reader implementation.
- No raw provider snapshot shipped as a route payload.

## Definition of done for the MVP slice

The reader slice is done only when:

1. All included routes render with published, provenance-backed content.
2. Public content has reviewer approval and required attribution.
3. No excluded feature is present.
4. Empty/not-found/unpublished states are truthful.
5. Unit/integration tests cover content selection, ordering, route guards, and attribution fields.
6. E2E or manual QA later verifies navigation, responsive layout, RTL rendering, focus behavior, and anchor behavior.
7. Git status shows only intentional changes for that implementation batch, with the pre-existing `next-env.d.ts` modification preserved.
8. No commits or pushes occur unless explicitly requested in a later instruction.

## Non-claims

Phase 0.6 did not verify browser rendering, mobile viewport behavior, keyboard interaction, audio playback, reference-site interaction, screenshots, or live API behavior. Those remain later QA tasks.
