# Quran Source Decision Report — Phase 0.6

Status: planning evidence for Phase 1. This document does not approve content ingestion and does not authorize implementation.

## Scope

This report evaluates public documentation only. No Quran text, translation, tafsir, recitation dataset, or bundled source file was downloaded. No source endpoint was used as a content source. No application source, schema, config, dependency, or lockfile was changed.

Evidence labels used below:

- `V` — verified from public provider documentation fetched during Phase 0.5 or Phase 0.6.
- `S` — verified only from a search-result excerpt on the provider's official domain; direct confirmation still required.
- `U` — unverified; documentation exists but relevant terms were not confirmed.
- `A` — planning assumption, not a provider fact.

## MVP decision summary

The evidence supports a narrow MVP using exactly three content classes: Arabic Uthmani text, one translation stream, and structural metadata. All other classes remain out of scope.

| Content class | MVP decision | Primary source | Backup source | Required conditions |
| --- | --- | --- | --- | --- |
| Arabic Quran text | Include | Tanzil Uthmani text v1.1 | None approved; Quran Foundation `quran_core:1` is a conditional future candidate only | Verbatim text only; Tanzil source link and attribution; exact file checksum recorded; reviewer check before publication |
| Translation of meanings | Include one stream only | QuranEnc translation, exact edition selected later by reviewer | None approved; `risan/quran-json` is not an independent backup because it repackages upstream translations | Verbatim only; publisher and QuranEnc credit; version number and transcript info retained; no inappropriate ads; notify QuranEnc of notes; update to latest version |
| Surah/ayah metadata | Include | Tanzil Quran Metadata v1.0 | Conditional future candidate: Quran Foundation `quran_core:1` | Store source/version; do not infer missing fields; reviewer confirms 114 surahs and 6236 ayahs |
| Juz/hizb/ruku/manzil metadata | Include only as provider supplies | Tanzil Quran Metadata v1.0 | Conditional future candidate: Quran Foundation `quran_core:1` | No mushaf-page equivalence; no fabricated boundaries |
| Mushaf page numbers | Exclude from MVP | None | Future candidate: Quran Foundation `mushafs:1` or `quran.ws` | Requires page-map and font/license review |
| Transliteration | Exclude from MVP | None | Conditional future candidates: Quran Foundation word transliterations or `risan/quran-json` generated transliterations | Unreviewed generated data is not acceptable as authentic Quran text |
| Word-by-word translation | Exclude from MVP | None | Conditional future candidates: Quran Foundation or Quranic Arabic Corpus | Rights and presentation rules unresolved |
| Morphology/syntax | Exclude from MVP | None | Future candidate: Quranic Arabic Corpus | GPL/verbatim/contact obligations plus scholarly review |
| Tafsir | Exclude from MVP | None | Conditional future candidates: Quran Foundation `tafsirs:151` or QuranEnc tafsir endpoints | Tafsir is not translation; separate reviewer and license approval required |
| Audio recitation | Exclude from MVP | None | Conditional future candidates: Quran Foundation recitation resources, AlQuran Cloud, QuranEnc audio | Audio copyrights, stream/download rights, and takedown handling unresolved |
| Verse/word audio timestamps | Exclude from MVP | None | Conditional future candidate: Quran Foundation `chapter_recitations:159` | Useful only after audio source approval; timing is not content authority |

## Provider matrix

