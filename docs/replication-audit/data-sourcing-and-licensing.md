# Data Sourcing and Licensing Notes

Audit date: 2026-11-28

## Reference observation

Quran.com's developer page publicly describes APIs for Quran text, translations, tafsir, and recitations, and mentions scholarly verified content, corrections/feedback, and respect for source rights (`docs/replication-audit/reference-site-inventory.md`). The API documentation target observed was `https://api-docs.quran.foundation/`.

This audit did not verify rate limits, redistribution rights, attribution requirements, response contracts, or content licenses. API availability is not permission to copy or redistribute.

## ILM policy baseline

ILM already defines stricter sourcing rules than the current demo implementation uses:

- Every source record needs source name, author/institution, publisher, edition, copyright holder, license type, attribution requirements/exact text, usage permissions, source URL/documentation, and verification status (`docs/content/source-licensing.md:3-18`).
- Verification statuses: `UNVERIFIED`, `PENDING`, `VERIFIED`, `REJECTED` (`docs/content/source-licensing.md:18`).
- Publication is blocked for missing/unverified source or license, unresolved attribution, absent translation provenance, absent reviewer approval, or missing version snapshot (`docs/content/source-licensing.md:20-29`).
- Scraping copyrighted translations, assuming public access means redistribution rights, copying commercial tafsir/hadith translations without license, silently replacing translations, and publishing from unidentified editions are prohibited (`docs/content/source-licensing.md:31-37`).
- Current seed source/license are demonstration-only and unverified; no production source is approved (`docs/content/source-licensing.md:39-41`).
- Authenticity takes priority over quantity; no religious content is invented, inferred, auto-translated, or published without identifiable provenance (`docs/content/editorial-policy.md:3-5`).

## Required source categories

### Canonical Quran text

- Identify the mushaf/edition and verification authority.
- Store immutable canonical text with a stable edition identifier.
- Do not mutate canonical text through editorial forms.
- Do not derive text from scraped reference pages.

### Translations

- One entity per translation, with translator, language, edition, publisher, copyright holder, license, attribution text, reviewer, and version.
- No silent replacement.
- No commercial translation without explicit license.
- UI selector may list only verified translations.

### Transliteration

- Store as a separate rendering/entity, not authoritative translation.
- Record method/source and review status.
- Roman Urdu remains transliteration/rendered support, not authoritative translation, consistent with `docs/architecture/system-architecture.md:118-123`.

### Tafsir and scholarly interpretation

- Separate from translation and editorial explanation.
- Record author, work, edition, language, translator if any, license, attribution, reviewer, and version.
- Keep disputed opinions visible as scholarly opinions, not settled fact.

### Hadith and grading

- Store collection/book/chapter/number identifiers.
- Store grade, grader, grading source, edition, notes, and verification status.
- Never display a bare grade such as `Sahih` without provenance (`docs/content/editorial-policy.md:47-52`).

### Recitation/audio

- Record reciter, style/qira'at if applicable, source, provider, license, attribution, and permitted playback/download scope.
- Do not enable download/offline use unless rights explicitly allow it.
- If ayah highlighting is used, verify timestamp accuracy and source permission.

### Dua and topic content

- Quranic duas and hadith-derived duas must retain their primary source references.
- Arabic, transliteration, meaning, occasion, and reference remain distinct fields.
- Topic cards must link to verified evidence rather than free-form summaries.

### Search index

- `SearchDocument` may contain normalized forms, aliases, and transliteration variants.
- Canonical religious text must not be normalized in place (`docs/architecture/system-architecture.md:101-105`).
- Every search result must identify the underlying source/edition.

## Ingestion gate checklist

Before any content item becomes visible:

1. Source identity is present and `VERIFIED`.
2. License identity is present and `VERIFIED`.
3. Exact attribution text is stored.
4. Translation provenance exists where applicable.
5. Reference identifier exists: surah/ayah, hadith collection/book/number, dua source, or topic evidence.
6. Reviewer identity and approval exist.
7. Translator is not the approver for their own translation.
8. Version snapshot exists.
9. Publication transition is enforced server-side.
10. Immutable audit record is created.

## Recommended licensing decision table

| Data type | Allowed path | Blocked path |
|---|---|---|
| Quran Arabic text | Verified edition/source record | Scraped Quran.com page text |
| Translation | Licensed, attributable edition | Publicly visible translation copied without permission |
| Tafsir | Licensed work with reviewer/version | Commercial tafsir copied or summarized as original |
| Audio | Licensed stream/source with reciter metadata | Downloading/rehosting Quran.com audio |
| Reciter metadata | Source-backed catalog entries | Scraped profile text/images |
| Hadith grading | Structured provenance record | Bare grade label without grader/source |
| Dua | Primary-source backed entry | Invented or unsourced supplication |
| Search data | Derived index with source identity | Mutated canonical text or unattributed snippets |

## Current-state conclusion

ILM is not blocked by missing principles; it is blocked by missing approved content. The repository intentionally contains demonstration-only content and no approved production source. The safest replication strategy is to build shell, routes, data contracts, and UI states first, then populate them only through the existing editorial/licensing workflow.
