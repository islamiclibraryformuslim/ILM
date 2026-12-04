# Hadith staged dataset

This workspace contains English Hadith text extracted from the supplied PDF archive and an inventory-only Urdu dataset.
The records are staged, unreviewed translation representations. They are not scholarly-verified content.

## Files

- `collections/hadith-en-staged-v1.json` — structured English collections, books, chapters, and hadith records.
- `collections/hadith-ur-staged-v1.json` — inventory-only Urdu collections and volumes with zero extracted records.
- `editions/hadithcollection-en-pdf-batch-v1.json` — English edition metadata supported by the PDFs.
- `editions/hadith-ur-inventory-only-v1.json` — Urdu inventory-only edition metadata.
- `manifests/source-inventory-en.v1.json` and `source-inventory-en.v1.md` — separate English PDF inventory.
- `manifests/source-inventory-ur.v1.json` and `source-inventory-ur.v1.md` — separate Urdu PDF inventory.
- `manifests/source-pdfs.v1.json` — English PDF inventory used by extraction.
- `manifests/dataset-manifest.v1.json` — English dataset-level provenance and generation metadata.
- `manifests/language-coverage.v1.json` — independent language availability status.
- `manifests/cross-language-correspondence.v1.json` and `.md` — unresolved correspondence report.
- `extraction/pages/en/*.jsonl` — verbatim per-page extracted English text and marker counts.
- `extraction/extraction-log.v1.json` — per-file extraction status, warnings, and failures.
- `validation/validation-report.json` and `validation/validation-report.md` — English validation results.
- `validation/urdu-validation-report.json` and `urdu-validation-report.md` — Urdu inventory validation results.
- `../schemas/hadith-dataset.schema.json` — JSON Schema for the structured datasets.

## Language policy

- English and Urdu are independent `TRANSLATION` datasets; English is `ltr` and Urdu is `rtl`.
- `originalText` is always `null`; the supplied PDFs do not contain original Arabic text as a separate field.
- Arabic phrases embedded in the English PDF text remain in the extracted wording and are flagged; they are not treated as Arabic originals.
- Urdu sources are inventoried only. Their text layer is unusable for hadith-level extraction, so all 75 PDFs are flagged OCR-required and no Urdu records were fabricated.
- English and Urdu correspondence is `UNRESOLVED`; collection names and source numbers are not treated as equivalent.

## Regeneration

```bash
python scripts/inventory-hadith-sources.py
python scripts/inventory-hadith-sources.py --check
python scripts/prepare-hadith-dataset.py
python scripts/prepare-hadith-dataset.py --check
```

Install `scripts/requirements-hadith.txt` (`pypdf==6.1.3`, `cryptography==46.0.3`). The script only reads the PDF archive.

## Current validation

- Status: `PASS_WITH_WARNINGS`
- PDFs: 288
- Records: 19912
- Publication status: `STAGED`