| Provider | Documentation URL(s) | Coverage | API/data format | License/attribution | Redistribution/commercial/offline | API restrictions | Versioning/reliability | MVP fit |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Tanzil Quran Text | `https://tanzil.net/download`, `https://tanzil.net/docs/Text_License` | Verbatim Quran text; Simple, Simple Plain/Minimal/Clean, Uthmani, Uthmani Minimal; optional pause/sajdah/rub-el-hizb signs | `V`: download form; Text, Text with aya numbers, XML, MySQL dump; no public content API documented | `V`: CC BY 3.0; verbatim copies only; source “Tanzil Project” clearly indicated; link to `tanzil.net` | `V`: verbatim redistribution allowed with attribution/link; no explicit commercial prohibition in reviewed text; offline bundle allowed only under the same conditions | No API-rate facts documented | `V`: latest release v1.1, February 2021; long-standing project; changes log and mailing list available | **Primary for Arabic text**; select Uthmani, record exact options/checksum, preserve verbatim |
| Tanzil Quran Metadata | `https://tanzil.net/docs/Quran_Metadata` | `V`: surah number, ayah count, revelation order, start line, rukus, Arabic/English/transliterated names; juz, hizb, hizb quarters, manzil, ruku, Medina page, sajda | `V`: `quran-data.xml`, `quran-data.js`; no API documented | `V`: metadata page states data items and download, but no separate license text was present in the fetched page; treat license terms as `U` pending confirmation | `U`: redistribution terms not separately confirmed on metadata page | No API-rate facts documented | `V`: latest release v1.0 | **Primary for structural metadata**, conditional on confirming license/attribution and recording version |
| Tanzil Translations | `https://tanzil.net/trans` | Translation catalog | `V`: download/browse pages | `V`: non-commercial use; more than three translations require link back; translation-list republishing not allowed without permission | `V`: commercial use blocked; list redistribution blocked | No API-rate facts documented | `V`: provider pages list versions per translation | **Reject for MVP** unless non-commercial status and per-translation terms are formally confirmed; QuranEnc has clearer republish terms |
| Quran Foundation Developer/Content APIs | `https://quran.com/developers`, `https://api-docs.quran.foundation/docs/api-reference`, `https://api-docs.quran.foundation/docs/tutorials/content-sync/full-copies-and-recovery/` | `V`: quran_core, mushafs, translations, word-by-word translations/transliterations, tafsirs, recitations, chapter recitations, articles | `V`: REST API; content sync snapshots; JSON envelope with metadata plus records; `quran_core:1` has chapter/verse/word/juz/hizb/rub-el-hizb records | `V`: broad Developer Terms definitions of QF Content and Derived Materials; attribution requirements; canonical text use subject to terms | `S`: official search excerpt indicates raw API/QF content may not be sold, sublicensed, redistributed as dataset/data feed/API/content package; written clarification required before any bundle | `V`: APIs free; no fixed current rate limit; `429` with `Retry-After`; pre-live Content API only Al-Fatihah and Al-Baqarah; Content APIs read-only; User APIs require Quran ID | `V`: schema version, sync sequence, snapshot invalidation and mutation model; comprehensive resources | **Not approved for content ingestion**; future conditional source only after redistribution clarification |
| QuranEnc | `https://quranenc.com/en/home/api`, `https://quranenc.com/en/home` | `V`: translations in 80+ languages, explanations, PDFs, audio, tafsir browse | `V`: API endpoints for translation list, surah/ayah translation, audio translations, tafsir; XML/CSV/Excel/SQLite downloads; API docs state no authentication required | `S` and provider-page excerpt: translations may be downloaded and republished verbatim; publisher and QuranEnc credit; version number; transcript info; notify source of notes; update latest; no inappropriate ads | `S`: explicit republish permission for translations; no modification/addition/deletion; commercial-use language not stated, but inappropriate ads prohibited; offline storage requires preserving version/transcript/attribution | `V`: no authentication required; rate limits not documented in reviewed docs | `V`: per-translation dates and versions, e.g. catalog entries show version/date; multiple formats and active revision | **Primary for one translation stream**, after exact edition and reviewer approval |
| AlQuran Cloud | `https://alquran.cloud/api`, `https://alquran.cloud/terms` | `V`: Quran text, translations, editions, audio | `V`: JSON API and audio CDN | `V`: free API/CDN; no key; text must remain exact; translator and reciter copyrights remain | `V`: terms updated 13 November 2026; personal/educational audio stream/embed/download; soft rate limits and audio caching guidance | `V`: soft rate limits; cache audio | `V`: edition metadata and terms date | **Reject for MVP ingestion**; useful only as future stream/embed candidate with separate rights review |
| Quranic Arabic Corpus | `https://corpus.quran.com/download`, `https://corpus.quran.com/faq.jsp` | `V`: morphology, syntax, dependency trees; based on Tanzil text | `V`: downloadable data, version 0.4 | `V`: GPL; verbatim only; no changes; source link and copyright notice; contact email required for use details | `V`: verbatim redistribution under stated notice/contact conditions; commercial-use details not fully resolved | No API-rate facts documented | `V`: version 0.4 | **Exclude from MVP**; future study-feature candidate only |
| `quran.ws` | `https://quran.ws/docs/guidelines/licensing/` | `V`: broad Quran API/data docs | `V`: API/docs | `V`: code MIT; data/content CC BY 4.0; attribution waived inside product but required when data is republished; third-party terms remain | `V`: names/logos/trademarks not licensed; verify content against printed mushaf; provenance guidance | API rate facts not documented | `V`: licensing v1.0, 1 September 2026 | **Not approved for MVP**; broad but third-party terms and provenance burden remain |
| `risan/quran-json` | `https://github.com/risan/quran-json`, `https://raw.githubusercontent.com/risan/quran-json/master/README.md`, `https://raw.githubusercontent.com/risan/quran-json/master/LICENSE` | `V`: 15 Arabic scripts, 130 translations in 81 languages, 3 transliterations, recitation URL links, manifest/source/qa files; Hafs 6236 | `V`: static JSON with CORS; no API key | `V`: repository license CC BY-SA 4.0; upstream licenses mixed | `V`: includes Tanzil, QuranEnc, ClearQuran CC BY-ND, public-domain, and generated transliteration material; translation and audio rights vary | CORS-friendly static hosting; no API-rate facts documented | `V`: manifest and sources/qa provide traceability | **Reference only**; acceptable as schema/manifest inspiration, not as an ingestion bundle |
| Quran.com public pages/reference site | `https://quran.com` | `V`: visual parity reference only | Not a data source | Not established for reuse | Reject as source; do not scrape | N/A | `U` for stable snapshot terms | **Reference only** |
| KFGQPC / Uthmani font and text packages | Provider-specific font/text package URLs were not verified in Phase 0.6 | `U`: may support Arabic typography | `U` | `U`: font license not confirmed | `U`: bundling not approved | N/A | `U` | **Defer**; no new font package in MVP until license is verified |
| Audio providers linked by `risan/quran-json` | Manifest links such as EveryAyah, Islamic Network, MP3Quran | `V`: links exist in manifest; rights not established | `V`: audio file links | `U` | `U`: do not bundle or download | N/A | `U` | **Exclude from MVP** |

