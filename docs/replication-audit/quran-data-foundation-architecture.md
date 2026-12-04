# Quran Data Foundation — Architecture Lock

Status: canonical architecture decision record for Phase 2, Batch 2A.

Decision state: **LOCKED FOR PLANNING**. This document closes the data-foundation architecture needed before domain types, persistence, ingestion, and reader wiring. It does **not** authorize implementation, schema changes, migrations, source approval, content ingestion, or publication.

Last verified: 2026-11-28 against working-tree HEAD `9d8faa107d9286527a729274e70c53999b5780b2`.

## 1. Purpose

Phase 1 Batch 1 created content-free Quran route shells. Those shells must not become a place where inferred, generated, or unreviewed religious text is introduced. This document locks the neutral identity, text, provenance, workflow, and read-model architecture that later batches must follow.

The architecture answers four questions:

1. What is stable and source-independent?
2. What belongs to an approved source edition or artifact?
3. How are text, translation, and metadata kept separate while preserving provenance?
4. How do public routes read only reviewer-approved, published content?

## 2. Authority and precedence

This document is an architecture refinement, not a new product specification. If a conflict appears, use this order:

1. `docs/replication-audit/quran-reader-mvp-final-spec.md` — frozen MVP scope, route contract, content contract, display rules, and acceptance criteria.
2. `docs/replication-audit/current-readiness-status.md` — canonical readiness terminology and current authorization state.
3. `docs/replication-audit/source-approval-register.md` — source decision state; no source is approved.
4. `docs/replication-audit/content-governance-readiness.md` — reviewer and publication prerequisites.
5. `docs/content/editorial-policy.md` and `docs/content/source-licensing.md` — editorial and licensing gates.
6. `docs/architecture/system-architecture.md` and `docs/architecture/module-boundaries.md` — layering and module rules.
7. `docs/replication-audit/phase-1-implementation-plan.md` — future batch order, scope, verification, and rollback boundaries.

No statement here changes a source from `NOT APPROVED` to approved, assigns a reviewer, permits content ingestion, or permits publication.

## 3. Locked decisions

### AD-01 — Domain vocabulary is Surah, Ayah, and Juz

Use `Surah` and `Ayah` as canonical domain terms. `Chapter` and `verse` may appear only as compatibility language from provider schemas. Do not introduce a separate canonical vocabulary per source.

`Surah`, `Ayah`, and `Juz` identity rows are structural metadata. They are not text records and do not contain Quranic text.

### AD-02 — Canonical identity is source-independent

Canonical identity is stable across source editions and provider changes.

- Every persisted domain entity uses a UUID primary key, following the existing Prisma convention.
- Stable natural keys are stored explicitly and uniquely constrained; they are not derived from text shape at runtime.
- Provider IDs, edition codes, dataset row numbers, and API resource IDs are edition-specific external identifiers and must be stored as mappings, not promoted to canonical identity.
- Replacing, adding, or removing a source edition must not renumber canonical Surahs or Ayahs.

### AD-03 — Surah identity and route slugs are immutable

A Surah has:

- immutable UUID;
- immutable canonical number `1..114`;
- immutable published route slug;
- provenance-backed names and metadata.

Slug rules:

- slugs are explicit allowlisted values, not generated from translation text;
- slugs are ASCII, lower-case, and hyphen-separated;
- malformed slugs and valid-looking but unpublished slugs both resolve to unavailable/not-found behavior;
- changing a published slug is not an MVP operation and requires a later review-approved alias/redirect decision.

Exact slug values remain gated on approved metadata and reviewer confirmation.

### AD-04 — Ayah identity is explicit and non-derivable

An Ayah has:

- immutable UUID;
- owning Surah;
- Ayah number from approved metadata;
- canonical display/deep-link key in the form `surahNumber:ayahNumber`.

Ayah numbers must not be inferred from text, line breaks, markers, or provider ordering. Basmala handling and the exact canonical Ayah set are deferred until an approved metadata artifact and reviewer confirmation exist. Where provider numbering differs, the difference is represented as an edition-specific mapping; it must not silently overwrite canonical identity.

