# Quran Reader MVP Specification

Audit date: 2026-11-28

## Scope

This specification defines the smallest safe Quran Reader MVP for ILM based on Phase 0 references, Phase 0.5 source research, and the current Prisma schema. It is a planning artifact only. It does not authorize source edits, schema changes, content ingestion, or Phase 1 implementation.

The MVP target is structural and behavioral adaptation, not content or visual cloning of Quran.com.

## Product objective

Allow a guest or signed-in user to reach a verified Quran reading surface through ILM’s existing `/quran` module, with:

- stable surah/ayah/juz/page navigation,
- Arabic reading with correct RTL behavior,
- one licensed translation at a time,
- named source/edition attribution,
- ayah context links,
- safe empty/error states when content is unavailable,
- no fabricated religious content.

## Non-goals for the MVP

- No pixel matching to Quran.com.
- No copied Quran.com code, assets, branding, text, audio, fonts, or metadata.
- No audio player, reciter catalog, or radio.
- No tafsir layers, lessons, reflections, answers, qira'at, or hadith panels.
- No word-by-word morphology, pronunciation, or tajweed rendering.
- No bookmarks, collections, notes, reading history, or preference persistence UI.
- No production search over religious text.
- No bundled bulk dataset.
- No placeholder verses or sample translations.

## Existing ILM anchors

| Area | Current state | Evidence |
|---|---|---|
| `/quran` route | Renders `ModulePage` with generic metadata | `src/app/(public)/quran/page.tsx:5-12` |
| Public/app shell | `AppFrame` wraps public and app route groups; auth is a deliberate exception | `src/components/layout/AppFrame.tsx:5-17`; Phase 0 repository evidence |
| Primary navigation | Home, Quran, Hadith, Teachings, Daily Life, Categories are implemented; no `More` | `src/components/layout/GlobalNavigation.tsx:11-23` |
| Mobile nav | `AppShell` renders mobile dialog with Escape/focus handling | `src/components/layout/AppShell.tsx:31-59` |
| Module descriptor | Quran topics are future concepts, not implemented features | `src/modules/navigation/catalog.ts:25-33` |
| Demo notice | Current pages explicitly state no Quranic verses, Hadith, translations, or authenticity grades have been added | `src/components/content/DemoNotice.tsx:15-18` |
| Content status workflow | Prisma defines draft → translated → referenced → reviewed → approved → published → archived | `prisma/schema.prisma:42-50` |
| Source/license fields | Schema exists but license/source relations are optional and seed source is demonstration-only | `prisma/schema.prisma:217-256`; `docs/content/source-licensing.md:39-41` |

## Proposed route model

Route names are proposals. The current public `/quran` URL must remain valid.

| Route | Purpose | MVP status |
|---|---|---|
| `/quran` | Quran module hub with secondary navigation and safe entry points | In scope |
| `/quran/surah/[slug]` | Read one surah with Arabic and selected translation | In scope after content approval |
| `/quran/surah/[slug]/[ayahNumber]` | Ayah permalink with context actions | In scope after content approval |
| `/quran/juz/[juzNumber]` | Read by juz using verified verse boundaries | In scope only if juz metadata is approved |
| `/quran/page/[pageNumber]` | Mushaf/page-style reading using verified page mapping | Defer unless page mapping/font rights are approved |
| `/quran/search` | Quran-only search | Defer; demo search must not be presented as Quran search |
| `/quran/bookmarks` / collections | Personalized saved ayahs | Defer |
| `/quran/[slug]/info` | Surah metadata/info | Defer until metadata provenance is approved |
| `/quran/[slug]/[ayahNumber]/tafsir` / `study` | Study layers | Defer |

Duplicate numeric/slug routes should have a canonical URL policy before implementation.

## Reader layout requirements

### Shared shell

- Public and app reader routes should use the existing `AppFrame` shell.
- Primary navigation must remain in the shared layout, not in the reader page.
- Auth pages remain an explicit shell exception with a clear back path.
- No `More` fallback may be introduced.

