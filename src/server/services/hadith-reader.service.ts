import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { z } from "zod";
import {
  hadithBookReadModelSchema,
  hadithBookSummaryReadModelSchema,
  hadithChapterSummaryReadModelSchema,
  hadithCollectionReadModelSchema,
  hadithCollectionSummaryReadModelSchema,
  hadithEditionReadModelSchema,
  hadithListItemReadModelSchema,
  hadithLanguageContextSchema,
  hadithOverviewReadModelSchema,
  hadithReaderReadModelSchema,
  hadithSearchReadModelSchema,
  hadithValidationSummaryReadModelSchema,
  type HadithBookSummaryReadModel,
  type HadithChapterSummaryReadModel,
  type HadithCollectionSummaryReadModel,
  type HadithListItemReadModel,
  type HadithReaderReadModel,
  type HadithSearchReadModel,
} from "@/modules/hadith/read-models";
import { hadithFailure, hadithSuccess, type HadithResult } from "@/modules/hadith/types";
import {
  hadithBookNumberSchema,
  hadithCollectionSlugSchema,
  hadithContentLanguageSchema,
  hadithIdSchema,
  hadithSourceNumberSchema,
  type HadithContentLanguage,
} from "@/modules/hadith/validators";

const rawSourceSchema = z.object({
  pdf: z.string().min(1),
  pdfSha256: z.string().length(64),
  startPage: z.number().int().positive(),
  endPage: z.number().int().positive(),
  reference: z.string().min(1),
});

const rawHadithSchema = z.object({
  id: z.string().regex(/^hadith-[a-f0-9]{12}$/),
  collectionSlug: z.string().min(1),
  collectionTitle: z.string().min(1),
  numbering: z.object({
    unitLabel: z.string().min(1),
    bookNumber: z.number().int().positive().nullable(),
    volumeNumber: z.number().int().positive().nullable(),
    sourceNumber: z.number().int().positive(),
    sourceReference: z.string().min(1),
  }),
  unitTitle: z.string().min(1),
  chapterTitle: z.string().min(1).nullable(),
  chapterId: z.string().nullable(),
  originalText: z.null(),
  translation: z.object({
    language: z.literal("en"),
    type: z.literal("TRANSLATION"),
    translator: z.null(),
    text: z.string().min(1),
    rawText: z.string().min(1),
    containsArabicScript: z.boolean(),
  }),
  attributionText: z.string().nullable(),
  grading: z.null(),
  source: rawSourceSchema,
  qualityFlags: z.array(z.string()),
});

const rawCollectionSchema = z.object({
  id: z.string().min(1),
  slug: z.string().min(1),
  title: z.string().min(1),
  unitLabel: z.string().min(1),
  pdfCount: z.number().int().positive(),
  bookNumbers: z.array(z.number().int().positive()),
  recordCount: z.number().int().nonnegative(),
  sourceDefects: z.array(
    z.object({
      pdf: z.string().min(1),
      sha256: z.string().length(64),
      reason: z.enum(["INVALID_PDF_HEADER", "EXTRACTION_FAILED"]),
      error: z.string().nullable(),
    }),
  ),
  publicationStatus: z.literal("STAGED"),
  approvalStatus: z.literal("NOT_APPROVED"),
});

const rawBookSchema = z.object({
  id: z.string().min(1),
  collectionSlug: z.string().min(1),
  number: z.number().int().positive(),
  title: z.string().min(1),
  chapterTitles: z.array(z.string().min(1)),
  hadithCount: z.number().int().nonnegative(),
  availabilityStatus: z.enum(["AVAILABLE", "UNAVAILABLE_SOURCE_DEFECT"]),
  publicationStatus: z.enum(["STAGED", "UNAVAILABLE"]),
});

const rawChapterSchema = z.object({
  id: z.string().min(1),
  collectionSlug: z.string().min(1),
  bookNumber: z.number().int().positive().nullable(),
  title: z.string().min(1),
  hadithCount: z.number().int().positive(),
});

const rawEditionSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  language: z.literal("en"),
  translator: z.null(),
  publisher: z.null(),
  editionStatement: z.null(),
  publicationDate: z.null(),
  sourceWebsite: z.string().min(1),
  license: z.null(),
  rightsStatus: z.string().min(1),
  approvalStatus: z.string().min(1),
  publicationStatus: z.string().min(1),
  note: z.string().min(1),
});

const rawDatasetSchema = z.object({
  schemaVersion: z.literal(1),
  editionId: z.string().min(1),
  edition: rawEditionSchema,
  collections: z.array(rawCollectionSchema).min(1),
  books: z.array(rawBookSchema),
  chapters: z.array(rawChapterSchema),
  hadiths: z.array(rawHadithSchema).min(1),
  publicationStatus: z.literal("STAGED"),
  approvalStatus: z.literal("NOT_APPROVED"),
});

const rawValidationSchema = z.object({
  status: z.string().min(1),
  publicationStatus: z.string().min(1),
  approvalStatus: z.string().min(1),
  counts: z.object({
    pdfs: z.number().int().nonnegative(),
    records: z.number().int().nonnegative(),
  }),
  pdfIntegrity: z.object({
    sourceDefects: z.array(z.object({ pdf: z.string().min(1) })),
  }),
  records: z.object({
    duplicateNumbersByUnit: z.record(z.string(), z.array(z.number().int().positive())),
    duplicateBodyGroups: z.record(z.string(), z.array(z.string())),
  }),
  checks: z.object({
    extractionCompleteness: z.boolean(),
  }),
});

const rawUrduEditionSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  language: z.literal("ur"),
  textDirection: z.literal("rtl"),
  translator: z.null(),
  publisher: z.null(),
  editionStatement: z.null(),
  publicationDate: z.null(),
  sourceWebsite: z.string().min(1),
  license: z.null(),
  rightsStatus: z.string().min(1),
  approvalStatus: z.string().min(1),
  publicationStatus: z.string().min(1),
  note: z.string().min(1),
  pdfCount: z.number().int().nonnegative(),
  pageCount: z.number().int().nonnegative(),
});

const rawUrduCollectionSchema = z.object({
  id: z.string().min(1),
  slug: z.string().min(1),
  title: z.string().min(1),
  unitLabel: z.string().min(1),
  pdfCount: z.number().int().positive(),
  bookNumbers: z.array(z.number().int().positive()),
  recordCount: z.number().int().nonnegative(),
  sourceDefects: z.array(z.object({ pdf: z.string().min(1) })),
  availabilityStatus: z.literal("OCR_REQUIRED"),
  publicationStatus: z.literal("STAGED"),
  approvalStatus: z.literal("NOT_APPROVED"),
});

const rawUrduBookSchema = z.object({
  id: z.string().min(1),
  collectionSlug: z.string().min(1),
  number: z.number().int().positive(),
  title: z.string().min(1),
  chapterTitles: z.array(z.string().min(1)),
  hadithCount: z.number().int().nonnegative(),
  availabilityStatus: z.literal("OCR_REQUIRED"),
  publicationStatus: z.literal("UNAVAILABLE"),
});

const rawUrduDatasetSchema = z.object({
  schemaVersion: z.literal(1),
  language: z.literal("ur"),
  textDirection: z.literal("rtl"),
  availabilityStatus: z.literal("OCR_REQUIRED"),
  editionId: z.string().min(1),
  edition: rawUrduEditionSchema,
  collections: z.array(rawUrduCollectionSchema),
  books: z.array(rawUrduBookSchema),
  chapters: z.array(z.object({ id: z.string().min(1) })),
  hadiths: z.array(z.object({ id: z.string().min(1) })),
  publicationStatus: z.literal("STAGED"),
  approvalStatus: z.literal("NOT_APPROVED"),
});

const rawUrduValidationSchema = z.object({
  status: z.string().min(1),
  publicationStatus: z.string().min(1),
  approvalStatus: z.string().min(1),
  counts: z.object({
    pdfs: z.number().int().nonnegative(),
    records: z.number().int().nonnegative(),
  }),
});

