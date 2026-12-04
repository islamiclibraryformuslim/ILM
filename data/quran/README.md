# Quran dataset staging area

This directory contains a validated, derived preparation dataset. It is not integrated into the UI, API, or database and is not approved for publication.

## Files

- `quran-uthmani-v1.1.json` — derived integration-ready staging dataset
- `validation/validation-report.md` — source hashes, validation checks, format differences, Bismillah investigation, and unresolved issues
- Source files: `docs/PDF/Quran/Source/quran-uthmani.txt` and `docs/PDF/Quran/Source/quran-uthmani.xml`

## Source integrity

The original TXT and XML files are immutable inputs. Their SHA-256 hashes are recorded in the dataset and validation report and verified before generation and tests. No source file is modified.

## Dataset schema

Each ayah record contains:

- `surahNumber`, `ayahNumber` — source-local indices
- `globalAyahNumber` — verified cumulative source order, not an explicit source identifier
- `surahNameArabic` — copied from XML `sura/@name`
- `surahName` — `null` because neither source provides an English name
- `arabicText` — copied verbatim from XML `aya/@text`
- `bismillahText` — copied verbatim from XML `aya/@bismillah` or `null`
- `sourceReference` — XML XPath and TXT line number

## Numbering and Bismillah

Source numbering is preserved exactly. No Bismillah text was added, removed, or merged. XML Bismillah attributes are preserved separately. See `validation/validation-report.md` for the display strategy, which is separate from source data and requires reviewer approval.

## Commands

- Regenerate: `npx tsx scripts/prepare-quran-dataset.ts`
- Validate tests: `npm run test -- tests/unit/quran-dataset.test.ts`

## Status

All structural checks pass for the supplied artifacts. Dataset contains 114 surahs and 6236 ayah records. Publication and UI integration remain blocked pending approval.
