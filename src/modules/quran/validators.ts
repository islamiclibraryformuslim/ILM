import { z } from "zod";
import {
  JUZ_NUMBER_MAX,
  JUZ_NUMBER_MIN,
  PAGE_NUMBER_MAX,
  PAGE_NUMBER_MIN,
  SURAH_NUMBER_MAX,
  SURAH_NUMBER_MIN,
  SURAH_SLUG_MAX_LENGTH,
} from "./types";

const surahSlugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const surahNumberSchema = z.number().int().min(SURAH_NUMBER_MIN).max(SURAH_NUMBER_MAX);
export type SurahNumber = z.infer<typeof surahNumberSchema>;

export const ayahNumberSchema = z
  .number()
  .int()
  .positive()
  .refine(Number.isSafeInteger, { message: "Ayah number must be a safe integer" });
export type AyahNumber = z.infer<typeof ayahNumberSchema>;

export const juzNumberSchema = z.number().int().min(JUZ_NUMBER_MIN).max(JUZ_NUMBER_MAX);
export type JuzNumber = z.infer<typeof juzNumberSchema>;

export const pageNumberSchema = z.number().int().min(PAGE_NUMBER_MIN).max(PAGE_NUMBER_MAX);
export type PageNumber = z.infer<typeof pageNumberSchema>;

export const surahSlugSchema = z.string().min(1).max(SURAH_SLUG_MAX_LENGTH).regex(surahSlugPattern);
export type SurahSlug = z.infer<typeof surahSlugSchema>;

export const quranEditionIdSchema = z.string().uuid();
export type QuranEditionId = z.infer<typeof quranEditionIdSchema>;

export const surahReferenceSchema = z.strictObject({
  number: surahNumberSchema,
  slug: surahSlugSchema,
});
export type SurahReference = z.infer<typeof surahReferenceSchema>;

export const ayahReferenceSchema = z.strictObject({
  surahNumber: surahNumberSchema,
  ayahNumber: ayahNumberSchema,
});
export type AyahReference = z.infer<typeof ayahReferenceSchema>;

const routeIntegerParamSchema = z
  .string()
  .regex(/^[1-9][0-9]*$/)
  .transform(Number)
  .refine(Number.isSafeInteger, { message: "Route number must be a safe integer" });

export const ayahNumberParamSchema = routeIntegerParamSchema;
export type AyahNumberParam = z.infer<typeof ayahNumberParamSchema>;

export const juzNumberParamSchema = routeIntegerParamSchema.refine((value) => value <= JUZ_NUMBER_MAX, {
  message: `Juz number must be between ${JUZ_NUMBER_MIN} and ${JUZ_NUMBER_MAX}`,
});
export type JuzNumberParam = z.infer<typeof juzNumberParamSchema>;

export const pageNumberParamSchema = routeIntegerParamSchema.refine((value) => value <= PAGE_NUMBER_MAX, {
  message: `Page number must be between ${PAGE_NUMBER_MIN} and ${PAGE_NUMBER_MAX}`,
});
export type PageNumberParam = z.infer<typeof pageNumberParamSchema>;

export const surahRouteParamsSchema = z.strictObject({
  slug: surahSlugSchema,
});
export type SurahRouteParams = z.infer<typeof surahRouteParamsSchema>;

export const ayahRouteParamsSchema = z.strictObject({
  slug: surahSlugSchema,
  ayahNumber: ayahNumberParamSchema,
});
export type AyahRouteParams = z.infer<typeof ayahRouteParamsSchema>;

export const juzRouteParamsSchema = z.strictObject({
  juzNumber: juzNumberParamSchema,
});
export type JuzRouteParams = z.infer<typeof juzRouteParamsSchema>;

export const pageRouteParamsSchema = z.strictObject({
  pageNumber: pageNumberParamSchema,
});
export type PageRouteParams = z.infer<typeof pageRouteParamsSchema>;

export const ayahRouteInputSchema = z.strictObject({
  surah: surahReferenceSchema,
  ayahNumber: ayahNumberSchema,
});
export type AyahRouteInput = z.infer<typeof ayahRouteInputSchema>;