type RawDataset = z.infer<typeof rawDatasetSchema>;
type RawHadith = z.infer<typeof rawHadithSchema>;
type RawUrduDataset = z.infer<typeof rawUrduDatasetSchema>;

interface HadithIndexes {
  collections: readonly HadithCollectionSummaryReadModel[];
  books: readonly HadithBookSummaryReadModel[];
  chapters: readonly HadithChapterSummaryReadModel[];
  items: readonly HadithListItemReadModel[];
  itemsById: ReadonlyMap<string, HadithListItemReadModel>;
  hadithsById: ReadonlyMap<string, RawHadith>;
  searchTextById: ReadonlyMap<string, string>;
}

const datasetPath = resolve(process.cwd(), "data/hadith/collections/hadith-en-staged-v1.json");
const urduDatasetPath = resolve(process.cwd(), "data/hadith/collections/hadith-ur-staged-v1.json");
const validationPath = resolve(process.cwd(), "data/hadith/validation/validation-report.json");
const urduValidationPath = resolve(process.cwd(), "data/hadith/validation/urdu-validation-report.json");
let cachedDataset: RawDataset | undefined;
let cachedIndexes: HadithIndexes | undefined;
let cachedUrduDataset: RawUrduDataset | undefined;

function readRawDataset(): HadithResult<RawDataset> {
  try {
    cachedDataset ??= rawDatasetSchema.parse(JSON.parse(readFileSync(datasetPath, "utf8")));
    return hadithSuccess(cachedDataset);
  } catch {
    return hadithFailure("CONTENT_UNAVAILABLE", "The staged Hadith dataset could not be loaded.");
  }
}

function readUrduDataset(): HadithResult<RawUrduDataset> {
  try {
    cachedUrduDataset ??= rawUrduDatasetSchema.parse(JSON.parse(readFileSync(urduDatasetPath, "utf8")));
    return hadithSuccess(cachedUrduDataset);
  } catch {
    return hadithFailure("CONTENT_UNAVAILABLE", "The staged Urdu Hadith dataset could not be loaded.");
  }
}

function parseLanguage(value: unknown): HadithResult<HadithContentLanguage> {
  if (value === undefined || value === null || value === "") {
    return hadithSuccess("en");
  }
  const raw = Array.isArray(value) ? value[0] : value;
  const result = hadithContentLanguageSchema.safeParse(raw);
  if (!result.success) {
    return hadithFailure("INVALID_ROUTE_INPUT", "That Hadith language is not supported.");
  }
  return hadithSuccess(result.data);
}

function languageContext(language: HadithContentLanguage): z.infer<typeof hadithLanguageContextSchema> {
  const availabilityStatus = language === "en" ? "AVAILABLE" : "OCR_REQUIRED";
  const note =
    language === "en"
      ? "English Hadith text is staged and unreviewed. Arabic originals and grading are not asserted."
      : "Urdu PDFs are inventoried only; OCR and review are required before records are available. English and Urdu records are not assumed equivalent.";
  return hadithLanguageContextSchema.parse({
    code: language,
    textDirection: textDirectionForLanguage(language),
    availabilityStatus,
    correspondenceStatus: "UNRESOLVED",
    note,
  });
}

function preview(text: string): string {
  const normalized = text.replace(/\s+/g, " ").trim();
  return normalized.length > 180 ? `${normalized.slice(0, 177)}…` : normalized;
}

function textDirectionForLanguage(language: string): "ltr" | "rtl" {
  return language === "ur" || language === "ar" ? "rtl" : "ltr";
}

