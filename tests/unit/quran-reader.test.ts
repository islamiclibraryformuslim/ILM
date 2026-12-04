import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { createSurahSlug, readSurahNumberFromSlug } from "@/modules/quran/slugs";
import {
  QURAN_BOOKMARK_PREFIX,
  QURAN_BOOKMARK_STORAGE_KEY,
  QURAN_PROGRESS_KEY,
  parseQuranBookmarkKeys,
  parseQuranProgress,
  quranBookmarkKey,
  serializeQuranProgress,
} from "@/modules/quran/preferences";
import {
  getAyahReaderByRoute,
  getJuzUnsupported,
  getQuranOverview,
  getSurahReaderBySlug,
} from "@/server/services/quran-reader.service";

type DatasetAyah = {
  surahNumber: number;
  ayahNumber: number;
  arabicText: string;
  bismillahText: string | null;
};

const dataset = JSON.parse(
  readFileSync(resolve(process.cwd(), "data/quran/quran-uthmani-v1.1.json"), "utf8"),
) as { ayahs: DatasetAyah[] };

describe("quran reader data access", () => {
  it("loads all surahs and provenance from the validated dataset", () => {
    const result = getQuranOverview();

    expect(result.ok).toBe(true);
    if (!result.ok) {
      return;
    }

    expect(result.data.surahs).toHaveLength(114);
    expect(result.data.surahs[0].slug).toBe("surah-1");
    expect(result.data.surahs[0].nameArabic).toBe("الفاتحة");
    expect(result.data.surahs[0].englishName).toBeNull();
    expect(result.data.provenance.provider).toBe("Tanzil Project");
    expect(result.data.provenance.sources).toHaveLength(2);
  });

  it("returns verbatim surah text and separate bismillah data", () => {
    const result = getSurahReaderBySlug("surah-2");

    expect(result.ok).toBe(true);
    if (!result.ok) {
      return;
    }

    const sourceAyahs = dataset.ayahs.filter((ayah) => ayah.surahNumber === 2);
    expect(result.data.surah.ayahCount).toBe(sourceAyahs.length);
    expect(result.data.ayahs).toHaveLength(sourceAyahs.length);
    result.data.ayahs.forEach((ayah, index) => {
      expect(ayah.arabicText).toBe(sourceAyahs[index].arabicText);
      expect(ayah.bismillahText).toBe(sourceAyahs[index].bismillahText);
    });
    expect(result.data.ayahs[0].bismillahText).toBe(sourceAyahs[0].bismillahText);
    expect(result.data.ayahs[0].bismillahText).not.toBeNull();
  });

  it("returns a single ayah with adjacent ayah routes", () => {
    const result = getAyahReaderByRoute("surah-2", "255");

    expect(result.ok).toBe(true);
    if (!result.ok) {
      return;
    }

    const sourceAyah = dataset.ayahs.find((ayah) => ayah.surahNumber === 2 && ayah.ayahNumber === 255);
    expect(result.data.ayah.arabicText).toBe(sourceAyah?.arabicText);
    expect(result.data.previousAyahNumber).toBe(254);
    expect(result.data.nextAyahNumber).toBe(256);
  });

  it("reports invalid and unsupported reader routes explicitly", () => {
    expect(getSurahReaderBySlug("sample").ok).toBe(false);
    expect(getSurahReaderBySlug("surah-115").ok).toBe(false);
    expect(getAyahReaderByRoute("surah-1", "not-a-number").ok).toBe(false);
    expect(getAyahReaderByRoute("surah-1", "8").ok).toBe(false);
    expect(getJuzUnsupported().ok).toBe(false);
  });
});

describe("quran route slugs", () => {
  it("uses number-based slugs without inventing surah metadata", () => {
    expect(createSurahSlug(1)).toBe("surah-1");
    expect(createSurahSlug(114)).toBe("surah-114");
    expect(readSurahNumberFromSlug("surah-1")).toBe(1);
    expect(readSurahNumberFromSlug("surah-114")).toBe(114);
    expect(readSurahNumberFromSlug("sample")).toBeNull();
    expect(readSurahNumberFromSlug("surah-115")).toBeNull();
  });
});

describe("quran local preferences", () => {
  it("builds and parses bookmark keys", () => {
    expect(quranBookmarkKey({ kind: "SURAH", surahNumber: 2 })).toBe(`${QURAN_BOOKMARK_PREFIX}:surah:2`);
    expect(quranBookmarkKey({ kind: "AYAH", surahNumber: 2, ayahNumber: 255 })).toBe(
      `${QURAN_BOOKMARK_PREFIX}:ayah:2:255`,
    );
    expect(parseQuranBookmarkKeys(JSON.stringify(["a", "b"]))).toEqual(["a", "b"]);
    expect(parseQuranBookmarkKeys("not json")).toEqual([]);
    expect(QURAN_BOOKMARK_STORAGE_KEY).toBe("ilm:quran:bookmarks");
  });

  it("serializes and parses reading progress strictly", () => {
    const serialized = serializeQuranProgress({ surahNumber: 2, ayahNumber: 255 });

    expect(parseQuranProgress(serialized)).toEqual({ surahNumber: 2, ayahNumber: 255 });
    expect(parseQuranProgress(JSON.stringify({ surahNumber: 0, ayahNumber: 1 }))).toBeNull();
    expect(parseQuranProgress("invalid")).toBeNull();
    expect(QURAN_PROGRESS_KEY).toBe("ilm:quran:reading-progress");
  });
});
