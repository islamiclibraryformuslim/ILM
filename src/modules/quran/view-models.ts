import { z } from "zod";
import {
  ayahNumberSchema,
  ayahReferenceSchema,
  juzNumberSchema,
  pageNumberSchema,
  quranEditionIdSchema,
  surahNumberSchema,
  surahReferenceSchema,
  surahSlugSchema,
} from "./validators";

export const quranTextEditionKindSchema = z.enum(["SOURCE", "TRANSLATION"]);
export type QuranTextEditionKind = z.infer<typeof quranTextEditionKindSchema>;

export const quranTextEditionMetadataSchema = z.strictObject({
  id: quranEditionIdSchema,
  kind: quranTextEditionKindSchema,
  label: z.string().min(1).max(160),
  language: z.string().min(1).max(35),
  versionLabel: z.string().min(1).max(80).optional(),
  attribution: z.string().min(1).max(1000).optional(),
});
export type QuranTextEditionMetadata = z.infer<typeof quranTextEditionMetadataSchema>;

export const quranSurahMetadataViewModelSchema = z.strictObject({
  number: surahNumberSchema,
  slug: surahSlugSchema,
  name: z.string().min(1).max(160),
  nameArabic: z.string().min(1).max(160).optional(),
  ayahCount: ayahNumberSchema.optional(),
  revelationOrder: surahNumberSchema.optional(),
});
export type QuranSurahMetadataViewModel = z.infer<typeof quranSurahMetadataViewModelSchema>;

export const quranReaderPositionSchema = z.discriminatedUnion("kind", [
  z.strictObject({ kind: z.literal("HUB") }),
  z.strictObject({ kind: z.literal("SURAH"), surah: surahReferenceSchema }),
  z.strictObject({ kind: z.literal("AYAH"), surah: surahReferenceSchema, ayahNumber: ayahNumberSchema }),
  z.strictObject({ kind: z.literal("JUZ"), juzNumber: juzNumberSchema }),
  z.strictObject({ kind: z.literal("PAGE"), pageNumber: pageNumberSchema }),
]);
export type QuranReaderPosition = z.infer<typeof quranReaderPositionSchema>;

export const quranAyahTextViewModelSchema = z.strictObject({
  reference: ayahReferenceSchema,
  arabicText: z.string().min(1).optional(),
  translationText: z.string().min(1).optional(),
});
export type QuranAyahTextViewModel = z.infer<typeof quranAyahTextViewModelSchema>;

export const quranReaderPayloadViewModelSchema = z.strictObject({
  position: quranReaderPositionSchema,
  surah: quranSurahMetadataViewModelSchema.optional(),
  ayahs: z.array(quranAyahTextViewModelSchema).optional(),
  arabicEdition: quranTextEditionMetadataSchema.optional(),
  translationEdition: quranTextEditionMetadataSchema.optional(),
});
export type QuranReaderPayloadViewModel = z.infer<typeof quranReaderPayloadViewModelSchema>;
