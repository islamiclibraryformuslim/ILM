# Phase 0.6 Blocker Register

Status: Phase 0.6 research/spec inputs are complete. This register separates design blockers resolved in documents from approval/runtime blockers that remain open.

## Evidence base

Reviewed documents:

1. `docs/replication-audit/audit-summary.md`
2. `docs/replication-audit/data-sourcing-and-licensing.md`
3. `docs/replication-audit/feature-parity-matrix.md`
4. `docs/replication-audit/implementation-roadmap.md`
5. `docs/replication-audit/ilm-current-state.md`
6. `docs/replication-audit/reference-site-inventory.md`
7. `docs/replication-audit/replication-blueprint.md`
8. `docs/replication-audit/phase-0.5-reference-verification.md`
9. `docs/replication-audit/quran-data-source-options.md`
10. `docs/replication-audit/quran-reader-mvp-specification.md`
11. `docs/replication-audit/phase-1-readiness-assessment.md`

Phase 0.6 evidence also includes `docs/replication-audit/quran-source-decision-report.md`, which records static provider-document findings only.

Status values:

- **Resolved for design** — the specification now gives a safe decision; implementation may be planned, but this does not authorize content ingestion.
- **Conditional** — a decision exists, but a named confirmation must be recorded before the relevant implementation step.
- **Open** — still blocks implementation or launch.

## Register

