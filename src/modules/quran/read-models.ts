import { z } from "zod";
import {
  ayahNumberSchema,
  ayahReferenceSchema,
  surahNumberSchema,
  surahSlugSchema,
} from "./validators";

export const quranSourceDescriptorReadModelSchema = z.strictObject({
  file: z.string().min(1),
  sha256: z.string().length(64),
  bytes: z.number().int().positive(),
  format: z.string().min(1),
  role: z.enum(["primary", "cross-check"]),
});
export type QuranSourceDescriptorReadModel = z.infer<typeof quranSourceDescriptorReadModelSchema>;

export const quranProvenanceReadModelSchema = z.strictObject({
  title: z.string().min(1),
  provider: z.string().min(1),
  license: z.string().min(1),
  sourceUrl: z.string().url(),
  numberingConvention: z.string().min(1),
  bismillahConvention: z.string().min(1),
  sources: z.array(quranSourceDescriptorReadModelSchema).min(1),
});
export type QuranProvenanceReadModel = z.infer<typeof quranProvenanceReadModelSchema>;

export const quranSurahSummaryReadModelSchema = z.strictObject({
  number: surahNumberSchema,
  slug: surahSlugSchema,
  name: z.string().min(1).max(160),
  nameArabic: z.string().min(1).max(160),
  englishName: z.string().min(1).max(160).nullable(),
  ayahCount: ayahNumberSchema,
  globalStart: z.number().int().positive(),
  globalEnd: z.number().int().positive(),
});
export type QuranSurahSummaryReadModel = z.infer<typeof quranSurahSummaryReadModelSchema>;

export const quranAyahReadModelSchema = z.strictObject({
  reference: ayahReferenceSchema,
  globalAyahNumber: z.number().int().positive(),
  arabicText: z.string().min(1),
  bismillahText: z.string().min(1).nullable(),
  sourceReference: z.strictObject({
    xml: z.string().min(1),
    txt: z.string().min(1),
  }),
});
export type QuranAyahReadModel = z.infer<typeof quranAyahReadModelSchema>;

export const quranOverviewReadModelSchema = z.strictObject({
  surahs: z.array(quranSurahSummaryReadModelSchema).length(114),
  provenance: quranProvenanceReadModelSchema,
});
export type QuranOverviewReadModel = z.infer<typeof quranOverviewReadModelSchema>;

export const quranSurahReaderReadModelSchema = z.strictObject({
  surah: quranSurahSummaryReadModelSchema,
  surahs: z.array(quranSurahSummaryReadModelSchema).length(114),
  ayahs: z.array(quranAyahReadModelSchema).min(1),
  provenance: quranProvenanceReadModelSchema,
});
export type QuranSurahReaderReadModel = z.infer<typeof quranSurahReaderReadModelSchema>;

export const quranAyahReaderReadModelSchema = z.strictObject({
  surah: quranSurahSummaryReadModelSchema,
  surahs: z.array(quranSurahSummaryReadModelSchema).length(114),
  ayah: quranAyahReadModelSchema,
  previousAyahNumber: ayahNumberSchema.nullable(),
  nextAyahNumber: ayahNumberSchema.nullable(),
  provenance: quranProvenanceReadModelSchema,
});
export type QuranAyahReaderReadModel = z.infer<typeof quranAyahReaderReadModelSchema>;