### Reader header/context bar

- Current reference identity: surah name/number, ayah or juz/page context where applicable.
- Translation label/source selector only when more than one verified translation exists.
- Back/continue affordance must not imply persisted progress unless signed-in progress is implemented.
- All labels must come from verified metadata or generic identifiers.

### Reading surface

- Arabic text rendered RTL with correct `lang`/`dir`.
- Translation rendered as a separate panel or block with source/edition attribution.
- Font-size control may be designed only as a ILM-owned UI control; it must not require uncertain font licensing.
- Empty state must say content is unavailable/unpublished, not show fake text.

### Ayah context actions

MVP-safe actions:

- Copy/share a ILM URL for a verified ayah reference.
- “Read in context” link to surah/juz/page route if data exists.
- Source/edition disclosure for displayed text.

Deferred actions:

- Bookmark/save.
- Notes.
- Reflections.
- Tafsir.
- Related hadith.
- Audio.

### Responsive expectations to verify later

| Breakpoint | Reader expectation | Verification status |
|---|---|---|
| Desktop | Context bar plus reading surface; translation panel visible or clearly reachable | Unverified; no browser inspection in this phase |
| Tablet | Reading surface primary; translation panel stacked or drawer | Unverified |
| Mobile | Single-column reading with sticky context and accessible secondary actions | Unverified |

These are requirements for a future browser-tested workstream, not current verified behaviors.

## Prisma/data contract mapping

| MVP concept | Existing schema support | Gaps/limits | MVP readiness |
|---|---|---|---|
| Source identity | `Source` has name, institution, publisher, edition, license link, URL, verification status (`prisma/schema.prisma:237-256`) | `licenseId` is optional; no production source is approved | Schema-capable, content-blocked |
| License identity | `License` has holder, license type, attribution, permissions, docs URL, verified flag (`prisma/schema.prisma:217-235`) | No approved production license record | Schema-capable, content-blocked |
| Language | `Language` supports `AR`, `HI`, `UR`, `EN`, `UR_RO`, direction, interface/content flags (`prisma/schema.prisma:11-22`, `199-215`) | Limited language set; adding languages would require a schema enum decision | Partial |
| Content item / ayah | `ContentItem` has `type`, unique slug, status, `isDemo`, immutable flag, publish/archive timestamps (`prisma/schema.prisma:258-290`) | No dedicated normalized `surahNumber` or `ayahNumber`; needs a slug/reference convention or future schema change | Partial |
| Canonical Arabic text | `TextVariant` supports `variantType: SOURCE`, language, source, license, edition, text, canonical/review flags (`prisma/schema.prisma:292-322`) | Source/license optional; no immutable byte-level artifact beyond application convention; must preserve exact text | Partial |
| Translation | `Translation` links to `TextVariant`, language, translator, reviewer, methodology, notes, review date (`prisma/schema.prisma:324-340`) | Translation record does not itself hold license/source; relies on `TextVariant` relations | Partial |
| Transliteration | `TextVariant` supports TRANSLITERATION and `Transliteration` has scheme/notes (`prisma/schema.prisma:342-353`) | Not needed for MVP; generated transliterations require review | Out of MVP |
| Surah/juz/page reference | `Reference` has type, book, chapter, verseStart/End, hadith numbers, volume, page, snapshot, notes, URL (`prisma/schema.prisma:355-379`) | Fields are generic strings; no dedicated juz/hizb/page geometry models; page mapping rights unresolved | Partial for surah/ayah; insufficient for full mushaf mode |
| Word tokens | No `WordToken` model | Needs token position, Arabic token, meaning source, pronunciation source, morphology source | Out of MVP |
| Tafsir/study | `Explanation` and `ScholarlyOpinion` exist (`prisma/schema.prisma:407-441`) | `Explanation` has no direct source/edition/license relation; not adequate for tafsir editions | Out of MVP |
| Recitation/audio | `MediaAsset` has file metadata and license link (`prisma/schema.prisma:486-502`) | No reciter/style/timestamp model; no licensed audio source | Out of MVP |
| Bookmarks/collections | `Bookmark`, `ReadingList`, `ReadingListItem` exist (`prisma/schema.prisma:564-599`) | No UI/API; account-only; guest merge unresolved | Deferred |
| Reading progress | `ReadingProgress` has percent and `lastPosition` (`prisma/schema.prisma:601-613`) | No guest state; no UI/API; lastPosition format undefined | Deferred |
| Preferences | `UserPreference` stores language/theme only (`prisma/schema.prisma:615-626`) | No font size, translation, reciter, layout, or RTL preference | Deferred |
| Search | `SearchDocument` indexes normalized title/body/aliases per language (`prisma/schema.prisma:697-716`) | No source/edition field on the search row; results need joins to preserve attribution | Deferred |
| Review/audit | `ReviewAudit`, `ContentVersion`, and `CorrectionSubmission` exist (`prisma/schema.prisma:504-562`) | Publication workflow is server-policy/documentation-led; CMS implementation is absent | Prerequisite |

