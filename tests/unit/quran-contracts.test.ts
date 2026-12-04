import { describe, expect, it } from "vitest";
import { formatAyahKey } from "@/modules/quran/identity";
import { quranAyahPath, quranHubPath, quranJuzPath, quranPagePath, quranSurahPath } from "@/modules/quran/routes";
import {
  JUZ_NUMBER_MAX,
  PAGE_NUMBER_MAX,
  QURAN_FAILURE_REASONS,
  SURAH_NUMBER_MAX,
  SURAH_SLUG_MAX_LENGTH,
  quranFailure,
  quranSuccess,
} from "@/modules/quran/types";
import {
  ayahNumberParamSchema,
  ayahNumberSchema,
  ayahReferenceSchema,
  ayahRouteParamsSchema,
  juzNumberParamSchema,
  juzNumberSchema,
  pageNumberParamSchema,
  pageNumberSchema,
  quranEditionIdSchema,
  surahNumberSchema,
  surahReferenceSchema,
  surahRouteParamsSchema,
  surahSlugSchema,
} from "@/modules/quran/validators";
import {
  quranAyahTextViewModelSchema,
  quranReaderPayloadViewModelSchema,
  quranTextEditionMetadataSchema,
} from "@/modules/quran/view-models";

const validSurah = { number: 1, slug: "al-fatihah" };
const validEditionId = "11111111-1111-4111-8111-111111111111";
const validEdition = {
  id: validEditionId,
  kind: "SOURCE",
  label: "Approved Arabic edition label",
  language: "ar",
};

describe("quran domain validation", () => {
  it("accepts structural surah boundaries and rejects non-canonical values", () => {
    expect(surahNumberSchema.parse(1)).toBe(1);
    expect(surahNumberSchema.parse(SURAH_NUMBER_MAX)).toBe(SURAH_NUMBER_MAX);
    expect(surahNumberSchema.safeParse(0).success).toBe(false);
    expect(surahNumberSchema.safeParse(SURAH_NUMBER_MAX + 1).success).toBe(false);
    expect(surahNumberSchema.safeParse(1.5).success).toBe(false);
    expect(surahNumberSchema.safeParse("1").success).toBe(false);
    expect(surahNumberSchema.safeParse(undefined).success).toBe(false);
  });

  it("validates ayah numbers structurally without claiming dataset membership", () => {
    expect(ayahNumberSchema.parse(1)).toBe(1);
    expect(ayahNumberSchema.parse(Number.MAX_SAFE_INTEGER)).toBe(Number.MAX_SAFE_INTEGER);
    expect(ayahNumberSchema.safeParse(0).success).toBe(false);
    expect(ayahNumberSchema.safeParse(-1).success).toBe(false);
    expect(ayahNumberSchema.safeParse(1.5).success).toBe(false);
    expect(ayahNumberSchema.safeParse("1").success).toBe(false);
  });

  it("accepts structural juz boundaries and rejects values outside the route range", () => {
    expect(juzNumberSchema.parse(1)).toBe(1);
    expect(juzNumberSchema.parse(JUZ_NUMBER_MAX)).toBe(JUZ_NUMBER_MAX);
    expect(juzNumberSchema.safeParse(0).success).toBe(false);
    expect(juzNumberSchema.safeParse(JUZ_NUMBER_MAX + 1).success).toBe(false);
    expect(juzNumberSchema.safeParse("1").success).toBe(false);
  });

  it("accepts only canonical low-case hyphenated slugs", () => {
    expect(surahSlugSchema.parse("al-fatihah")).toBe("al-fatihah");
    expect(surahSlugSchema.parse("surah-2")).toBe("surah-2");
    expect(surahSlugSchema.safeParse("").success).toBe(false);
    expect(surahSlugSchema.safeParse("Al-Fatihah").success).toBe(false);
    expect(surahSlugSchema.safeParse("al_fatihah").success).toBe(false);
    expect(surahSlugSchema.safeParse("-al-fatihah").success).toBe(false);
    expect(surahSlugSchema.safeParse("al--fatihah").success).toBe(false);
    expect(surahSlugSchema.safeParse(" al-fatihah ").success).toBe(false);
    expect(surahSlugSchema.safeParse("a".repeat(SURAH_SLUG_MAX_LENGTH + 1)).success).toBe(false);
  });

  it("validates edition UUIDs and typed references", () => {
    expect(quranEditionIdSchema.parse(validEditionId)).toBe(validEditionId);
    expect(quranEditionIdSchema.safeParse("not-a-uuid").success).toBe(false);

    expect(surahReferenceSchema.safeParse(validSurah).success).toBe(true);
    expect(surahReferenceSchema.safeParse({ number: 115, slug: "al-fatihah" }).success).toBe(false);
    expect(surahReferenceSchema.safeParse({ ...validSurah, providerId: "source-row" }).success).toBe(false);

    expect(ayahReferenceSchema.safeParse({ surahNumber: 2, ayahNumber: 255 }).success).toBe(true);
    expect(ayahReferenceSchema.safeParse({ surahNumber: 0, ayahNumber: 1 }).success).toBe(false);
    expect(ayahReferenceSchema.safeParse({ surahNumber: 1, ayahNumber: 0 }).success).toBe(false);
  });

  it("parses numeric route params strictly without coercion", () => {
    expect(ayahNumberParamSchema.parse("255")).toBe(255);
    expect(ayahNumberParamSchema.safeParse("0255").success).toBe(false);
    expect(ayahNumberParamSchema.safeParse("1.0").success).toBe(false);
    expect(ayahNumberParamSchema.safeParse(" 1").success).toBe(false);
    expect(ayahNumberParamSchema.safeParse("").success).toBe(false);
    expect(ayahNumberParamSchema.safeParse(1).success).toBe(false);

    expect(juzNumberParamSchema.parse(String(JUZ_NUMBER_MAX))).toBe(JUZ_NUMBER_MAX);
    expect(juzNumberParamSchema.safeParse(String(JUZ_NUMBER_MAX + 1)).success).toBe(false);

    expect(pageNumberSchema.parse(PAGE_NUMBER_MAX)).toBe(PAGE_NUMBER_MAX);
    expect(pageNumberSchema.safeParse(PAGE_NUMBER_MAX + 1).success).toBe(false);
    expect(pageNumberParamSchema.parse(String(PAGE_NUMBER_MAX))).toBe(PAGE_NUMBER_MAX);
    expect(pageNumberParamSchema.safeParse(String(PAGE_NUMBER_MAX + 1)).success).toBe(false);
    expect(pageNumberParamSchema.safeParse("0604").success).toBe(false);

    expect(surahRouteParamsSchema.safeParse({ slug: "al-fatihah" }).success).toBe(true);
    expect(surahRouteParamsSchema.safeParse({}).success).toBe(false);
    expect(ayahRouteParamsSchema.safeParse({ slug: "al-baqarah", ayahNumber: "255" }).success).toBe(true);
    expect(ayahRouteParamsSchema.safeParse({ slug: "al-baqarah" }).success).toBe(false);
    expect(
      ayahRouteParamsSchema.safeParse({ slug: "al-baqarah", ayahNumber: "255", extra: "value" }).success,
    ).toBe(false);
  });
});

