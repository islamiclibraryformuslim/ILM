# Hadith extraction validation report

- Status: `PASS_WITH_WARNINGS`
- Publication status: `STAGED`
- Approval status: `NOT_APPROVED`
- PDFs: 288
- Pages: 5861
- Records: 19912
- Collections: 8

## Checks

- schemaCompliance: `PASS`
- sourceMappingValid: `PASS`
- stableIdentifiers: `PASS`
- extractionCompleteness: `FAIL`
- missingText: `PASS`
- duplicateDetection: `PASS`
- numberingConsistency: `FAIL`
- datasetReproducibility: `PASS`

## Failures and warnings

- Extraction failures: 1
- Invalid PDF headers: 1
- Files with no reliable markers: 0
- Page-level extraction errors: 0
- Empty record text: 0
- Invalid source mappings: 0
- Duplicate body groups: 9
- Units with duplicate source numbers: 13

## Limitations

- No Arabic source text is present in the supplied PDFs; Arabic fields remain null.
- Translator, publisher, edition statement, publication date, license, and scholarly grading were not established by the supplied sources.
- Extracted text is preserved verbatim in rawText; display text only removes known running headers/footers and collapses blank lines.
- Some English records contain Arabic phrases from the source; these are flagged and are not represented as original Arabic text.