function buildIndexes(dataset: RawDataset): HadithIndexes {
  const collections = dataset.collections.map((collection) =>
    hadithCollectionSummaryReadModelSchema.parse({
      id: collection.id,
      slug: collection.slug,
      title: collection.title,
      unitLabel: collection.unitLabel,
      recordCount: collection.recordCount,
      pdfCount: collection.pdfCount,
      bookCount: collection.bookNumbers.length,
      sourceDefects: collection.sourceDefects.map((defect) => ({
        pdf: defect.pdf,
        reason: defect.reason,
        error: defect.error,
      })),
      availabilityStatus: "AVAILABLE",
      publicationStatus: collection.publicationStatus,
      approvalStatus: collection.approvalStatus,
    }),
  );
  const books = dataset.books.map((book) =>
    hadithBookSummaryReadModelSchema.parse({
      id: book.id,
      collectionSlug: book.collectionSlug,
      number: book.number,
      title: book.title,
      chapterCount: book.chapterTitles.length,
      hadithCount: book.hadithCount,
      availabilityStatus: book.availabilityStatus,
      publicationStatus: book.publicationStatus,
    }),
  );
  const chapters = dataset.chapters.map((chapter) =>
    hadithChapterSummaryReadModelSchema.parse({
      id: chapter.id,
      collectionSlug: chapter.collectionSlug,
      title: chapter.title,
      bookNumber: chapter.bookNumber,
      hadithCount: chapter.hadithCount,
    }),
  );
  const items = dataset.hadiths.map((hadith) =>
    hadithListItemReadModelSchema.parse({
      id: hadith.id,
      collectionSlug: hadith.collectionSlug,
      collectionTitle: hadith.collectionTitle,
      sourceNumber: hadith.numbering.sourceNumber,
      sourceReference: hadith.numbering.sourceReference,
      bookNumber: hadith.numbering.bookNumber,
      chapterTitle: hadith.chapterTitle,
      preview: preview(hadith.translation.text),
      hasQualityFlags: hadith.qualityFlags.length > 0,
    }),
  );
  return {
    collections,
    books,
    chapters,
    items,
    itemsById: new Map(items.map((item) => [item.id, item])),
    hadithsById: new Map(dataset.hadiths.map((hadith) => [hadith.id, hadith])),
    searchTextById: new Map(
      dataset.hadiths.map((hadith) => [
        hadith.id,
        `${hadith.collectionTitle} ${hadith.numbering.sourceReference} ${hadith.chapterTitle ?? ""} ${hadith.translation.text}`.toLowerCase(),
      ]),
    ),
  };
}

function readIndexes(): HadithResult<HadithIndexes> {
  const datasetResult = readRawDataset();
  if (!datasetResult.ok) {
    return datasetResult;
  }
  try {
    cachedIndexes ??= buildIndexes(datasetResult.data);
    return hadithSuccess(cachedIndexes);
  } catch {
    return hadithFailure("CONTENT_UNAVAILABLE", "The staged Hadith dataset could not be indexed.");
  }
}

function readValidationSummary(): HadithResult<z.infer<typeof hadithValidationSummaryReadModelSchema>> {
  try {
    const report = rawValidationSchema.parse(JSON.parse(readFileSync(validationPath, "utf8")));
    return hadithSuccess(
      hadithValidationSummaryReadModelSchema.parse({
        status: report.status,
        publicationStatus: report.publicationStatus,
        approvalStatus: report.approvalStatus,
        pdfCount: report.counts.pdfs,
        recordCount: report.counts.records,
        sourceDefectCount: report.pdfIntegrity.sourceDefects.length,
        duplicateNumberUnitCount: Object.keys(report.records.duplicateNumbersByUnit).length,
        duplicateBodyGroupCount: Object.keys(report.records.duplicateBodyGroups).length,
        extractionComplete: report.checks.extractionCompleteness,
      }),
    );
  } catch {
    return hadithFailure("CONTENT_UNAVAILABLE", "The Hadith validation report could not be loaded.");
  }
}

function readUrduValidationSummary(): HadithResult<z.infer<typeof hadithValidationSummaryReadModelSchema>> {
  try {
    const report = rawUrduValidationSchema.parse(JSON.parse(readFileSync(urduValidationPath, "utf8")));
    return hadithSuccess(
      hadithValidationSummaryReadModelSchema.parse({
        status: report.status,
        publicationStatus: report.publicationStatus,
        approvalStatus: report.approvalStatus,
        pdfCount: report.counts.pdfs,
        recordCount: report.counts.records,
        sourceDefectCount: 0,
        duplicateNumberUnitCount: 0,
        duplicateBodyGroupCount: 0,
        extractionComplete: false,
      }),
    );
  } catch {
    return hadithFailure("CONTENT_UNAVAILABLE", "The Urdu Hadith validation report could not be loaded.");
  }
}

