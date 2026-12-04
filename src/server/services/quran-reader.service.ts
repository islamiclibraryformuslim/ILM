import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { z } from "zod";
import {
  quranAyahReaderReadModelSchema,
  quranOverviewReadModelSchema,
  quranProvenanceReadModelSchema,
  quranSurahReaderReadModelSchema,
  quranSurahSummaryReadModelSchema,
  type QuranAyahReadModel,
  type QuranOverviewReadModel,
  type QuranProvenanceReadModel,
  type QuranSurahSummaryReadModel,
} from "@/modules/quran/read-models";
import {
  buildJuzNavigationIndex,
  buildMushafPageNavigationIndex,
  createAyahReferenceKey,
  quranNavigationIndexReadModelSchema,
  type QuranNavigationIndexReadModel,
} from "@/modules/quran/navigation";
import { createSurahSlug, readSurahNumberFromSlug } from "@/modules/quran/slugs";
import { quranFailure, quranSuccess, type QuranResult } from "@/modules/quran/types";
import { ayahNumberParamSchema, surahSlugSchema } from "@/modules/quran/validators";

const rawAyahSchema = z.strictObject({
  surahNumber: z.number().int().min(1).max(114),
  surahNameArabic: z.string().min(1),
  surahName: z.string().nullable(),
  ayahNumber: z.number().int().positive(),
  globalAyahNumber: z.number().int().positive(),
  arabicText: z.string().min(1),
  bismillahText: z.string().min(1).nullable(),
  sourceReference: z.strictObject({
    xml: z.string().min(1),
    txt: z.string().min(1),
  }),
});

const rawSourceSchema = z.strictObject({
  file: z.string().min(1),
  sha256: z.string().length(64),
  bytes: z.number().int().positive(),
  format: z.string().min(1),
  role: z.enum(["primary", "cross-check"]),
});

const rawDatasetSchema = z.strictObject({
  schemaVersion: z.literal(1),
  title: z.string().min(1),
  provider: z.string().min(1),
  license: z.string().min(1),
  sourceUrl: z.string().url(),
  numberingConvention: z.string().min(1),
  bismillahConvention: z.string().min(1),
  surahCount: z.literal(114),
  ayahCount: z.literal(6236),
  sources: z.array(rawSourceSchema).min(1),
  ayahs: z.array(rawAyahSchema).length(6236),
});

type RawAyah = z.infer<typeof rawAyahSchema>;
type RawDataset = z.infer<typeof rawDatasetSchema>;

const datasetPath = resolve(process.cwd(), "data/quran/quran-uthmani-v1.1.json");
const juzBoundaryPath = resolve(process.cwd(), "data/quran/navigation/juz-boundaries.v1.json");
const mushafPageBoundaryPath = resolve(process.cwd(), "data/quran/navigation/mushaf-page-boundaries.v1.json");
let cachedDataset: RawDataset | undefined;
let cachedSummaries: readonly QuranSurahSummaryReadModel[] | undefined;
let cachedProvenance: QuranProvenanceReadModel | undefined;
let cachedNavigationIndex: QuranNavigationIndexReadModel | undefined;

function readRawDataset(): QuranResult<RawDataset> {
  try {
    if (!cachedDataset) {
      cachedDataset = rawDatasetSchema.parse(JSON.parse(readFileSync(datasetPath, "utf8")));
    }
    return quranSuccess(cachedDataset);
  } catch {
    return quranFailure("CONTENT_UNAVAILABLE", "The validated Quran dataset could not be loaded.");
  }
}