## Safe to design/build without authentic content

The following can be specified or built without religious text if a future implementation workstream is authorized:

- Shared-shell integration and secondary navigation layout.
- Route guards that show unpublished/unavailable states.
- Empty, loading, error, and source-unavailable states.
- Generic metadata using ILM-owned copy.
- Reader surface layout with RTL containers and no text payload.
- Source/license display components that render only approved records.
- Immutable content separation boundaries in data access contracts.
- Accessibility scaffolding: labels, focus states, skip link, `lang`/`dir`.
- Tests asserting that no fabricated ayah/translation text is rendered.
- Documentation of required identifiers and source/version fields.

## Unsafe without approved content

Do not build or present the following until source, license, reviewer, version, and attribution records are complete:

- Arabic verse text.
- Translation text.
- Surah names/metadata presented as authoritative beyond generic numbering.
- Ayah permalink content.
- Juz/page boundaries presented as canonical.
- Word-by-word meanings or morphology.
- Tafsir text.
- Recitations/audio or timestamps.
- Search results/snippets over religious text.
- SEO descriptions derived from verse content.
- “Complete surah” or “verified reader” claims.
- Demo/sample verses used as placeholders.

## Future acceptance criteria

### Content integrity

- Every displayed text item has a `VERIFIED` source and license record.
- Exact attribution text and required notices are stored and displayed where required.
- Original Arabic, translation, transliteration, explanation, and scholarly opinion are separate records.
- Published content has reviewer approval and a version snapshot.
- Corrections never mutate published text directly.

### Reader behavior

- Guest can reach `/quran` and safe empty states without sign-in.
- Signed-in personalization remains hidden unless implemented.
- Surah/ayah/juz routes preserve context and canonical URLs.
- Arabic surface is RTL; translation surface is not forced into incorrect RTL assumptions.
- Controls are keyboard-operable and visibly focused.
- No unlabeled icon-only controls.
- No `More` navigation fallback.
- No content-level metadata is fabricated.

### Data behavior

- Canonical text is immutable in application behavior.
- Search normalization, if added later, does not mutate canonical text.
- Source/edition identity survives links and copied/share links.
- Unpublished content is never returned by public APIs/pages.

### Verification still pending

- Browser rendering at desktop/tablet/mobile.
- Screenshot/visual review.
- RTL rendering with actual Arabic text.
- Audio behavior if audio is ever added.
- Search behavior if search is ever added.
- Authenticated progress/bookmark behavior if personalization is ever added.

## MVP conclusion

The reader specification is clear enough for future design work, but the content path is not ready. The MVP can only be implemented safely in two stages:

1. Build the ILM-owned shell, navigation, route structure, data contracts, and empty states.
2. Enable actual reading routes only after at least one Arabic text source and one translation source are verified, attributable, versioned, and reviewed.

Any implementation that begins with content-bearing reader UI would violate ILM’s publication gates and the Phase 0.5 research constraints.
