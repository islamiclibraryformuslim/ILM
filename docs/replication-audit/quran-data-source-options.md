# Quran Data Source Options

Audit date: 2026-11-28

## Scope

This document evaluates candidate Quran data sources for a future ILM reader. It is a research and risk document, not an approval record, ingestion plan, or legal opinion.

No religious text, translation, tafsir, audio, font, image, or dataset was downloaded into the repository. No source is marked approved by this document.

## ILM decision rule

A data source is usable for ILM only when all of the following can be satisfied:

1. The source identity, edition, publisher/institution, and rights holder are explicit.
2. The license permits the intended ILM use, including commercial use if ILM is commercial.
3. Exact attribution text and required links/notices can be stored and displayed.
4. The version/snapshot can be frozen and audited.
5. Version identity and reference identity survive every derived index or rendering.
6. A reviewer can verify authenticity and editorial separation.
7. Publication can be blocked server-side until source, license, attribution, reviewer, and snapshot records are complete.

This follows `docs/content/source-licensing.md:3-41` and `docs/content/editorial-policy.md:3-45`.

## Evidence levels

- **Observed**: present in fetched official documentation or repository source.
- **Search-result excerpt**: returned by web search from an official site but not independently rendered in this audit.
- **Described**: stated in official text but not exercised or downloaded.
- **Unverified**: not established sufficiently for an approval decision.
- **Approved**: not used in this document; no production source has been approved.

## Candidate source table