function buildSurahSummaries(dataset: RawDataset): readonly QuranSurahSummaryReadModel[] {
  const bySurah = new Map<number, RawAyah[]>();
  for (const ayah of dataset.ayahs) {
    const records = bySurah.get(ayah.surahNumber) ?? [];
    records.push(ayah);
    bySurah.set(ayah.surahNumber, records);
  }

  return Array.from({ length: 114 }, (_, index) => {
    const number = index + 1;
    const records = bySurah.get(number);
    if (!records || records.length === 0) {
      throw new Error(`Missing records for surah ${number}`);
    }

    const nameArabic = records[0].surahNameArabic;
    const englishNameValues = new Set(records.map((record) => record.surahName).filter((name): name is string => name !== null));
    if (records.some((record) => record.surahNameArabic !== nameArabic) || englishNameValues.size > 1) {
      throw new Error(`Inconsistent surah metadata for surah ${number}`);
    }

    const englishName = englishNameValues.values().next().value ?? null;
    const globalNumbers = records.map((record) => record.globalAyahNumber);

    return quranSurahSummaryReadModelSchema.parse({
      number,
      slug: createSurahSlug(number),
      name: englishName ?? nameArabic,
      nameArabic,
      englishName,
      ayahCount: records.length,
      globalStart: Math.min(...globalNumbers),
      globalEnd: Math.max(...globalNumbers),
    });
  });
}

function readSurahSummaries(): QuranResult<readonly QuranSurahSummaryReadModel[]> {
  const datasetResult = readRawDataset();
  if (!datasetResult.ok) {
    return datasetResult;
  }

  try {
    cachedSummaries ??= buildSurahSummaries(datasetResult.data);
    return quranSuccess(cachedSummaries);
  } catch {
    return quranFailure("CONTENT_UNAVAILABLE", "The validated Quran dataset could not be indexed.");
  }
}

function readProvenance(): QuranResult<QuranProvenanceReadModel> {
  const datasetResult = readRawDataset();
  if (!datasetResult.ok) {
    return datasetResult;
  }

  try {
    cachedProvenance ??= quranProvenanceReadModelSchema.parse({
      title: datasetResult.data.title,
      provider: datasetResult.data.provider,
      license: datasetResult.data.license,
      sourceUrl: datasetResult.data.sourceUrl,
      numberingConvention: datasetResult.data.numberingConvention,
      bismillahConvention: datasetResult.data.bismillahConvention,
      sources: datasetResult.data.sources,
    });
    return quranSuccess(cachedProvenance);
  } catch {
    return quranFailure("CONTENT_UNAVAILABLE", "The Quran source provenance could not be loaded.");
  }
}

export function getQuranOverview(): QuranResult<QuranOverviewReadModel> {
  const surahsResult = readSurahSummaries();
  if (!surahsResult.ok) {
    return surahsResult;
  }

  const provenanceResult = readProvenance();
  if (!provenanceResult.ok) {
    return provenanceResult;
  }

  return quranSuccess(
    quranOverviewReadModelSchema.parse({
      surahs: surahsResult.data,
      provenance: provenanceResult.data,
    }),
  );
}

export function getSurahReaderBySlug(slug: string): QuranResult<import("@/modules/quran/read-models").QuranSurahReaderReadModel> {
  const parsedSlug = surahSlugSchema.safeParse(slug);
  if (!parsedSlug.success) {
    return quranFailure("INVALID_IDENTIFIER", "This surah route identifier is not valid.");
  }

  const surahNumber = readSurahNumberFromSlug(parsedSlug.data);
  if (surahNumber === null) {
    return quranFailure("INVALID_IDENTIFIER", "No surah is mapped to this route identifier.");
  }

  const surahsResult = readSurahSummaries();
  if (!surahsResult.ok) {
    return surahsResult;
  }
  const provenanceResult = readProvenance();
  if (!provenanceResult.ok) {
    return provenanceResult;
  }
  const datasetResult = readRawDataset();
  if (!datasetResult.ok) {
    return datasetResult;
  }

  const surah = surahsResult.data.find((candidate) => candidate.number === surahNumber);
  if (!surah) {
    return quranFailure("CONTENT_UNAVAILABLE", "This surah is not present in the validated dataset.");
  }

  const ayahs: QuranAyahReadModel[] = datasetResult.data.ayahs
    .filter((ayah) => ayah.surahNumber === surahNumber)
    .map((ayah) => ({
      reference: { surahNumber: ayah.surahNumber, ayahNumber: ayah.ayahNumber },
      globalAyahNumber: ayah.globalAyahNumber,
      arabicText: ayah.arabicText,
      bismillahText: ayah.bismillahText,
      sourceReference: ayah.sourceReference,
    }));

  if (ayahs.length !== surah.ayahCount) {
    return quranFailure("CONTENT_UNAVAILABLE", "This surah's ayah records are incomplete.");
  }

  return quranSuccess(
    quranSurahReaderReadModelSchema.parse({
      surah,
      surahs: surahsResult.data,
      ayahs,
      provenance: provenanceResult.data,
    }),
  );
}