| ID | Blocker | Evidence | Why it blocked Phase 1 | Required resolution | Phase 0.6 status | Blocks |
| --- | --- | --- | --- | --- | --- | --- |
| B-01 | No approved Quran text/translation source set | `data-sourcing-and-licensing.md`, `quran-data-source-options.md`, `phase-1-readiness-assessment.md`, `quran-source-decision-report.md` | Phase 0.5 found no production-approved source; using the wrong source could violate attribution/redistribution terms | Approve Tanzil Uthmani v1.1 for Arabic text and one QuranEnc translation edition; record provider/version/checksum/attribution | **Conditional** — recommended source set documented; product/legal approval still required | Any content ingestion or publication |
| B-02 | Quran Foundation raw-content redistribution uncertainty | `data-sourcing-and-licensing.md`, `phase-0.5-reference-verification.md`, `quran-source-decision-report.md` | QF has broad resources but official search excerpt restricts raw API/QF content redistribution as a dataset/data feed/API/content package | Obtain written clarification or do not ingest QF content snapshots; treat QF as future conditional source | **Open** | QF-backed content implementation |
| B-03 | No exact English translation edition selected | `quran-data-source-options.md`, `quran-reader-mvp-specification.md`, `phase-1-readiness-assessment.md` | Different translations carry different publisher credits, versions, and intended-audience constraints | Reviewer selects one edition; record translation key, publisher, version/date, transcript info, and source URL | **Open** | Translation ingestion and reader display |
| B-04 | QuranEnc terms verified only partly | `phase-0.5-reference-verification.md`, `quran-source-decision-report.md` | Official-domain search excerpt confirms republish terms, but direct confirmation is still needed for audit quality | Fetch/archive direct provider terms page or record reviewer verification | **Open** | Translation publication |
| B-05 | Tanzil metadata license/attribution not fully confirmed | `phase-0.5-reference-verification.md`, `quran-source-decision-report.md` | Metadata page documents fields/downloads but not a separate license block in fetched output | Confirm reuse terms or derive only minimal structural fields from an approved source | **Conditional** | Structural metadata ingestion |
| B-06 | No source-fabrication safeguard implemented | `content/editorial-policy.md`, `content/source-licensing.md`, `replication-blueprint.md`, `phase-1-readiness-assessment.md` | The current demo has no authentic content; generated or placeholder Quranic text would be unsafe | Freeze rule: no generated/guessed text; provenance and reviewer status required before publication | **Resolved for design** in MVP spec and source report | Any reader content |
| B-07 | No content provenance model specified | `data-sourcing-and-licensing.md`, `replication-blueprint.md`, `phase-1-readiness-assessment.md` | Without provenance, attribution/version/takedown obligations cannot be satisfied | Define provenance fields and require them on every imported content record | **Resolved for design** in source report and MVP spec | Schema and ingestion batches |
| B-08 | No authenticity review workflow implemented | `content/editorial-policy.md`, `phase-1-readiness-assessment.md` | Importing text without human verification risks publishing errors | Add a reviewer gate before `PUBLISHED`; reviewer checks source edition against printed/source reference | **Resolved for design**; operational reviewer still required | Publishing content |
| B-09 | Current `/quran` route is demo-only | `ilm-current-state.md`, `quran-reader-mvp-specification.md`, `src/components/content/DemoNotice.tsx` | Existing page cannot be treated as a reader; it explicitly states no Quranic content has been added | Replace demo shell with planned hub and reader routes only after content gates are closed | **Resolved for design**; implementation pending | Reader UI implementation |
| B-10 | Route/information architecture not frozen | `feature-parity-matrix.md`, `replication-blueprint.md`, `quran-reader-mvp-specification.md` | Phase 0.5 had several possible routes and deferred features | Freeze `/quran`, `/quran/surah/[slug]`, `/quran/surah/[slug]/[ayahNumber]`, `/quran/juz/[juzNumber]`; defer page/search/bookmarks | **Resolved for design** in MVP final spec | Navigation and routing batches |
| B-11 | MVP feature scope risk | `feature-parity-matrix.md`, `implementation-roadmap.md`, `quran-reader-mvp-specification.md` | Tafsir, audio, morphology, search, bookmarks, personalization, and admin CMS could expand Phase 1 beyond a safe first slice | Freeze exclusions and acceptance criteria | **Resolved for design** in MVP final spec | Scope approval |
| B-12 | No content schema specified | `replication-blueprint.md`, `prisma/schema.prisma`, `phase-1-readiness-assessment.md` | Existing schema has no approved Quran content model | Define minimal entities and publication fields in implementation plan; no schema edits in Phase 0.6 | **Resolved for design**; implementation authorization pending | Schema batch |
| B-13 | No implementation batch order | `implementation-roadmap.md`, `phase-1-readiness-assessment.md` | Large-bang implementation would mix shell, schema, ingestion, and UI without review points | Define small batches with stop checks and rollback boundaries | **Resolved for design** in implementation plan | Phase 1 execution |
| B-14 | No test/acceptance criteria for reader | `tests/e2e/home.spec.ts`, `phase-1-readiness-assessment.md` | Existing E2E proves home nav/no-`More`; it does not prove reader behavior | Add acceptance criteria for hub, surah, ayah, juz, metadata, attribution, and no-content states | **Resolved for design** in MVP final spec | QA and launch |
| B-15 | Arabic typography/font license unresolved | `reference-site-inventory.md`, `phase-0.5-reference-verification.md`, `quran-source-decision-report.md` | Quran-quality rendering may tempt bundling an unverified font | Use existing typography for initial shell; verify font license before adding any new font asset | **Open** | Visual parity and public launch |
| B-16 | Mushaf page-level viewing unresolved | `feature-parity-matrix.md`, `quran-data-source-options.md`, `quran-source-decision-report.md` | Page maps/font layout require `mushafs:1` or equivalent and are not approved | Defer page route and page-number equivalence until source/font terms are approved | **Resolved for design** by exclusion | Page-by-page reader |
| B-17 | Reference-site interaction evidence incomplete | `reference-site-inventory.md`, `phase-0.5-reference-verification.md` | No browser/computer-use verification; visual/interactive parity claims would be unsupported | Treat reference claims as static only; require later manual QA in a browser-enabled phase | **Open** | Final visual/interaction parity claim |
| B-18 | Audio playback/timestamp behavior unverified | `reference-site-inventory.md`, `quran-data-source-options.md` | No audio was played or verified; audio rights remain unresolved | Exclude audio from MVP; verify only in a later phase with rights approval and real browser QA | **Resolved for design** by exclusion; **Open** for later phases | Audio features |
| B-19 | Runtime verification unavailable in Phase 0.6 | Task constraints, prior tool limits | Cannot claim responsive rendering, keyboard behavior, JS behavior, or screenshot parity | Keep all runtime claims unverified; run normal app checks only when implementation is authorized | **Open** | Final launch evidence |
| B-20 | Pre-existing Git modification must be preserved | Task constraint, `git status --short --untracked-files=all` | Resetting/cleaning would disturb the pre-existing `next-env.d.ts` change | Do not touch, reset, stage, or include that file in Phase 0.6 work | **Resolved for design**; must be rechecked at final verification | Any Phase 1 Git operation |
| B-21 | No implementation authorization in Phase 0.6 | Task constraints | Applying schema/source/UI changes now would violate research-only scope | Keep Phase 0.6 to docs only; seek explicit Phase 1 authorization | **Resolved for design** | Implementation start |
| B-22 | No data download or ingestion authorization | Task constraints | Downloading source files would violate Phase 0.6 scope | Record source decisions from documentation only; defer download to an approved ingestion batch with provenance | **Resolved for design** | Ingestion batch start |

## Blockers remaining before any content implementation

- B-01 source approval and exact provenance record.
- B-02 QF redistribution clarification if QF is used at all.
- B-03 exact translation edition selection.
- B-04 direct QuranEnc terms confirmation.
- B-05 Tanzil metadata reuse confirmation.
- B-15 font license decision.
- B-17/B-19 later manual browser/runtime verification.

## Blockers resolved for design but requiring implementation gates

- B-06 no fabricated/generated Quranic text.
- B-07 provenance fields on every content record.
- B-08 reviewer publication gate.
- B-09 replace demo `/quran` page.
- B-10 frozen route set.
- B-11 frozen MVP exclusions.
- B-12 minimal content model defined in the implementation plan.
- B-13 small-batch order defined.
- B-14 acceptance criteria defined.
- B-16 page-level reading deferred.
- B-18 audio deferred.
- B-20/B-21/B-22 scope and Git invariants documented.

## Conclusion

Phase 0.6 resolves all specification-level blockers. It does **not** resolve approval, provenance, font, or browser-verification blockers. The correct readiness outcome is therefore conditional: implementation planning can proceed, but content ingestion and public reader launch must not proceed until the remaining approval gates are closed.
