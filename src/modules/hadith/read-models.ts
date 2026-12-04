import { z } from "zod";
import {
  hadithBookNumberSchema,
  hadithCollectionSlugSchema,
  hadithContentLanguageSchema,
  hadithIdSchema,
  hadithLanguageCodeSchema,
  hadithSourceNumberSchema,
  hadithTextDirectionSchema,
} from "./validators";

export const hadithSourceDefectReadModelSchema = z.strictObject({
  pdf: z.string().min(1),
  reason: z.enum(["INVALID_PDF_HEADER", "EXTRACTION_FAILED"]),
  error: z.string().nullable(),
});
export type HadithSourceDefectReadModel = z.infer<typeof hadithSourceDefectReadModelSchema>;

export const hadithLanguageContextSchema = z.strictObject({
  code: hadithContentLanguageSchema,
  textDirection: hadithTextDirectionSchema,
  availabilityStatus: z.enum(["AVAILABLE", "OCR_REQUIRED"]),
  correspondenceStatus: z.enum(["UNRESOLVED", "VERIFIED"]),
  note: z.string().min(1),
});
export type HadithLanguageContext = z.infer<typeof hadithLanguageContextSchema>;

export const hadithEditionReadModelSchema = z.strictObject({
  id: z.string().min(1),
  title: z.string().min(1),
  language: hadithContentLanguageSchema,
  textDirection: hadithTextDirectionSchema.optional(),
  translator: z.string().nullable(),
  publisher: z.string().nullable(),
  editionStatement: z.string().nullable(),
  publicationDate: z.string().nullable(),
  sourceWebsite: z.string().min(1),
  license: z.string().nullable(),
  rightsStatus: z.string().min(1),
  approvalStatus: z.string().min(1),
  publicationStatus: z.string().min(1),
  pdfCount: z.number().int().nonnegative().optional(),
  pageCount: z.number().int().nonnegative().optional(),
  note: z.string().min(1),
});
export type HadithEditionReadModel = z.infer<typeof hadithEditionReadModelSchema>;

export const hadithCollectionSummaryReadModelSchema = z.strictObject({
  id: z.string().min(1),
  slug: hadithCollectionSlugSchema,
  title: z.string().min(1),
  unitLabel: z.string().min(1),
  recordCount: z.number().int().nonnegative(),
  pdfCount: z.number().int().positive(),
  bookCount: z.number().int().nonnegative(),
  sourceDefects: z.array(hadithSourceDefectReadModelSchema),
  availabilityStatus: z.enum(["AVAILABLE", "OCR_REQUIRED"]),
  publicationStatus: z.literal("STAGED"),
  approvalStatus: z.literal("NOT_APPROVED"),
});
export type HadithCollectionSummaryReadModel = z.infer<typeof hadithCollectionSummaryReadModelSchema>;

export const hadithBookSummaryReadModelSchema = z.strictObject({
  id: z.string().min(1),
  collectionSlug: hadithCollectionSlugSchema,
  number: hadithBookNumberSchema,
  title: z.string().min(1),
  chapterCount: z.number().int().nonnegative(),
  hadithCount: z.number().int().nonnegative(),
  availabilityStatus: z.enum(["AVAILABLE", "UNAVAILABLE_SOURCE_DEFECT", "OCR_REQUIRED"]),
  publicationStatus: z.enum(["STAGED", "UNAVAILABLE"]),
});
export type HadithBookSummaryReadModel = z.infer<typeof hadithBookSummaryReadModelSchema>;

export const hadithChapterSummaryReadModelSchema = z.strictObject({
  id: z.string().min(1),
  collectionSlug: hadithCollectionSlugSchema,
  title: z.string().min(1),
  bookNumber: hadithBookNumberSchema.nullable(),
  hadithCount: z.number().int().positive(),
});
export type HadithChapterSummaryReadModel = z.infer<typeof hadithChapterSummaryReadModelSchema>;

export const hadithListItemReadModelSchema = z.strictObject({
  id: hadithIdSchema,
  collectionSlug: hadithCollectionSlugSchema,
  collectionTitle: z.string().min(1),
  sourceNumber: hadithSourceNumberSchema,
  sourceReference: z.string().min(1),
  bookNumber: hadithBookNumberSchema.nullable(),
  chapterTitle: z.string().min(1).nullable(),
  preview: z.string().min(1),
  hasQualityFlags: z.boolean(),
});
export type HadithListItemReadModel = z.infer<typeof hadithListItemReadModelSchema>;

