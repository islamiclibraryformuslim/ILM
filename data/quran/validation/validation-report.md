# Quran dataset validation report

## Status

STRUCTURAL PASS. Preparation only: not approved for publication or UI integration without source, license, reviewer, and Basmala-numbering sign-off.

## Files examined

| File | Role | Bytes | SHA-256 | Format |
| --- | --- | ---: | --- | --- |
| `quran-uthmani.xml` | primary | 1555270 | `AF9311C521B5DADAB01EA1EF259C281FFA83CF224BAD24EE89469CE1C3C72916` | Tanzil Uthmani XML v1.1 with sura and aya attributes |
| `quran-uthmani.txt` | cross-check | 1409970 | `AA0BF9278A177A12E6D9BEF621CE37A1D24FA35168B5AE9C13EBCBE01E3686CF` | Tanzil Uthmani line format with surah|ayah|text records |

Original files were read only. They were not overwritten, normalized, reformatted, or edited.

## Provenance from source files

- Title: Tanzil Quran Text (Uthmani, Version 1.1)
- Provider: Tanzil Project
- License: Creative Commons Attribution 3.0
- Update reference in source: http://tanzil.net/updates/
- Copyright and terms blocks are preserved in both source files and must accompany any reuse.

## Validation checks

| Check | Result | Detail |
| --- | --- | --- |
| TXT data record count | PASS | 6236 data records; 2 blank trailer lines; 28 copyright lines |
| TXT surah count | PASS | 114 distinct surahs |
| XML surah count | PASS | 114 sura elements |
| XML ayah count | PASS | 6236 aya elements |
| Expected surah verse counts | PASS | all 114 counts match in both sources |
| Missing ayah identifiers | PASS | no expected identifier is absent from either source |
| Duplicate ayah identifiers | PASS | no duplicates in either source |
| Ordering | PASS | txt ordered=true; xml ordered=true |
| XML integrity | PASS | <?xml version="1.0" encoding="utf-8" ?>; one quran root; 1 copyright comment block; balanced sura/aya elements; required attributes only |
| Arabic text and allowed characters | PASS | all text fields contain Arabic block characters and spaces only |
| TXT/XML text correspondence | PASS | TXT equals XML text plus XML bismillah prefix where present |
| Bismillah representation | PASS | xml attribute=112; embedded in text surahs=1; absent surahs=9; txt aya-one records=113 |
| Global ayah sequence | PASS | 6236 cumulative identifiers |

## TXT and XML differences

- TXT is a line format: `surahNumber|ayahNumber|arabicText`. It has 6236 data records followed by 2 blank lines and 28 copyright lines.
- XML is an element format: `<sura index name>` containing self-closing `<aya index text bismillah?>`. It has 114 surahs and 6236 ayahs.
- TXT embeds Bismillah inline in the `arabicText` field where present. XML exposes it as a separate `bismillah` attribute on `aya index="1"`, except Surah 1 where it is the aya text and Surah 9 where it is absent.
- XML provides Arabic surah names; TXT does not. No English surah names exist in either source, so `surahName` is `null` in the derived dataset.
- Neither source supplies an explicit global ayah identifier. The derived `globalAyahNumber` is cumulative source order only.
- No XML schema or DTD was supplied. XML validation is strict format-specific well-formedness: declaration, one root, balanced elements, allowed attributes, self-closing aya elements, and no unexpected content. It is not external schema validation.

## Bismillah handling

- XML `bismillah` attributes: 112; surahs with Bismillah embedded in aya text: 1; surahs with no Bismillah: 9.
- Distinct XML attribute values and counts: `بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ` × 110; `بِّسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ` × 2.
- TXT aya-one records beginning with a source Bismillah phrase: 113.
- Distinct TXT prefix values and counts: `بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ` × 111; `بِّسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ` × 2.
- Source data is unchanged. Display strategy is separate: Preserve source records unchanged. For future display only, render a separate unnumbered Bismillah line where the XML aya has a bismillah attribute; render Surah 1 and Surah 9 exactly as sourced. Reviewer approval is required before any display use.

## Dataset generation

- Output: `data/quran/quran-uthmani-v1.1.json`
- Schema version: 1
- Surahs: 114
- Ayah records: 6236
- Primary text field: XML `aya/@text`, copied verbatim.
- Bismillah field: XML `aya/@bismillah`, copied verbatim or `null`.
- Cross-reference: each record includes TXT line number and XML XPath in `sourceReference`.
- No seed data, UI changes, API changes, or database changes were made.

## Unresolved issues

- Source and license remain unapproved for production religious content publication.
- Basmala/Ayah numbering decision remains unconfirmed by a reviewer; source-local numbering is preserved without applying a display convention.
- English `surahName` is unavailable in the supplied sources.
- `globalAyahNumber` is derived from source order, not an identifier present in either source.
- No external XML schema or DTD was provided for formal schema validation.

## Conclusion

The derived dataset is structurally validated and suitable only as a staging integration artifact. It is not ready for publication or UI integration until provenance, redistribution terms, reviewer approval, and Basmala numbering decisions are resolved.