describe("quran identity and route helpers", () => {
  it("formats canonical ayah keys from stable domain identity", () => {
    expect(formatAyahKey({ surahNumber: 2, ayahNumber: 255 })).toBe("2:255");
  });

  it("builds the established route structures", () => {
    expect(quranHubPath()).toBe("/quran");
    expect(quranSurahPath(validSurah)).toBe("/quran/surah/al-fatihah");
    expect(quranAyahPath({ surah: validSurah, ayahNumber: 255 })).toBe("/quran/surah/al-fatihah/255");
    expect(quranJuzPath(1)).toBe("/quran/juz/1");
    expect(quranPagePath(604)).toBe("/quran/page/604");
  });

  it("rejects invalid and unsafe route input before building a path", () => {
    expect(() => quranSurahPath({ ...validSurah, slug: "../admin" })).toThrow();
    expect(() => quranSurahPath({ ...validSurah, slug: "al-fatihah%2f.." })).toThrow();
    expect(() => quranSurahPath({ number: SURAH_NUMBER_MAX + 1, slug: "al-fatihah" })).toThrow();
    expect(() => quranAyahPath({ surah: validSurah, ayahNumber: 0 })).toThrow();
    expect(() => quranJuzPath(JUZ_NUMBER_MAX + 1)).toThrow();
    expect(() => quranPagePath(PAGE_NUMBER_MAX + 1)).toThrow();
  });
});

describe("quran view-model contracts", () => {
  it("accepts a minimal payload without implying published content", () => {
    const parsed = quranReaderPayloadViewModelSchema.safeParse({ position: { kind: "HUB" } });
    expect(parsed.success).toBe(true);
    expect(quranReaderPayloadViewModelSchema.safeParse({ position: { kind: "PAGE", pageNumber: 1 } }).success).toBe(true);
  });

  it("accepts a complete typed reader payload", () => {
    const payload = {
      position: { kind: "AYAH", surah: validSurah, ayahNumber: 255 },
      surah: { number: 1, slug: "al-fatihah", name: "Surah name token" },
      ayahs: [
        {
          reference: { surahNumber: 1, ayahNumber: 255 },
          arabicText: "SOURCE_TEXT_TOKEN",
          translationText: "TRANSLATION_TEXT_TOKEN",
        },
      ],
      arabicEdition: validEdition,
      translationEdition: {
        id: "22222222-2222-4222-8222-222222222222",
        kind: "TRANSLATION",
        label: "Approved translation edition label",
        language: "en",
      },
    };

    expect(quranReaderPayloadViewModelSchema.safeParse(payload).success).toBe(true);
  });

  it("rejects invalid reader positions and malformed presentation fields", () => {
    expect(quranReaderPayloadViewModelSchema.safeParse({}).success).toBe(false);
    expect(quranReaderPayloadViewModelSchema.safeParse({ position: { kind: "UNKNOWN" } }).success).toBe(false);
    expect(
      quranReaderPayloadViewModelSchema.safeParse({
        position: { kind: "SURAH", surah: validSurah },
        surah: { ...validSurah, name: "" },
      }).success,
    ).toBe(false);

    expect(
      quranAyahTextViewModelSchema.safeParse({
        reference: { surahNumber: 1, ayahNumber: 1 },
        arabicText: "",
      }).success,
    ).toBe(false);

    expect(
      quranTextEditionMetadataSchema.safeParse({
        ...validEdition,
        rawProviderPayload: { ignored: true },
      }).success,
    ).toBe(false);
  });
});

describe("quran result contract", () => {
  it("uses explicit success and failure states", () => {
    expect(quranSuccess(validSurah)).toEqual({ ok: true, data: validSurah });
    expect(quranFailure<string>("MISSING_APPROVED_CONTENT", "No approved content is available")).toEqual({
      ok: false,
      reason: "MISSING_APPROVED_CONTENT",
      message: "No approved content is available",
    });
    expect(QURAN_FAILURE_REASONS).toEqual([
      "INVALID_IDENTIFIER",
      "INVALID_ROUTE_INPUT",
      "CONTENT_UNAVAILABLE",
      "MISSING_APPROVED_CONTENT",
      "UNSUPPORTED_REQUEST",
    ]);
  });
});