export function getAyahReaderByRoute(
  slug: string,
  ayahParam: string,
): QuranResult<import("@/modules/quran/read-models").QuranAyahReaderReadModel> {
  const surahResult = getSurahReaderBySlug(slug);
  if (!surahResult.ok) {
    return surahResult;
  }

  const parsedAyahNumber = ayahNumberParamSchema.safeParse(ayahParam);
  if (!parsedAyahNumber.success) {
    return quranFailure("INVALID_ROUTE_INPUT", "This ayah route number is not valid.");
  }

  const index = surahResult.data.ayahs.findIndex((ayah) => ayah.reference.ayahNumber === parsedAyahNumber.data);
  if (index < 0) {
    return quranFailure("CONTENT_UNAVAILABLE", "This ayah is not present in the selected surah.");
  }

  const ayah = surahResult.data.ayahs[index];
  const previousAyahNumber = index > 0 ? surahResult.data.ayahs[index - 1].reference.ayahNumber : null;
  const nextAyahNumber =
    index < surahResult.data.ayahs.length - 1 ? surahResult.data.ayahs[index + 1].reference.ayahNumber : null;

  return quranSuccess(
    quranAyahReaderReadModelSchema.parse({
      surah: surahResult.data.surah,
      surahs: surahResult.data.surahs,
      ayah,
      previousAyahNumber,
      nextAyahNumber,
      provenance: surahResult.data.provenance,
    }),
  );
}

export function getJuzUnsupported(): QuranResult<never> {
  return quranFailure("UNSUPPORTED_REQUEST", "Juz boundaries are not present in the validated dataset.");
}

function readStructuralRegistry(path: string, label: string): QuranResult<unknown> {
  try {
    return quranSuccess(JSON.parse(readFileSync(path, "utf8")));
  } catch {
    return quranFailure("CONTENT_UNAVAILABLE", `${label} could not be loaded.`);
  }
}

export function getQuranNavigationIndex(): QuranResult<QuranNavigationIndexReadModel> {
  if (cachedNavigationIndex) {
    return quranSuccess(cachedNavigationIndex);
  }

  const datasetResult = readRawDataset();
  if (!datasetResult.ok) {
    return datasetResult;
  }

  const knownReferences = new Set(datasetResult.data.ayahs.map(createAyahReferenceKey));
  const juzRegistryResult = readStructuralRegistry(juzBoundaryPath, "The juz boundary registry");
  if (!juzRegistryResult.ok) {
    return juzRegistryResult;
  }
  const pageRegistryResult = readStructuralRegistry(mushafPageBoundaryPath, "The mushaf page boundary registry");
  if (!pageRegistryResult.ok) {
    return pageRegistryResult;
  }

  const juzResult = buildJuzNavigationIndex(juzRegistryResult.data, knownReferences);
  if (!juzResult.ok) {
    return juzResult;
  }
  const pageResult = buildMushafPageNavigationIndex(pageRegistryResult.data, knownReferences);
  if (!pageResult.ok) {
    return pageResult;
  }

  try {
    cachedNavigationIndex = quranNavigationIndexReadModelSchema.parse({
      juz: juzResult.data,
      page: pageResult.data,
    });
    return quranSuccess(cachedNavigationIndex);
  } catch {
    return quranFailure("CONTENT_UNAVAILABLE", "The Quran navigation index is invalid.");
  }
}