### AD-05 — Juz metadata is a published boundary set

Juz routes depend on provenance-backed boundary metadata, not on page equivalence or inferred ranges.

- A Juz boundary set records Juz number plus start and end Ayah references.
- Boundaries are tied to the approved structural metadata artifact.
- Only the selected published boundary set may be read by `/quran/juz/[juzNumber]`.
- If two approved sources ever disagree, the product must select one published set explicitly; it must not merge or average boundaries.
- Page, Hizb, quarter, Ruku, and Manzil labels are shown only where the approved source supplies them.
- Mushaf page equivalence is out of scope.

### AD-06 — Source editions are separate from canonical identity

A `QuranEdition` is an exact textual or structural artifact with its own source, license, version, checksum, fetched timestamp, attribution, and review state. MVP edition classes are:

- Arabic Uthmani text;
- structural metadata;
- one approved translation stream.

Rules:

- canonical identity never stores edition-specific text;
- one edition may not be silently replaced by another;
- changing the artifact, version, checksum, options, or attribution creates a new edition/version and requires re-review;
- current `Source` and `License` records must be reused as the provider/rights foundation; free-text notes are not sufficient provenance;
- no source endpoint is called during public rendering;
- no client code fetches religious text from a provider.

### AD-07 — Arabic text is immutable and verbatim

Canonical Arabic Uthmani text is immutable through ordinary editorial and public operations.

- Store bytes/text exactly as approved; do not normalize, autocorrect, punctuate, summarize, or rewrite.
- Checksums are computed from the exact imported artifact before use.
- Version changes create new reviewed versions; published text is not edited in place.
- Display normalization, search normalization, and derived indexes are separate outputs and must never replace stored verbatim text.
- Failed checksum, missing artifact provenance, missing attribution, or missing reviewer approval blocks publication.

### AD-08 — Translation and transliteration are never canonical Quran text

Translation, transliteration, tafsir, explanations, and scholarly opinions remain separate entities.

- The MVP displays exactly one approved translation stream.
- Translation text is labeled as translation or meanings, not as Quranic Arabic text.
- Each translation record carries its own named edition, translator/publisher, language, version/date, license, attribution, and review state.
- Transliteration remains out of scope.
- A translator cannot approve their own translation.
- A content editor cannot grant religious authenticity approval.

### AD-09 — Governance reuses the existing workflow

Do not create a second Quran-specific editorial workflow.

Use the existing enforced status model:

```text
DRAFT -> TRANSLATED -> REFERENCED -> REVIEWED -> APPROVED -> PUBLISHED -> ARCHIVED
```

The existing `src/modules/content/publishing-policy.ts` and `src/server/services/publishing.service.ts` remain the control point.

- `APPROVED` is not public; only `PUBLISHED` is eligible for public reads.
- Publication requires a version snapshot, valid source/license/provenance, reviewer approval, and `CONTENT_PUBLISH`.
- Every transition writes audit history.
- Corrections are evidence intake only and never modify published text directly.
- `REVIEWER NOT YET ASSIGNED` therefore prevents religious publication regardless of data shape.

### AD-10 — Public reads are allowlisted and fail closed

Public routes may read only explicitly published records.

- `Surah` rows are public only when their selected metadata set is published.
- `Ayah` text is public only when its edition-specific text record is published.
- Juz views are public only when their boundary set is published.
- Missing, draft, reviewed-but-unpublished, archived, or invalid records render truthful unavailable/not-found states.
- No route synthesizes missing Ayahs, metadata, text, attribution, or translation.
- The UI never receives internal source paths, raw provider payloads, or publication filters it must enforce itself.

### AD-11 — User-owned data is separate from shared content

Bookmarks, notes, reading progress, collections, personalization, and search history are user-owned records and remain outside the Quran content foundation. MVP public reader routes expose none of them. Future user features must reference stable canonical Quran identity, never provider row IDs or text strings.

### AD-12 — Layering remains unchanged

Layering follows `docs/architecture/module-boundaries.md`:

- `src/modules/quran` contains pure domain types, validators, route helpers, and canonical key rules only.
- Domain modules do not import Prisma, Next.js runtime APIs, React components, or `src/app`.
- `src/server/repositories` is the only layer that constructs Prisma queries.
- `src/server/services` orchestrates domain rules, repositories, publishing, and audit.
- `src/app` public routes call server services directly for reads.
- Components receive typed view models and contain no Quran text, source logic, or status logic.
- Any future API uses the existing `/api/v1` convention and documented response helpers; it does not introduce a parallel public contract.

### AD-13 — Scope exclusions remain locked

Do not encode, ingest, or expose tafsir, audio, recitation timestamps, word-level data, morphology, syntax, transliteration UI, search input, bookmarks, notes, personalization, page-by-page mushaf view, admin CMS, scraping, ad placement around translation, or new font assets. A request in these areas requires a separate phase decision.

## 4. Data foundation shape

These are conceptual responsibilities, not authorization to change `prisma/schema.prisma`.

| Concept | Responsibility | Must not own |
| --- | --- | --- |
| `Surah` | Immutable structural identity and provenance-backed metadata | Quran text, translation text, provider row IDs as identity |
| `Ayah` | Immutable structural identity and canonical key | Quran text, translation text, provider-specific numbering as canonical identity |
| `JuzBoundarySet` / `JuzBoundary` | Published Juz ranges tied to approved structural metadata | Page equivalence, inferred ranges, text |
| `QuranEdition` | Exact artifact/edition identity, version, checksum, source, license, attribution | Canonical Surah/Ayah authority |
| `AyahTextRecord` | One edition-specific Arabic or translation text record for one Ayah, with status and version | Canonical identity authority, a second editorial workflow |
| `ArtifactProvenance` | Exact source artifact URL/reference, fetched timestamp, checksum, version/date, attribution, rights notes | Religious interpretation |
| `ReviewAudit` / `ContentVersion` | Existing immutable transition and version history | Provider-specific text authority |

The future persistence batch may map `AyahTextRecord` onto existing `ContentItem`, `TextVariant`, and `ContentVersion` structures or introduce a narrow Quran-specific table. Either mapping is acceptable only if it preserves all of the following:

- canonical identity remains separate from edition text;
- source/license/provenance are queryable per published record;
- one status machine and one audit trail remain authoritative;
- draft, archived, and unpublished text cannot leak to public reads;
- public view models contain curated fields, never raw provider rows.

## 5. Read paths

### `/quran`

- Resolves the published Surah metadata set and published Juz navigation set.
- Lists Surahs only when their metadata is published.
- Shows no fabricated list when metadata is unavailable.

### `/quran/surah/[slug]`

- Resolves a published Surah slug.
- Reads published Ayah rows in ascending canonical order.
- Displays the selected Arabic edition and single selected translation edition.
- Uses stable Ayah anchors.
- Shows unavailable fields rather than guessed replacements.

### `/quran/surah/[slug]/[ayahNumber]`

- Resolves only an existing published Ayah within the resolved published Surah.
- Highlights or targets the same Ayah record; it does not duplicate or rewrite text.
- Applies the same attribution and status rules as the Surah view.
- Invalid numbers and unpublished records render not-found/unavailable behavior.

### `/quran/juz/[juzNumber]`

- Resolves only a published boundary from the selected Juz set.
- Reads Ayahs in the approved Juz sequence.
- Does not claim mushaf page equivalence.
- Invalid or unpublished Juz numbers render not-found/unavailable behavior.

## 6. Governance gates

Implementation of later batches is gated by these unresolved items:

| Gate | Current state | Required before |
| --- | --- | --- |
| Exact Arabic artifact, options, version, checksum, attribution | Not approved | Any Arabic text import or publication |
| Tanzil metadata license/reuse confirmation and exact field allowlist | Not confirmed | Any Surah/Ayah/Juz metadata import |
| Exact surah slug values and canonical key set | Not confirmed | Domain seed data or public metadata |
| Basmala/Ayah numbering decision | Not confirmed by reviewer | Canonical Ayah seed data |
| Exact Juz boundary source and checksum | Not confirmed | Juz route data |
| Exact QuranEnc translation edition and direct terms | Not selected/confirmed | Translation import |
| Named Research Reviewer and qualification process | `REVIEWER NOT YET ASSIGNED` | Any religious approval or publication |
| Product/legal sign-off for each source artifact | Absent | Any production ingestion batch |
| Explicit migration authorization | Absent | Any schema/migration work |
| Explicit implementation-batch authorization | Absent for Batch 2 onward | Any code/schema/data work |

## 7. Future batch dependency order

| Step | Permitted work | Precondition | Stop condition |
| --- | --- | --- | --- |
| Batch 2A | This architecture lock | Documentation-only authorization | No code/schema/data changes |
| Batch 2B | Quran domain types, validators, route helpers, curated view-model contracts | Explicit Batch 2B authorization | No schema, ingestion, or UI data wiring |
| Batch 3 | Minimal persistence model and reviewed migration | Batch 2B accepted; migration explicitly authorized | No content rows; no shared-environment migration |
| Source approval gate | Exact source/edition artifacts, checksums, terms, attribution, reviewer | Separate written approvals | No approval by implication from this document |
| Batch 4 | Import and publication services | All relevant governance gates closed | Imports default non-public; no live provider fetching |
| Batch 5 | Reader components fed by typed view models | Domain/read contracts stable | No hardcoded religious text; no excluded feature UI |
| Batch 6 | Wire public routes to published records | Published data exists or unavailable state remains truthful | No draft/archived leakage |
| Batch 7 | Unit, integration, responsive, RTL, anchor, keyboard, and not-found QA | Runtime-capable environment | Do not claim unexecuted browser evidence |
| Batch 8 | Final diff/status/review and handoff | All preceding evidence complete | No commit or push unless explicitly requested |

## 8. Verification contract for later implementation

Each later batch must report verified commands honestly.

- Domain batch: `npm run typecheck`, `npm run lint`, targeted `npm run test`.
- Persistence batch: `npm run prisma:validate`, `npm run db:verify`, `npm run typecheck`, `npm run lint`.
- Import/publication batch: unit/integration tests for missing provenance, invalid checksum, non-reviewer approval, version change, and publication filtering.
- Reader/wiring batch: `npm run typecheck`, `npm run lint`, `npm run test`, `npm run build`.
- QA batch: `npm run test:e2e` only when a usable browser/server environment is available; reuse `E2E_BASE_URL` rather than starting a conflicting dev server when appropriate.
- Final review: inspect `git status --short --untracked-files=all`, inspect the full diff, confirm protected `next-env.d.ts` is untouched, and do not commit unless requested.

## 9. Acceptance criteria for this architecture lock

- Canonical identity is independent of every provider and edition.
- Text, translation, structural metadata, provenance, and user data have distinct responsibilities.
- Public routes cannot expose unpublished or unverified records.
- No second workflow, second publication gate, or client-side enforcement path is introduced.
- The architecture matches the frozen four-route MVP and excludes all out-of-scope features.
- No source approval, reviewer assignment, schema change, migration, code change, or content row is created by this document.

## 10. References

- `docs/replication-audit/quran-reader-mvp-final-spec.md`
- `docs/replication-audit/current-readiness-status.md`
- `docs/replication-audit/source-approval-register.md`
- `docs/replication-audit/content-governance-readiness.md`
- `docs/replication-audit/quran-source-decision-report.md`
- `docs/replication-audit/phase-1-implementation-plan.md`
- `docs/content/editorial-policy.md`
- `docs/content/source-licensing.md`
- `docs/architecture/system-architecture.md`
- `docs/architecture/module-boundaries.md`
- `prisma/schema.prisma`
- `src/modules/content/publishing-policy.ts`
- `src/app/(public)/quran/`
- `src/components/quran/QuranUnavailable.tsx`
- `tests/e2e/quran-shell.spec.ts`