export function getHadithOverview(languageInput?: unknown): HadithResult<z.infer<typeof hadithOverviewReadModelSchema>> {
  const languageResult = parseLanguage(languageInput);
  if (!languageResult.ok) {
    return languageResult;
  }
  const language = languageResult.data;
  if (language === "ur") {
    const datasetResult = readUrduDataset();
    const validationResult = readUrduValidationSummary();
    if (!datasetResult.ok) {
      return datasetResult;
    }
    if (!validationResult.ok) {
      return validationResult;
    }
    try {
      const collections = datasetResult.data.collections.map((collection) =>
        hadithCollectionSummaryReadModelSchema.parse({
          id: collection.id,
          slug: collection.slug,
          title: collection.title,
          unitLabel: collection.unitLabel,
          recordCount: collection.recordCount,
          pdfCount: collection.pdfCount,
          bookCount: collection.bookNumbers.length,
          sourceDefects: [],
          availabilityStatus: "OCR_REQUIRED",
          publicationStatus: collection.publicationStatus,
          approvalStatus: collection.approvalStatus,
        }),
      );
      return hadithSuccess(
        hadithOverviewReadModelSchema.parse({
          edition: hadithEditionReadModelSchema.parse(datasetResult.data.edition),
          collections,
          validation: validationResult.data,
          language: languageContext(language),
          totalHadiths: datasetResult.data.hadiths.length,
          totalPdfCount: datasetResult.data.edition.pdfCount,
        }),
      );
    } catch {
      return hadithFailure("CONTENT_UNAVAILABLE", "The Urdu Hadith overview could not be built.");
    }
  }
  const datasetResult = readRawDataset();
  const indexesResult = readIndexes();
  const validationResult = readValidationSummary();
  if (!datasetResult.ok) {
    return datasetResult;
  }
  if (!indexesResult.ok) {
    return indexesResult;
  }
  if (!validationResult.ok) {
    return validationResult;
  }
  try {
    return hadithSuccess(
      hadithOverviewReadModelSchema.parse({
        edition: hadithEditionReadModelSchema.parse(datasetResult.data.edition),
        collections: indexesResult.data.collections,
        validation: validationResult.data,
        language: languageContext(language),
        totalHadiths: datasetResult.data.hadiths.length,
        totalPdfCount: validationResult.data.pdfCount,
      }),
    );
  } catch {
    return hadithFailure("CONTENT_UNAVAILABLE", "The Hadith overview could not be built.");
  }
}