| Source | Evidence | Data described | License/permission terms observed | ILM status |
|---|---|---|---|---|
| Quran Foundation Developer API / Content Sync | `https://quran.com/developers`, `https://api-docs.quran.foundation/docs/api-reference`, `https://api-docs.quran.foundation/docs/tutorials/content-sync/full-copies-and-recovery/` | Content APIs for Quran text, chapters, verses, translations, tafsir, audio, recitations, pages, juz, hizb, ruku, manzil; full copies include `mushafs:1`, `quran_core:1`, `translations:19`, `word_by_word_translations:85`, `word_by_word_transliterations:60`, `tafsirs:151`, `recitations:10`, `chapter_recitations:159`, `articles:123` | APIs are free; no fixed rate limits currently stated; honor `429`/`Retry-After`; content APIs read-only; User APIs require Quran ID; Developer Terms define QF Content and Derived Materials broadly and restrict sale/redistribution of raw content; web-search excerpt from official FAQ says raw API/QF content may not be sold, sublicensed, or redistributed as a dataset, data feed, API, or content package | Candidate for API architecture, metadata, and possible licensed display after written clarification; **not approved for ingestion or redistribution** |
| Tanzil Quran Text | `https://tanzil.net/docs/Text_License`, `https://tanzil.net/download`, `https://tanzil.net/docs/Quran_Metadata` | Latest observed text release Version `1.1`, February 2021; metadata includes surah number, ayah count, revelation order, rukus, names, juz, hizb, quarters, manzil, page number, and sajda data | Text is CC BY 3.0; verbatim copying/distribution allowed; changing text is not allowed; source must be indicated; link to `tanzil.net` and copyright notice required in verbatim copies or files containing substantial text | Strong candidate for canonical Arabic text if edition authority and verbatim storage are accepted; **not approved until Source/License records are VERIFIED** |
| Tanzil translations | `https://tanzil.net/trans` | Translation catalog with translator and language information | Translations are for non-commercial purposes only; other use requires translator/publisher permission; more than three translations require a link back to `tanzil.net/trans/`; republishing the translation list elsewhere is not allowed without direct permission | Blocked for commercial ILM redistribution without explicit translator/publisher permission; **not approved** |
| Quranic Arabic Corpus | `https://corpus.quran.com/download`, `https://corpus.quran.com/faq.jsp` | Version `0.4`; syntactic and morphological annotation; each word tagged with part of speech and morphological features; builds on Tanzil-verified Arabic text | `Copyright (C) 2011 Kais Dukes`; GNU GPL; verbatim copying/distribution allowed; changing the file is not allowed; source must be indicated; link to `http://corpus.quran.com` and copyright notice must be reproduced; download requires contact email | Useful research source for word/morphology structure; transformation into ILM’s parsed per-token model needs review; **not approved** |
| AlQuran Cloud | `https://alquran.cloud/terms-and-conditions`, `https://alquran.cloud/credits` | API for Quran text, translations, audio/CDN; credits include Tanzil, GlobalQuran, KFGQPC, Quran Academy, Khaled Hosny, Dr Shehnaz Shaikh, Tim Buckwalter, and Quranwbw.com | Terms last updated `13 November 2026`; website/API/audio CDN free, no account/key; Quran text may be used/stored/shown freely but must remain exact and credit should be given if republished; translations and recitations retain translator/reciter copyright; personal/educational stream/embed/download allowed; commercial reciters may request removal; soft rate limits; cache audio | Candidate for cross-check/metadata and possible text use with exactness/attribution; **not approved for rehosting translations or audio** |
| QuranEnc | `https://quranenc.com/en/home/api` and official-site search-result excerpt containing “Terms and Policies” | Translation list, surah/aya translation, footnotes, surah names, translation audio, tafsir endpoints; downloadable SQLite/PDF/EPUB/XML/CSV/XLS formats; Hafs/Uthmanic text package `Hafs_20.zip` uses KFGQPC font v20 and matching text | Search-result excerpt states translations may be downloaded/republished verbatim with: no modification/addition/deletion, clear reference to QuranEnc, version number, transcript information retained, source notified of notes, updates to latest version, and no inappropriate advertisements | Strong candidate for verbatim translations if terms are directly confirmed and workflow preserves version/notice; **not approved until direct confirmation and ILM source records exist**. Tafsir terms remain unverified |
| Quran.ws | `https://quran.ws/docs/guidelines/licensing/` | Documentation describes display of Quran text, complete Muṣḥaf pages, ayah highlighting, clickable words, Tajwīd highlighting, riwayat, ayah-count mapping, search, bookmarks/progress, page geometry, annotation layers, encoding/normalization, provenance/digests, and offline rendering | Policy Version `1.0`, `1 September 2026`; code MIT; data/content CC BY 4.0; attribution waived for use inside products and required when data itself is republished; third-party material retains original terms; names/logos/trademarks not licensed; provenance fields requested; publisher disclaims warranty and asks publishers to verify against an authorized printed mushaf; purpose/adab restrictions stated | Promising engineering/reference source; underlying third-party material and per-resource manifests must be reviewed; **not approved** |
| `risan/quran-json` | `https://api.github.com/repos/risan/quran-json`, `https://raw.githubusercontent.com/risan/quran-json/main/README.md`, `https://api.github.com/repos/risan/quran-json/license` | Static JSON files: 15 Arabic scripts, 130 translations in 81 languages, 3 transliterations, recitation URL links, `manifest.json`, `chapters.json`, `/meta/sources.json`, `/meta/qa.json`; Hafs scripts have 6,236 verses; non-Hafs reading scripts carry `number_in_hafs` | Repository license is CC BY-SA 4.0; README states Tanzil scripts are CC BY 3.0 verbatim, QuranEnc translations permit republishing verbatim with credit/version, ClearQuran is CC BY-ND 4.0, some translations are public domain, generated transliterations are unreviewed, and linked audio hosts such as EveryAyah/MP3Quran state no license | Useful as a source-manifest and format reference; CC BY-SA/share-alike and unreviewed transliteration risks require review; **not approved** |
| KFGQPC Hafs font/text package referenced by QuranEnc | `https://quranenc.com/en/home/api` | `Hafs_20.zip` contains `Hafs_20.ttf`, `Hafs_20.woff2`, and `Quran_text.csv` with 6,236 ayah rows; docs say font and text must be used together | Third-party rights are stated to remain with original owners on similar sources; exact KFGQPC font/text license was not fetched in this Phase 0.5 work | Font and typeset text remain **unverified/not approved** |
| Quran.com pages/API raw output | Prior static fetch outputs and developer docs | Public pages expose QF Content; API may return content when authorized | Presence of content is not permission; QF terms restrict derived materials and raw redistribution | **Blocked**. No scraping, copying, or ingestion from Quran.com pages |

## Data coverage observed from Quran Foundation full-copy docs