export const hadithValidationSummaryReadModelSchema = z.strictObject({
  status: z.string().min(1),
  publicationStatus: z.string().min(1),
  approvalStatus: z.string().min(1),
  pdfCount: z.number().int().nonnegative(),
  recordCount: z.number().int().nonnegative(),
  sourceDefectCount: z.number().int().nonnegative(),
  duplicateNumberUnitCount: z.number().int().nonnegative(),
  duplicateBodyGroupCount: z.number().int().nonnegative(),
  extractionComplete: z.boolean(),
});
export type HadithValidationSummaryReadModel = z.infer<typeof hadithValidationSummaryReadModelSchema>;

export const hadithOverviewReadModelSchema = z.strictObject({
  edition: hadithEditionReadModelSchema,
  collections: z.array(hadithCollectionSummaryReadModelSchema),
  validation: hadithValidationSummaryReadModelSchema,
  language: hadithLanguageContextSchema,
  totalHadiths: z.number().int().nonnegative(),
  totalPdfCount: z.number().int().positive(),
});
export type HadithOverviewReadModel = z.infer<typeof hadithOverviewReadModelSchema>;

export const hadithCollectionReadModelSchema = z.strictObject({
  collection: hadithCollectionSummaryReadModelSchema,
  books: z.array(hadithBookSummaryReadModelSchema),
  chapters: z.array(hadithChapterSummaryReadModelSchema),
  recentHadiths: z.array(hadithListItemReadModelSchema),
  language: hadithLanguageContextSchema,
});
export type HadithCollectionReadModel = z.infer<typeof hadithCollectionReadModelSchema>;

export const hadithBookReadModelSchema = z.strictObject({
  collection: hadithCollectionSummaryReadModelSchema,
  book: hadithBookSummaryReadModelSchema,
  chapters: z.array(hadithChapterSummaryReadModelSchema),
  hadiths: z.array(hadithListItemReadModelSchema),
  unavailableReason: z.string().nullable(),
  language: hadithLanguageContextSchema,
});
export type HadithBookReadModel = z.infer<typeof hadithBookReadModelSchema>;

export const hadithReaderReadModelSchema = z.strictObject({
  hadith: z.strictObject({
    id: hadithIdSchema,
    collectionSlug: hadithCollectionSlugSchema,
    collectionTitle: z.string().min(1),
    sourceNumber: hadithSourceNumberSchema,
    sourceReference: z.string().min(1),
    bookNumber: hadithBookNumberSchema.nullable(),
    bookTitle: z.string().min(1),
    chapterTitle: z.string().min(1).nullable(),
    language: hadithLanguageCodeSchema,
    languageRole: z.enum(["SOURCE", "TRANSLATION"]),
    textDirection: hadithTextDirectionSchema,
    originalText: z.string().nullable(),
    translationText: z.string().min(1),
    translator: z.string().nullable(),
    attributionText: z.string().nullable(),
    grading: z.string().nullable(),
    qualityFlags: z.array(z.string()),
    source: z.strictObject({
      pdf: z.string().min(1),
      pageRange: z.string().min(1),
      reference: z.string().min(1),
    }),
    publicationStatus: z.literal("STAGED"),
    approvalStatus: z.literal("NOT_APPROVED"),
  }),
  collection: hadithCollectionSummaryReadModelSchema,
  book: hadithBookSummaryReadModelSchema.nullable(),
  previousHadith: hadithListItemReadModelSchema.nullable(),
  nextHadith: hadithListItemReadModelSchema.nullable(),
});
export type HadithReaderReadModel = z.infer<typeof hadithReaderReadModelSchema>;

export const hadithSearchReadModelSchema = z.strictObject({
  query: z.string().max(160),
  language: hadithLanguageContextSchema,
  collectionSlug: hadithCollectionSlugSchema.nullable(),
  bookNumber: hadithBookNumberSchema.nullable(),
  sourceNumber: hadithSourceNumberSchema.nullable(),
  results: z.array(hadithListItemReadModelSchema),
  total: z.number().int().nonnegative(),
  truncated: z.boolean(),
});
export type HadithSearchReadModel = z.infer<typeof hadithSearchReadModelSchema>;
