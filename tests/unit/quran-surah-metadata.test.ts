import { describe, expect, it } from "vitest";
import {
  getSurahDisplayMetadata,
  ilmSurahMetadata,
  surahDisplayMetadataSchema,
} from "@/modules/quran/surah-metadata";

describe("quran curated surah metadata", () => {
  it("provides a complete, ordered display entry for all 114 surahs", () => {
    expect(ilmSurahMetadata).toHaveLength(114);
    expect(ilmSurahMetadata.map((entry) => entry.number)).toEqual(
      Array.from({ length: 114 }, (_, index) => index + 1),
    );
  });

  it("keeps every display entry schema-valid", () => {
    for (const entry of ilmSurahMetadata) {
      expect(surahDisplayMetadataSchema.safeParse(entry).success).toBe(true);
      expect(entry.englishName.trim().length).toBeGreaterThan(0);
      expect(entry.meaning.trim().length).toBeGreaterThan(0);
      expect(["Makki", "Madani"]).toContain(entry.revelation);
    }
  });

  it("looks up curated metadata by validated surah number", () => {
    expect(getSurahDisplayMetadata(1)).toMatchObject({
      englishName: "Al-Fatihah",
      meaning: "The Opening",
      revelation: "Makki",
    });
    expect(getSurahDisplayMetadata(2)).toMatchObject({
      englishName: "Al-Baqarah",
      meaning: "The Cow",
      revelation: "Madani",
    });
    expect(getSurahDisplayMetadata(114)).toMatchObject({
      englishName: "An-Nas",
      meaning: "Mankind",
    });
  });
});