- `mushafs:1`: metadata, page mappings, positioned words; no font files or images.
- `quran_core:1`: canonical Uthmani verse text plus word-level IndoPak, Uthmani Tajweed, and Imla'i text; Surah metadata; Juz/Hizb/Rub boundaries; no mushaf-specific pages.
- `translations:19`: translation full-copy resource.
- `word_by_word_translations:85`: word-by-word translation resource.
- `word_by_word_transliterations:60`: word-by-word transliteration resource.
- `tafsirs:151`: tafsir resource.
- `recitations:10`: recitation resource.
- `chapter_recitations:159`: verse and word timing segments.
- `articles:123`: article resource.

Coverage alone does not grant use rights. No full copy was downloaded.

## License conflict analysis

| Conflict | Why it matters | Safe handling |
|---|---|---|
| Verbatim-only sources vs normalized database text | Tanzil and Quranic Arabic Corpus terms prohibit changing text files; ILM likes normalized search fields | Store immutable canonical text separately; normalize only in `SearchDocument`; preserve source/version/attribution on every derived record |
| CC BY-SA data vs application database | `risan/quran-json` is CC BY-SA 4.0; adapting or redistributing datasets may trigger share-alike questions | Do not ingest until legal/product review decides whether ILM can comply or should use a different source |
| CC BY-ND translations | ClearQuran is described as CC BY-ND 4.0 by the repository README | No derivative rewriting, merging, or silent normalization; verify whether display with stable text is acceptable |
| QuranEnc no modification/addition/deletion | Translation terms are stricter than generic database editing flows | Use immutable translation rows, preserve footnotes/transcript information/version, and never present edited text as the translation |
| Recitation copyright | AlQuran Cloud states translator/reciter copyright remains; commercial reciters may request removal | No audio MVP until reciter/source/license/playback scope is verified |
| Word/morphology transformation | Quranic Arabic Corpus files may not be changed and require notice/link; ILM has no dedicated word-token model | Treat word-by-word as out of MVP scope until rights and schema are resolved |
| Tanafir/tafsir edition identity | QuranEnc has tafsir APIs but terms were not directly verified; QF full copies include many tafsirs | Keep tafsir out of MVP; require author/work/edition/translator/license/reviewer/version |
| API access vs redistribution | QF terms define broad QF Content and Derived Materials and restrict raw redistribution | API availability may support display under terms, but not dataset export, sale, or unapproved republication |

## Gaps requiring explicit approval

1. Which Arabic text edition/mushaf will be the ILM canonical source.
2. Whether verbatim-only text can be stored in Prisma `TextVariant.text` without being considered a changed file.
3. Which translation editions are permitted for ILM’s intended commercial/non-commercial use.
4. Exact attribution strings and required notices for every chosen edition.
5. Whether ILM may bundle text for offline use, or must fetch/display only.
6. Whether derived search indexes and snippets are allowed under each source’s terms.
7. Tafsir work titles, authors, translators, editions, licenses, and reviewer policy.
8. Reciter identities, styles/qira'at, playback scope, download/offline rights, and timestamp accuracy.
9. Mushaf page images, fonts, line/word geometry, and page-number metadata rights.
10. Version update/correction policy: when upstream changes, how ILM snapshots and republishes.
11. Whether Arabic script variants and riwayat beyond Hafs are in product scope.
12. Whether a source holds an authorized printed mushaf verification acceptable to ILM.

## Recommended posture for Phase 1 planning

- Do **not** download or ingest any candidate source in Phase 1.
- Prefer a minimal content path:
  - one verified Arabic text source,
  - one verified translation source,
  - verified surah/ayah/juz metadata,
  - no tafsir,
  - no word-by-word morphology,
  - no audio or timestamps,
  - no reciter catalog,
  - no dataset export.
- Build data contracts, source/license records, and empty states first.
- Keep canonical text immutable and separate from translations, transliterations, explanations, and search normalization.
- Require all reader-visible source and attribution data to be stored before content display.
- Treat `risan/quran-json` and `Quran.ws` as architecture/manifest references, not approved content sources.
- Treat Quran Foundation API docs as the clearest source of structured coverage, but not as redistribution permission.

## Conclusion

Several sources are promising, especially Tanzil for verbatim Arabic text, QuranEnc for verbatim translations, and Quran.ws/risan/quran-json for format/provenance engineering patterns. None is approved for ILM production content today because rights, attribution, versioning, review, and schema fit are unresolved.

The blocking issue is not a lack of candidates; it is the absence of verified source/license/reviewer records that satisfy ILM’s own publication gate.
