# Source Approval Register — Phase 0.7

Status: decision-state register only. Nothing in this register approves production data use or authorizes content ingestion.

## Decision principles

- **No production Quran text ingestion.
- No translation ingestion.
- No audio ingestion.
- No font adoption requiring unverified rights.
- No scraping.
- No source is approved merely because it is documented, public, or recommended.
- QF raw content remains excluded unless redistribution rights are explicitly resolved.

Status values used:

- `APPROVED` — signed off for production use. No source currently has this status.
- `APPROVED WITH CONDITIONS` — signed off subject to named conditions. No source currently has this status.
- `RECOMMENDED` — selected as a preferred candidate by documentation; not approved.
- `RESEARCHED` — documented but not selected for MVP.
- `NOT APPROVED` — may not be used for production content.
- `DEFERRED` — outside current MVP; may be revisited later.
- `EXCLUDED` — prohibited for current purpose.

## Register

| Source | Status | Exact source/edition | Version | License / attribution | Redistribution / commercial / API restrictions | Missing evidence | Next action |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Tanzil Uthmani Quran text | `RECOMMENDED` / `NOT APPROVED` | Tanzil Uthmani text; exact download options not yet approved | v1.1, February 2021 per `quran-source-decision-report.md:38` | CC BY 3.0; verbatim copies only; source “Tanzil Project” clearly indicated; link to `tanzil.net` | Verbatim redistribution allowed with attribution/link; no explicit commercial prohibition in reviewed text; no public content API documented | Written product/legal approval; exact download options; checksum; exact attribution text; reviewer verification | Approve exact artifact, hash it, record attribution, then permit only an authorized ingestion batch |
| Tanzil Quran metadata | `RECOMMENDED` / `NOT APPROVED` | Tanzil Quran Metadata; exact fields limited to MVP structure | v1.0 per `quran-source-decision-report.md:39` | Metadata page documents fields/downloads; separate license text not confirmed | Redistribution terms not separately confirmed; no API documented | Written reuse/attribution confirmation; exact version/checksum; field allowlist | Confirm terms or use a documented approved metadata source instead |
| Tanzil translations | `NOT APPROVED` | Tanzil translation catalog; no edition selected | Per translation | Non-commercial only; >3 translations require link back; list republishing restricted | Commercial use blocked; list redistribution blocked | Any per-edition permission; commercial clarity | Do not use for MVP translation |
| QuranEnc translation | `RECOMMENDED` / `NOT APPROVED` | One exact English edition to be selected by reviewer | Edition-specific version/date required | Publisher and QuranEnc credit; version number; transcript information; note notification; latest-version updates | Verbatim only; no modification/addition/deletion; no inappropriate ads; no auth required per API docs; rate limits not documented | Exact edition; direct terms confirmation; publisher credit; transcript details; attribution wording; reviewer approval; checksum | Select edition, directly confirm terms, record provenance, then seek approval |
| Quran Foundation / QF content | `EXCLUDED` for current ingestion / `NOT APPROVED` | quran_core, mushafs, translations, word-by-word, tafsir, recitations, chapter recitations, articles; no resource selected | Resource/schema versioning exists per `quran-source-decision-report.md:41` | Broad Developer Terms define QF Content and Derived Materials; attribution requirements | Raw API/QF content redistribution restricted per official-domain excerpt; APIs free; `429`/`Retry-After`; pre-live Content API limited; Content APIs read-only | Written redistribution clarification; exact resource approval; attribution wording | Keep excluded until rights are explicitly resolved |
| Quranic Arabic Corpus | `DEFERRED` / `NOT APPROVED` | Morphology/syntax corpus; not MVP | v0.4 per `quran-source-decision-report.md:44` | GPL; verbatim only; no changes; source link/copyright notice; contact email required | Verbatim redistribution under stated notice/contact conditions; commercial-use details not fully resolved | Contact/confirmation; schema fit; reviewer workflow; separate study-phase decision | Defer beyond MVP |
| AlQuran Cloud | `DEFERRED` / `NOT APPROVED` | Text, translations, editions, audio; no edition selected | Terms updated 13 November 2026 per `quran-source-decision-report.md:43` | Free API/CDN; no key; exact text required; translator/reciter copyrights remain | Personal/educational audio stream/embed/download; soft rate limits and audio caching guidance; translator/reciter rights remain | Exact edition; commercial/public-use clarity; attribution wording | Keep out of MVP; future stream/embed review only |
| `quran.ws` | `RESEARCHED` / `NOT APPROVED` | Broad Quran API/docs | Licensing v1.0, 1 September 2026 | Code MIT; data/content CC BY 4.0; attribution waived inside product, required when data republished; third-party terms remain | Names/logos/trademarks not licensed; provenance guidance; verify against printed mushaf | Per-resource manifest review; upstream rights; exact artifact/checksum | Reference only; do not ingest |
| `risan/quran-json` | `REFERENCE ONLY` / `NOT APPROVED` | Static JSON repository with mixed upstream sources | Manifest/sources/qa present | Repository CC BY-SA 4.0; mixed upstream licenses | Includes Tanzil, QuranEnc, ClearQuran CC BY-ND, public-domain, generated transliterations, audio links | Per-source rights review; exact artifact approval; review of generated transliterations | Use as schema/manifest reference only |
| KFGQPC / Uthmani font and text packages | `DEFERRED` / `UNVERIFIED` | No font or package selected | Unverified | License not confirmed | Bundling not approved | Font license; exact font file; redistribution terms | Do not adopt or bundle until verified |
| Audio providers linked by `risan/quran-json` | `EXCLUDED` / `NOT APPROVED` | EveryAyah, Islamic Network, MP3Quran links referenced; no audio selected | Unverified | Rights not established | No bundle/download permission established | Reciter/audio rights; takedown handling; exact recitation approval | Exclude from MVP |
| Quran.com public pages/reference site | `REFERENCE ONLY` / `EXCLUDED` as source | Visual reference only | Unstable public pages | Reuse rights not established | Do not scrape or copy | None required for current reference use | Continue structural reference only |

## Current approval totals

- `APPROVED`: 0
- `APPROVED WITH CONDITIONS`: 0
- `RECOMMENDED`: Tanzil Uthmani text, Tanzil metadata, QuranEnc translation
- `RESEARCHED`: `quran.ws`
- `DEFERRED`: Quranic Arabic Corpus, AlQuran Cloud, KFGQPC font/typography
- `EXCLUDED`: QF raw content for current ingestion, audio providers, Quran.com pages as a content source
- `NOT APPROVED`: all production religious content sources

## Required artifacts before any source can move to approval

Each candidate must have:

- exact source/edition identifier;
- source URL and documentation URL;
- license text/URL and interpretation;
- exact attribution wording;
- redistribution, commercial-use, offline, and API notes;
- version or issue date;
- immutable artifact checksum;
- fetched timestamp;
- reviewer identity and reviewer approval;
- provenance record in the data model;
- explicit implementation-batch authorization.

No such production artifact set currently exists.