export function getHadithCollection(
  slugInput: string,
  languageInput?: unknown,
): HadithResult<z.infer<typeof hadithCollectionReadModelSchema>> {
  const slugResult = hadithCollectionSlugSchema.safeParse(slugInput);
  if (!slugResult.success) {
    return hadithFailure("INVALID_IDENTIFIER", "That collection identifier is not valid.");
  }
  const languageResult = parseLanguage(languageInput);
  if (!languageResult.ok) {
    return languageResult;
  }
  if (languageResult.data === "ur") {
    const datasetResult = readUrduDataset();
    if (!datasetResult.ok) {
      return datasetResult;
    }
    const rawCollection = datasetResult.data.collections.find((item) => item.slug === slugResult.data);
    if (!rawCollection) {
      return hadithFailure("CONTENT_UNAVAILABLE", "That Urdu Hadith collection is not available.");
    }
    try {
      return hadithSuccess(
        hadithCollectionReadModelSchema.parse({
          collection: hadithCollectionSummaryReadModelSchema.parse({
            id: rawCollection.id,
            slug: rawCollection.slug,
            title: rawCollection.title,
            unitLabel: rawCollection.unitLabel,
            recordCount: rawCollection.recordCount,
            pdfCount: rawCollection.pdfCount,
            bookCount: rawCollection.bookNumbers.length,
            sourceDefects: [],
            availabilityStatus: "OCR_REQUIRED",
            publicationStatus: rawCollection.publicationStatus,
            approvalStatus: rawCollection.approvalStatus,
          }),
          books: datasetResult.data.books
            .filter((book) => book.collectionSlug === rawCollection.slug)
            .map((book) =>
              hadithBookSummaryReadModelSchema.parse({
                id: book.id,
                collectionSlug: book.collectionSlug,
                number: book.number,
                title: book.title,
                chapterCount: 0,
                hadithCount: 0,
                availabilityStatus: "OCR_REQUIRED",
                publicationStatus: "UNAVAILABLE",
              }),
            ),
          chapters: [],
          recentHadiths: [],
          language: languageContext("ur"),
        }),
      );
    } catch {
      return hadithFailure("CONTENT_UNAVAILABLE", "The Urdu Hadith collection could not be built.");
    }
  }
  const indexesResult = readIndexes();
  if (!indexesResult.ok) {
    return indexesResult;
  }
  const collection = indexesResult.data.collections.find((item) => item.slug === slugResult.data);
  if (!collection) {
    return hadithFailure("CONTENT_UNAVAILABLE", "That Hadith collection is not available.");
  }
  const books = indexesResult.data.books.filter((book) => book.collectionSlug === collection.slug);
  const chapters = indexesResult.data.chapters.filter(
    (chapter) =>
      chapter.collectionSlug === collection.slug &&
      books.some((book) => book.number === chapter.bookNumber),
  );
  const collectionSlugs = new Set(books.map((book) => book.number));
  const recentHadiths = indexesResult.data.items
    .filter((item) => item.collectionSlug === collection.slug && (item.bookNumber === null || collectionSlugs.has(item.bookNumber)))
    .slice(0, 8);
  return hadithSuccess(
    hadithCollectionReadModelSchema.parse({
      collection,
      books,
      chapters,
      recentHadiths,
      language: languageContext(languageResult.data),
    }),
  );
}

export function getHadithBook(
  slugInput: string,
  bookNumberInput: number,
  languageInput?: unknown,
): HadithResult<z.infer<typeof hadithBookReadModelSchema>> {
  const slugResult = hadithCollectionSlugSchema.safeParse(slugInput);
  const numberResult = hadithBookNumberSchema.safeParse(bookNumberInput);
  const languageResult = parseLanguage(languageInput);
  if (!slugResult.success || !numberResult.success) {
    return hadithFailure("INVALID_ROUTE_INPUT", "That book reference is not valid.");
  }
  if (!languageResult.ok) {
    return languageResult;
  }
  if (languageResult.data === "ur") {
    const collectionResult = getHadithCollection(slugResult.data, "ur");
    if (!collectionResult.ok) {
      return collectionResult;
    }
    const datasetResult = readUrduDataset();
    if (!datasetResult.ok) {
      return datasetResult;
    }
    const book = datasetResult.data.books.find(
      (item) => item.collectionSlug === slugResult.data && item.number === numberResult.data,
    );
    if (!book) {
      return hadithFailure("CONTENT_UNAVAILABLE", "That Urdu Hadith volume is not available.");
    }
    try {
      return hadithSuccess(
        hadithBookReadModelSchema.parse({
          collection: collectionResult.data.collection,
          book: hadithBookSummaryReadModelSchema.parse({
            id: book.id,
            collectionSlug: book.collectionSlug,
            number: book.number,
            title: book.title,
            chapterCount: 0,
            hadithCount: 0,
            availabilityStatus: "OCR_REQUIRED",
            publicationStatus: "UNAVAILABLE",
          }),
          chapters: [],
          hadiths: [],
          unavailableReason: "Urdu source text requires OCR and review before records can be displayed.",
          language: languageContext("ur"),
        }),
      );
    } catch {
      return hadithFailure("CONTENT_UNAVAILABLE", "The Urdu Hadith volume could not be built.");
    }
  }
  const collectionResult = getHadithCollection(slugResult.data, "en");
  if (!collectionResult.ok) {
    return collectionResult;
  }
  const indexesResult = readIndexes();
  if (!indexesResult.ok) {
    return indexesResult;
  }
  const book = indexesResult.data.books.find(
    (item) => item.collectionSlug === slugResult.data && item.number === numberResult.data,
  );
  if (!book) {
    return hadithFailure("CONTENT_UNAVAILABLE", "That book is not available.");
  }
  const chapters = indexesResult.data.chapters.filter(
    (chapter) => chapter.collectionSlug === book.collectionSlug && chapter.bookNumber === book.number,
  );
  const hadiths = indexesResult.data.items.filter(
    (item) => item.collectionSlug === slugResult.data && item.bookNumber === book.number,
  );
  const defect = collectionResult.data.collection.sourceDefects.find((item) =>
    item.pdf.toLowerCase().includes(`chapter ${book.number} `),
  );
  return hadithSuccess(
    hadithBookReadModelSchema.parse({
      collection: collectionResult.data.collection,
      book,
      chapters,
      hadiths,
      unavailableReason:
        book.availabilityStatus === "AVAILABLE"
          ? null
          : (defect?.pdf ?? "The source file for this unit could not be extracted."),
      language: languageContext("en"),
    }),
  );
}