## Category-level evaluation

| Category | Candidates evaluated | Evidence-based conclusion |
| --- | --- | --- |
| Arabic text | Tanzil, Quran Foundation, AlQuran Cloud, `quran-json`, `quran.ws` | Tanzil has the clearest simple verbatim redistribution terms. Quran Foundation is richer but blocked by raw-content redistribution uncertainty. AlQuran Cloud requires exact text and has its own terms. `quran-json` and `quran.ws` repackage or reference upstream sources. |
| Translation | Tanzil translations, QuranEnc, AlQuran Cloud, `quran-json`, `quran.ws` | QuranEnc has the clearest explicit republish terms for translation content. Tanzil translations are non-commercial and list redistribution is restricted. `quran-json` is not independent because it includes upstream translations. |
| Transliteration | Quran Foundation word transliterations, `quran-json` generated transliterations, Tanzil name transliteration | Tanzil names are metadata, not Quran-text transliteration. Quran Foundation resource `60` has structured word transliterations but is not approved. `quran-json` transliterations are generated and unreviewed. Exclude from MVP. |
| Surah/ayah metadata | Tanzil, Quran Foundation `quran_core:1`, `quran-json` | Tanzil metadata is sufficient for MVP structure. Quran Foundation has richer canonical records but redistribution clarification is pending. `quran-json` is a static repackaging. |
| Juz/page/hizb/navigation metadata | Tanzil, Quran Foundation `quran_core:1`/`mushafs:1`, `quran.ws` | Juz/hizb/ruku can come from Tanzil metadata. Mushaf page layout requires `mushafs:1` or equivalent and is deferred. Do not conflate Medina page number with arbitrary app pagination. |
| Word-by-word translation | Quran Foundation, Quranic Arabic Corpus, `quran-json` | Useful for study but not MVP. Quranic Arabic Corpus has verbatim/GPL obligations; Quran Foundation redistribution is unresolved; `quran-json` mixes upstream licenses. |
| Morphology | Quranic Arabic Corpus, Quran Foundation word data | Quranic Arabic Corpus is the strongest documented candidate but requires GPL/verbatim/contact compliance and scholarly review. Exclude from MVP. |
| Tafsir | Quran Foundation `tafsirs:151`, QuranEnc tafsir endpoints, `quran-json` | Tafsir must not be presented as translation or Quran text. Range-based tafsir records add modeling complexity. Exclude from MVP. |
| Audio recitation | Quran Foundation, AlQuran Cloud, QuranEnc, `quran-json` links | Audio rights are separate and unresolved. AlQuran Cloud limits audio use to personal/educational contexts in reviewed terms. Exclude from MVP. |
| Verse/word timestamps | Quran Foundation `chapter_recitations:159` | Technically documented with millisecond timestamps and word segments, but useful only after an audio source is approved. Exclude from MVP. |

