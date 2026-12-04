# ILM Current State for Replication Audit

Audit date: 2026-11-28

## Repository baseline

- Repository: `F:/AI Project/Noor-e-islam`
- Branch: `main`
- Commit: `9d8faa107d9286527a729274e70c53999b5780b2`
- Baseline working tree: `M next-env.d.ts`
- `next-env.d.ts` diff changes generated route type references from `.next/types/...` to `.next/dev/types/...`; it was preserved and not modified during this audit.
- No commits, pushes, dependency installs, schema changes, source edits, config edits, or existing doc edits were made during this audit.

## Architecture foundation

The existing architecture is a modular monolith using Next.js App Router, TypeScript strict mode, Tailwind CSS, PostgreSQL, and Prisma. The documented request flow is Browser/API -> validation -> authorization -> application service -> domain module -> repository -> PostgreSQL (`docs/architecture/system-architecture.md:16-37`).

Layering rules forbid direct Prisma access from `src/app` and React components, and define `src/components/layout`, `src/components/content`, `src/components/search`, `src/components/forms`, and `src/components/ui` as UI boundaries (`docs/architecture/system-architecture.md:39-48`, `docs/architecture/module-boundaries.md:37-51`).

## Route groups and shell behavior

| Area | Current behavior | Evidence |
|---|---|---|
| Root layout | Provides metadata, icons, OpenGraph/Twitter metadata, viewport theme color, locale resolution from `x-ilm-locale`, `<html lang/dir/data-locale>`, and `LocaleEffects`; no global header/nav/shell | `src/app/layout.tsx:9-69` |
| Locale proxy | Sets `x-ilm-locale` from `?lang=`, nonce, and CSP headers | `src/proxy.ts:21-28` |
| Public routes | Wrapped in `AppFrame` | `src/app/(public)/layout.tsx:4-5` |
| App routes | Dashboard/admin wrapped in `AppFrame` | `src/app/(app)/layout.tsx:4-5` |
| Auth routes | Custom split-screen layout with its own header/main/footer; no `AppFrame`, sidebar, `SiteFooter`, or skip link | `src/app/(auth)/layout.tsx:7-54` |
| Route families | Public modules, dashboard/admin, auth pages, API v1 health/search/register/corrections, and NextAuth route | Observed in `src/app/**` inventory |

The shell is therefore route-group based rather than truly root-global. Any future primary navigation must account for the auth layout exception.

## Design system state

Approved palette:

- Forest `#123c32`
- Emerald `#075B46`
- Gold `#C6A45A`
- Ivory `#F8F6EF`
- Charcoal `#242923`
- Accessible gold `#7a5b1f`

Evidence: `docs/design/ILM_BRAND_GUIDELINES.md:13-14`, `docs/design/ilm-design-system.md:30-38`, `docs/design/ILM_IMMERSIVE_DESIGN_DIRECTION.md:31-32`.

Gold accessibility rule: `#c6a45a` is decorative; use `#7a5b1f` for small text and meaningful light-surface borders (`docs/design/ILM_BRAND_GUIDELINES.md:132-145`).

Typography standard is Geist, locally loaded through the `geist` package, with no Inter/Roboto/Arial/Open Sans/Helvetica and no italic styling (`docs/design/ilm-design-system.md:40-42`).

## Navigation/module catalog

The module catalog defines eight content modules: Quran, Hadith, Teachings, Daily Life, Dua, Concepts, Myth vs Fact, and Prophets (`src/modules/navigation/catalog.ts:1-10`).

The Quran descriptor explicitly describes future Surah/Ayah navigation, translations, Arabic source text, translation provenance, bookmarks, and reading progress (`src/modules/navigation/catalog.ts:26-33`). These are planned topics, not implemented features.

The earlier ILM global UI direction requires Home, Quran, Hadith, Teachings, Daily Life, and Categories as primary navigation, keeps `More` removed, and places navigation in a shared shell rather than duplicating it per page. This remains design context, not proof of the current rendered navigation state.

## Feature implementation classification

### Real implemented functionality

- Registration and credentials login.
- JWT sessions and Auth.js integration.
- RBAC policy foundation.
- Rate limiting and same-origin checks.
- Health endpoint.
- Demo search service.
- Correction submission persistence.
- Server-enforced publishing-policy logic.
- Structured source/license schema and editorial policy documentation.

### Static or shell functionality

- Homepage and category/legal pages.
- Donation notice and disabled payment state.
- Dashboard/admin shells.
- Shared module landing pages.
- Footer/layout components.

### Demonstration-only functionality

- Module content cards and topic text.
- Search records.
- Seeded placeholders.
- Reader concept copy.
- No Quranic verses, Hadith, translations, or authenticity grades are present.

Direct evidence: `src/components/content/DemoNotice.tsx:15-18`: the page shows layout and information architecture only, and no Quranic verses, Hadith, translations, or authenticity grades have been added.

### Schema/policy only

- Quran/Hadith source architecture.
- Translations and transliterations.
- Explanations and scholarly opinions.
- Bookmarks and reading lists.
- Reading progress and user preferences.
- Favorite duas.
- Donation/event records.
- Audit models.
- Search document/index model.

Evidence: `docs/architecture/system-architecture.md:69-82`, `docs/architecture/module-boundaries.md:5-23`.

### Absent for Quran.com parity

- Quran reader.
- Surah/Ayah/Juz/Page navigation.
- Ayah detail pages.
- Audio player, reciter catalog, or radio.
- Tafsir reader/layers.
- Word-by-word data.
- Translation/transliteration selectors.
- Personal notes.
- Bookmark UI/API.
- Reading-progress UI/API.
- Preference persistence.
- Admin CMS.
- Real content ingestion.
- Quran.com API integration.

## Content governance state

ILM has unusually strong governance design relative to its current content implementation:

- Every source record requires name, author/institution, publisher, edition, copyright holder, license type, attribution text, permissions, source URL/documentation, and verification status (`docs/content/source-licensing.md:3-18`).
- Publication is blocked when source/license/attribution/translation provenance/reviewer approval/version snapshot are unresolved (`docs/content/source-licensing.md:20-29`).
- Prohibited practices include scraping copyrighted translations and publishing unidentified editions (`docs/content/source-licensing.md:31-37`).
- Current source/license seed is only a `Demonstration Placeholder` and `Demonstration Only`; no production source is approved (`docs/content/source-licensing.md:39-41`).
- Editorial policy requires provenance, reference identity, reviewer identity, license record, and version snapshot for published religious items (`docs/content/editorial-policy.md:7-17`).
- Evidence entities must remain separate: Quran text, Hadith text, translation, transliteration, scholarly interpretation, editorial explanation, and scholarly opinions (`docs/content/editorial-policy.md:19-30`).
- Publishing workflow is server-enforced and auditable (`docs/content/editorial-policy.md:31-45`).

## Documentation contradictions and reconciliation needs

- Some docs describe a mature platform, while the implementation report and `DemoNotice` confirm a foundation/demo state.
- Route inventory docs claim broader navigation architecture than what is guaranteed by the root layout.
- Content docs define production publishing gates, but no production source/license is approved.
- Search docs describe PostgreSQL full-text/trigram search; the implemented surface is demo search.
- Security docs describe production intentions while some foundation docs mark production readiness as not claimed.
- Build/test counts and asset scope vary between point-in-time reports.

## Verification limits

- Existing tests/configs were inspected but not run because the audit was read-only and tests/builds can generate files.
- No browser rendering, responsive viewport checks, screenshots, or interactive verification were performed.
- No conclusion in this doc should be read as a production-readiness certification.
