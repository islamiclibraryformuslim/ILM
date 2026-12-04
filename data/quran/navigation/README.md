# Quran navigation structural data

This directory is separate from `data/quran/quran-uthmani-v1.1.json`. It holds versioned structural navigation contracts for Juz and Madinah Mushaf page boundaries.

## Current status

- `juz-boundaries.v1.json`: unavailable; zero boundaries.
- `mushaf-page-boundaries.v1.json`: unavailable; zero mappings.

No Juz boundaries or Mushaf page boundaries are supplied by the staged Tanzil text sources in `docs/PDF/Quran/Source/`. The prepared Quran text dataset contains surahs, ayahs, ayah text, Bismillah fields, source references, and verified cumulative ayah numbers. It does not contain `juz`, `page`, `hizb`, `rub`, `manzil`, `ruku`, or Mushaf pagination fields.

No boundaries have been inferred from ayah counts, global ayah numbers, surah order, or evenly divided ranges. Doing so would create unverified Quran structural data.

## Provenance requirement

A registry may only change from `UNAVAILABLE` to `AVAILABLE` when all of the following are recorded in its `provenance` object:

- identifiable provider;
- source URL;
- license and license URL;
- edition or resource version;
- source checksum;
- named reviewer;
- approval status of `APPROVED`.

When `status` is `UNAVAILABLE`, `provenance` must be `null` and the boundary array must be empty. When `status` is `AVAILABLE`, the Juz registry must contain exactly 30 boundaries and the Mushaf page registry must contain exactly 604 boundaries. Every start and end ayah reference must exist in the validated Quran text dataset, must be ordered, and must not overlap the previous boundary.

## Licensing

No Juz or page boundary source is currently approved for inclusion. Until an approved source is recorded, the UI must present all Juz and Page navigation entries as unavailable and must not fabricate destinations.