export function getHadithReader(hadithIdInput: string, languageInput?: unknown): HadithResult<HadithReaderReadModel> {
  const idResult = hadithIdSchema.safeParse(hadithIdInput);
  if (!idResult.success) {
    return hadithFailure("INVALID_IDENTIFIER", "That Hadith identifier is not valid.");
  }
  const languageResult = parseLanguage(languageInput);
  if (!languageResult.ok) {
    return languageResult;
  }
  if (languageResult.data === "ur") {
    return hadithFailure(
      "CONTENT_UNAVAILABLE",
      "Urdu Hadith records are unavailable because the source PDFs require OCR and review.",
    );
  }
  const datasetResult = readRawDataset();
  const indexesResult = readIndexes();
  if (!datasetResult.ok) {
    return datasetResult;
  }
  if (!indexesResult.ok) {
    return indexesResult;
  }
  const hadith = indexesResult.data.hadithsById.get(idResult.data);
  if (!hadith) {
    return hadithFailure("CONTENT_UNAVAILABLE", "That Hadith is not available.");
  }
  const collection = indexesResult.data.collections.find((item) => item.slug === hadith.collectionSlug);
  const book = hadith.numbering.bookNumber
    ? indexesResult.data.books.find(
        (item) => item.collectionSlug === hadith.collectionSlug && item.number === hadith.numbering.bookNumber,
      ) ?? null
    : null;
  if (!collection) {
    return hadithFailure("CONTENT_UNAVAILABLE", "The collection for that Hadith is not available.");
  }
  const index = indexesResult.data.items.findIndex((item) => item.id === hadith.id);
  const previous = findSibling(indexesResult.data.items, index, -1, hadith.collectionSlug, hadith.numbering.bookNumber);
  const next = findSibling(indexesResult.data.items, index, 1, hadith.collectionSlug, hadith.numbering.bookNumber);
  try {
    return hadithSuccess(
      hadithReaderReadModelSchema.parse({
        hadith: {
          id: hadith.id,
          collectionSlug: hadith.collectionSlug,
          collectionTitle: hadith.collectionTitle,
          sourceNumber: hadith.numbering.sourceNumber,
          sourceReference: hadith.numbering.sourceReference,
          bookNumber: hadith.numbering.bookNumber,
          bookTitle: book?.title ?? hadith.unitTitle,
          chapterTitle: hadith.chapterTitle,
          language: hadith.translation.language,
          languageRole: "TRANSLATION",
          textDirection: textDirectionForLanguage(hadith.translation.language),
          originalText: hadith.originalText,
          translationText: hadith.translation.text,
          translator: hadith.translation.translator,
          attributionText: hadith.attributionText,
          grading: hadith.grading,
          qualityFlags: hadith.qualityFlags,
          source: {
            pdf: hadith.source.pdf,
            pageRange:
              hadith.source.startPage === hadith.source.endPage
                ? `Page ${hadith.source.startPage}`
                : `Pages ${hadith.source.startPage}–${hadith.source.endPage}`,
            reference: hadith.source.reference,
          },
          publicationStatus: "STAGED",
          approvalStatus: "NOT_APPROVED",
        },
        collection,
        book,
        previousHadith: previous,
        nextHadith: next,
      }),
    );
  } catch {
    return hadithFailure("CONTENT_UNAVAILABLE", "That Hadith reader view could not be built.");
  }
}