## Licensing and authenticity concerns

- Public availability is not permission to redistribute. No source is approved merely because it has an API or download form.
- The MVP must avoid bundling raw provider snapshots or derived datasets until the chosen provider's redistribution terms are written and reviewed.
- Tanzil text may be copied only verbatim; UI may style and lay it out, but must not alter the text, add punctuation, or “fix” spelling.
- QuranEnc translation text must remain verbatim. Preserve publisher/source credits, version number, transcript information, and note-notification workflow.
- No inappropriate ads may accompany displayed QuranEnc translations (`S`; direct confirmation still required).
- AlQuran Cloud requires exact text and leaves translator/reciter rights intact.
- Quranic Arabic Corpus requires GPL/verbatim notice/contact obligations.
- `quran.ws` code and data licenses are distinct; third-party content terms remain.
- `risan/quran-json` repository licensing does not override upstream licenses in its manifest.
- Fonts are separate assets; do not bundle a Quran font until its license is verified.
- Every future content record needs provenance: provider, edition/resource ID, source URL, license URL, version/date, fetched timestamp, checksum, attribution text, reviewer ID, and publication status.
- A reviewer must verify any imported text against a printed mushaf/source edition before publication. No generated, guessed, summarized, placeholder, or model-written Quranic text may be published.

## Required confirmations before implementation

1. Written product/legal decision approving Tanzil Uthmani v1.1 as the primary Arabic text source and recording exact download options/checksum.
2. Written confirmation of Tanzil metadata reuse terms/attribution or a decision to derive minimal metadata only from an approved source.
3. Exact QuranEnc English translation edition selected, with version/date, publisher credit, transcript details, and reviewer approval.
4. Direct confirmation of QuranEnc terms on the provider site, not only the official-domain search excerpt.
5. Clarification that QF raw API/QF Content or Derived Materials may or may not be stored; until clarified, no QF content snapshot is ingested.
6. Confirmation of any Arabic font license before bundling a font.
7. Product decision that ILM MVP contains no ads around translations; otherwise QuranEnc suitability must be re-evaluated.

## Final recommendation

Proceed with specification and implementation planning only. Do not implement ingestion in Phase 1 until the confirmations above are closed. The recommended MVP source set is Tanzil Uthmani text plus Tanzil structural metadata plus one verbatim QuranEnc translation edition, with no other content classes.
