# Phase 1 Readiness Assessment

Audit date: 2026-11-28

## Final decision

**NOT READY**

Phase 1 must not begin as an implementation workstream. The research/outputs are sufficient to define safe next decisions, but not sufficient to authorize source edits, schema changes, content ingestion, or a content-bearing Quran Reader build.

A strictly read-only shell/navigation verification workstream could continue if browser tooling becomes available, but that is not the same as starting Phase 1 implementation.

## Basis for decision

1. Reference verification improved for static structure and official developer terms, but interactive Quran.com behavior remains unverified because no browser/computer-use tool was available.
2. No production Quran data source has been approved. Candidate sources exist, but license scope, verbatim constraints, attribution, versioning, and redistribution rights remain unresolved.
3. ILM’s publication gates cannot yet be satisfied: there is no verified production `Source`, `License`, reviewer approval, or content version snapshot.
4. The current Prisma schema is a strong foundation but lacks explicit surah/ayah/juz/page/word-token domain models and has several optional source/license relations.
5. The Admin CMS/reviewer workflow is not implemented and is sequenced too late in the original roadmap to protect content ingestion.
6. The current `/quran` route is explicitly demonstration-only; building reader UI with invented or scraped content would violate ILM policy.
7. The current task is research/documentation only; no implementation, dependency install, schema change, source edit, config edit, staging, commit, or push is authorized.

## Readiness matrix

| Criterion | Status | Evidence |
|---|---|---|
| Static reference inventory | Complete | `docs/replication-audit/reference-site-inventory.md`, `docs/replication-audit/phase-0.5-reference-verification.md` |
| Browser-based reference verification | Blocked | No browser/computer-use tool; no screenshots, viewport rendering, audio playback, or interaction tests |
| ILM repository baseline | Complete for planning | Phase 0 and Phase 0.5 read-only source/schema inspection |
| Shell/navigation source evidence | Complete at code/test level | `src/components/layout/GlobalNavigation.tsx:11-23`, `src/components/layout/AppShell.tsx:31-59`, `tests/e2e/home.spec.ts:16-24`, `tests/e2e/home.spec.ts:66-83` |
| Runtime shell/navigation certification | Blocked | E2E sources exist but were not run in this research workstream |
| MVP specification | Complete as planning | `docs/replication-audit/quran-reader-mvp-specification.md` |
| Data contract mapping | Complete as planning | `prisma/schema.prisma:217-256`, `258-322`, `324-379`, `504-626`, `697-716` |
| Canonical text source approval | Blocked | `docs/replication-audit/quran-data-source-options.md` |
| Translation source approval | Blocked | Tanzil translations are non-commercial-only; QuranEnc terms require direct confirmation; other terms remain unresolved |
| Tafsir/audio/word-by-word approval | Blocked | Rights and schema fit unresolved; out of MVP |
| Attribution/version snapshot policy | Blocked | Required by `docs/content/source-licensing.md:20-29` and `docs/content/editorial-policy.md:31-45`; no approved records exist |
| Reviewer/publication workflow | Blocked | Policy strong; implementation absent; original roadmap defers CMS too late |
| Content-safe empty states | Specified but not implemented | `src/components/content/DemoNotice.tsx:15-18` confirms current demo state |
| Browser/a11y/responsive verification | Blocked | No runtime verification was performed |
| Implementation authorization | Blocked | Phase 0.5 task explicitly forbids source/config/schema/dependency changes |

Overall: planning artifacts are ready; execution prerequisites are not.

## Blocking risks

| Risk | Severity | Why it blocks Phase 1 | Required mitigation |
|---|---|---|---|
| Copyright/license uncertainty | High | API availability and public visibility do not grant redistribution rights | Approve exact source/license/attribution/version records before any content use |
| Authenticity failure | High | ILM policy forbids invented, inferred, auto-translated, or unidentified religious content | Research Reviewer approval and immutable version snapshots before publication |
| Verbatim-source conflict | High | Tanzil and Quranic Arabic Corpus terms prohibit changing text files while ILM storage/search naturally normalizes | Store immutable canonical text and keep normalization in separate derived indexes |
| Share-alike/derivative uncertainty | High | `risan/quran-json` is CC BY-SA 4.0 and includes mixed upstream terms | Legal/product review before any dataset ingestion |
| Translation term strictness | High | QuranEnc terms require no modification and version/transcript preservation; Tanzil translations are non-commercial-only | Choose permitted editions and preserve exact text, version, footnotes, and attribution |
| Audio/tafsir/word-token expansion | High | Rights and ownership are unresolved for reciters, timestamps, tafsir editions, morphology, and fonts | Keep all of these out of MVP until separately approved |
| Schema identity gaps | Medium-high | No dedicated surah/ayah/juz/page/word-token models; generic `Reference` fields may be insufficient | Decide stable identifiers and whether a future schema change is required |
| CMS sequencing | High | Publication gates cannot be enforced if CMS/reviewer workflow is deferred until after content/UI work | Move publication workflow ahead of content ingestion |
| Reference behavior gaps | Medium | Static fetches do not prove interaction, visual, audio, or responsive behavior | Use browser-based verification before committing to detailed UI behavior |
| Runtime verification gap | Medium | E2E specs exist but were not run; no screenshots/viewports were captured | Run allowed tests/browser checks in a separate implementation/testing workstream |
| Documentation drift | Medium | Original Phase 0 docs contain stale or overstated claims | Reconcile only in an allowed documentation workstream; do not alter original seven docs in this one |

## Corrections carried forward

- Primary navigation is implemented in source and asserted by E2E specs, although not browser-run in this workstream.
- Developer terms, FAQ, connected apps, API reference, and full-copy docs are now statically verified; redistribution rights remain unresolved.
- CMS/reviewer workflow must be treated as a prerequisite to content, not a late Phase 8 task.
- Static reference evidence must not be presented as interactive verification.
- `docs/replication-audit/` original seven files must remain untouched in this workstream; corrections live in the four new Phase 0.5 docs.

## Conditions to become ready

Phase 1 can be reconsidered only after all of the following are satisfied:

1. Approve at least one Arabic text source with explicit edition, rights holder, license, attribution, and version snapshot.
2. Approve at least one translation source with commercial-use clarity, exact attribution, version, and no-modification handling.
3. Approve metadata identity for surah/ayah and any juz/page boundaries included in MVP.
4. Decide whether ILM will add dedicated schema fields/models or use a documented slug/reference convention for surah/ayah/juz/page.
5. Implement or at least formally gate the publication workflow so no content can bypass source/license/reviewer/snapshot checks.
6. Define immutable canonical text storage and separate normalization rules for search.
7. Provide browser/computer-use or equivalent runtime verification for shell/navigation behavior.
8. Reconcile stale Phase 0 documentation in an allowed documentation workstream.
9. Obtain explicit authorization for a source/config/schema/code-changing implementation workstream.

## Recommended sequence after readiness

1. Source/license approval decision record.
2. Data identity/schema decision.
3. Publication/reviewer workflow implementation or enforcement gate.
4. Shell/navigation runtime verification.
5. Empty-state reader scaffold with no religious payload.
6. Minimal content ingestion only after gates pass.
7. Reader routes with Arabic + one translation.
8. Browser/a11y/responsive tests with real approved text.
9. Later phases: search, personalization, word-by-word, tafsir, audio.

Do not invert this sequence. A reader UI before trusted content creates the risk of fabricated or unattributable religious text.

## Final position

Research is complete enough to define the safe path, but Phase 1 implementation is **NOT READY**. The next safe step is a decision workstream for source/license approval and data identity, not coding.