function findSibling(
  items: readonly HadithListItemReadModel[],
  index: number,
  direction: -1 | 1,
  collectionSlug: string,
  bookNumber: number | null,
): HadithListItemReadModel | null {
  if (index < 0) {
    return null;
  }
  for (let cursor = index + direction; cursor >= 0 && cursor < items.length; cursor += direction) {
    const item = items[cursor];
    if (item.collectionSlug === collectionSlug && item.bookNumber === bookNumber) {
      return item;
    }
  }
  return null;
}

type SearchParams = Record<string, string | string[] | undefined>;

function firstParam(value: string | string[] | undefined): string | undefined {
  if (Array.isArray(value)) {
    return value[0];
  }
  return value;
}

export function getHadithSearch(params: SearchParams): HadithResult<HadithSearchReadModel> {
  const languageResult = parseLanguage(firstParam(params.lang));
  if (!languageResult.ok) {
    return languageResult;
  }
  const language = languageResult.data;
  const queryParam = firstParam(params.q)?.trim() ?? "";
  const collectionParam = firstParam(params.collection)?.trim() ?? "";
  const bookParam = firstParam(params.book)?.trim() ?? "";
  const numberParam = firstParam(params.number)?.trim() ?? "";
  if (queryParam.length > 160) {
    return hadithFailure("INVALID_ROUTE_INPUT", "Search queries must be 160 characters or fewer.");
  }
  const collectionResult = collectionParam ? hadithCollectionSlugSchema.safeParse(collectionParam) : null;
  if (collectionResult && !collectionResult.success) {
    return hadithFailure("INVALID_ROUTE_INPUT", "That collection filter is not valid.");
  }
  const collectionSlug = collectionResult?.success ? collectionResult.data : null;
  const bookResult = bookParam ? hadithBookNumberSchema.safeParse(Number(bookParam)) : null;
  if (bookResult && !bookResult.success) {
    return hadithFailure("INVALID_ROUTE_INPUT", "That book filter is not valid.");
  }
  const bookNumber = bookResult?.success ? bookResult.data : null;
  const numberResult = numberParam ? hadithSourceNumberSchema.safeParse(Number(numberParam)) : null;
  if (numberResult && !numberResult.success) {
    return hadithFailure("INVALID_ROUTE_INPUT", "That Hadith number filter is not valid.");
  }
  const sourceNumber = numberResult?.success ? numberResult.data : null;
  if (language === "ur") {
    return hadithSuccess(
      hadithSearchReadModelSchema.parse({
        query: queryParam,
        language: languageContext("ur"),
        collectionSlug,
        bookNumber,
        sourceNumber,
        results: [],
        total: 0,
        truncated: false,
      }),
    );
  }
  const indexesResult = readIndexes();
  if (!indexesResult.ok) {
    return indexesResult;
  }
  const tokens = queryParam.toLowerCase().split(/\s+/).filter(Boolean);
  const matches = indexesResult.data.items.filter((item) => {
    if (collectionSlug && item.collectionSlug !== collectionSlug) {
      return false;
    }
    if (bookNumber !== null && item.bookNumber !== bookNumber) {
      return false;
    }
    if (sourceNumber !== null && item.sourceNumber !== sourceNumber) {
      return false;
    }
    if (tokens.length === 0) {
      return true;
    }
    const haystack = indexesResult.data.searchTextById.get(item.id) ?? "";
    return tokens.every((token) => haystack.includes(token));
  });
  return hadithSuccess(
    hadithSearchReadModelSchema.parse({
      query: queryParam,
      language: languageContext("en"),
      collectionSlug,
      bookNumber,
      sourceNumber,
      results: matches.slice(0, 100),
      total: matches.length,
      truncated: matches.length > 100,
    }),
  );
}
