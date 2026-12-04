import { z } from "zod";

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const hadithIdPattern = /^hadith-[a-f0-9]{12}$/;
const routeIntegerPattern = /^[1-9][0-9]*$/;

export const hadithCollectionSlugSchema = z.string().min(1).max(64).regex(slugPattern);
export type HadithCollectionSlug = z.infer<typeof hadithCollectionSlugSchema>;

export const hadithIdSchema = z.string().regex(hadithIdPattern);
export type HadithId = z.infer<typeof hadithIdSchema>;

export const hadithBookNumberSchema = z.number().int().positive().refine(Number.isSafeInteger);
export type HadithBookNumber = z.infer<typeof hadithBookNumberSchema>;

export const hadithSourceNumberSchema = z.number().int().positive().refine(Number.isSafeInteger);
export type HadithSourceNumber = z.infer<typeof hadithSourceNumberSchema>;

const positiveRouteIntegerSchema = z
  .string()
  .regex(routeIntegerPattern)
  .transform(Number)
  .refine(Number.isSafeInteger);

export const hadithBookNumberParamSchema = positiveRouteIntegerSchema;
export type HadithBookNumberParam = z.infer<typeof hadithBookNumberParamSchema>;

export const hadithCollectionRouteParamsSchema = z.strictObject({
  slug: hadithCollectionSlugSchema,
});
export type HadithCollectionRouteParams = z.infer<typeof hadithCollectionRouteParamsSchema>;

export const hadithBookRouteParamsSchema = z.strictObject({
  slug: hadithCollectionSlugSchema,
  bookNumber: hadithBookNumberParamSchema,
});
export type HadithBookRouteParams = z.infer<typeof hadithBookRouteParamsSchema>;

export const hadithReaderRouteParamsSchema = z.strictObject({
  hadithId: hadithIdSchema,
});
export type HadithReaderRouteParams = z.infer<typeof hadithReaderRouteParamsSchema>;

export const hadithLanguageCodeSchema = z.enum(["en", "ur", "ar"]);
export type HadithLanguageCode = z.infer<typeof hadithLanguageCodeSchema>;

export const hadithContentLanguageSchema = z.enum(["en", "ur"]);
export type HadithContentLanguage = z.infer<typeof hadithContentLanguageSchema>;

export const hadithTextDirectionSchema = z.enum(["ltr", "rtl"]);
export type HadithTextDirection = z.infer<typeof hadithTextDirectionSchema>;
