import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  EXPECTED_SURAH_AYAH_COUNTS,
  SOURCE_DESCRIPTORS,
  loadSource,
  parseTxtSource,
  parseXmlSource,
  validateSources,
  type QuranDataset,
} from "../../scripts/prepare-quran-dataset";

const datasetPath = fileURLToPath(new URL("../../data/quran/quran-uthmani-v1.1.json", import.meta.url));
const dataset = JSON.parse(readFileSync(datasetPath, "utf8")) as QuranDataset;
const txtSource = loadSource("txt");
const xmlSource = loadSource("xml");
const validation = validateSources(txtSource.text, xmlSource.text);
const parsedTxt = parseTxtSource(txtSource.text);
const parsedXml = parseXmlSource(xmlSource.text);

describe("quran derived dataset", () => {
  it("preserves source integrity", () => {
    for (const source of dataset.sources) {
      const bytes = readFileSync(fileURLToPath(new URL(`../../docs/PDF/Quran/Source/${source.file}`, import.meta.url)));
      const actualHash = createHash("sha256").update(bytes).digest("hex").toUpperCase();

      expect(actualHash).toBe(source.sha256);
      expect(bytes.length).toBe(source.bytes);
      expect(source.sha256).toBe(SOURCE_DESCRIPTORS[source.file.endsWith(".txt") ? "txt" : "xml"].sha256);
    }
  });

  it("contains exactly 114 surahs", () => {
    const surahNumbers = [...new Set(dataset.ayahs.map((ayah) => ayah.surahNumber))].sort((a, b) => a - b);

    expect(dataset.surahCount).toBe(114);
    expect(surahNumbers).toEqual(Array.from({ length: 114 }, (_, index) => index + 1));
  });

  it("contains the expected ayah count", () => {
    expect(dataset.ayahCount).toBe(6236);
    expect(dataset.ayahs).toHaveLength(6236);

    const counts = new Map<number, number>();
    for (const ayah of dataset.ayahs) {
      counts.set(ayah.surahNumber, (counts.get(ayah.surahNumber) ?? 0) + 1);
    }

    EXPECTED_SURAH_AYAH_COUNTS.forEach((count, index) => {
      expect(counts.get(index + 1)).toBe(count);
    });
  });

  it("has unique ayah identifiers", () => {
    const identifiers = dataset.ayahs.map((ayah) => `${ayah.surahNumber}:${ayah.ayahNumber}`);

    expect(new Set(identifiers).size).toBe(identifiers.length);
  });

  it("has correct surah, ayah, and global ordering", () => {
    for (const [index, ayah] of dataset.ayahs.entries()) {
      expect(ayah.globalAyahNumber).toBe(index + 1);
      if (index === 0) {
        continue;
      }
      const previous = dataset.ayahs[index - 1];
      if (ayah.surahNumber === previous.surahNumber) {
        expect(ayah.ayahNumber).toBe(previous.ayahNumber + 1);
      } else {
        expect(ayah.surahNumber).toBe(previous.surahNumber + 1);
        expect(ayah.ayahNumber).toBe(1);
      }
    }
  });

  it("has no missing ayahs", () => {
    for (const [index, count] of EXPECTED_SURAH_AYAH_COUNTS.entries()) {
      const ayahNumbers = dataset.ayahs
        .filter((ayah) => ayah.surahNumber === index + 1)
        .map((ayah) => ayah.ayahNumber);
      expect(ayahNumbers).toEqual(Array.from({ length: count }, (_, ayahIndex) => ayahIndex + 1));
    }
  });

  it("uses the expected JSON structure", () => {
    expect(dataset.schemaVersion).toBe(1);
    expect(dataset.title).toBe("Tanzil Quran Text (Uthmani, Version 1.1)");
    expect(dataset.provider).toBe("Tanzil Project");
    expect(dataset.license).toBe("Creative Commons Attribution 3.0");
    expect(dataset.sourceUrl).toBe("http://tanzil.net/updates/");

    for (const ayah of dataset.ayahs) {
      expect(ayah.surahNumber).toBeGreaterThanOrEqual(1);
      expect(ayah.surahNumber).toBeLessThanOrEqual(114);
      expect(ayah.ayahNumber).toBeGreaterThanOrEqual(1);
      expect(ayah.surahNameArabic).toMatch(/^[\u0600-\u06FF ]+$/u);
      expect(ayah.surahName).toBeNull();
      expect(ayah.arabicText).toMatch(/^[\u0600-\u06FF ]+$/u);
      expect(ayah.bismillahText === null || /^[\u0600-\u06FF ]+$/u.test(ayah.bismillahText)).toBe(true);
      expect(ayah.sourceReference.xml).toContain("quran-uthmani.xml#xpath=");
      expect(ayah.sourceReference.txt).toMatch(/^quran-uthmani\.txt#line=\d+$/);
    }
  });

  it("passes source structural validation", () => {
    expect(validation.checks).toHaveLength(13);
    expect(validation.checks.every((check) => check.status === "PASS")).toBe(true);
    expect(parsedTxt.records).toHaveLength(6236);
    expect(parsedXml.surahs).toHaveLength(114);
  });

  it("copies XML text, names, and bismillah verbatim", () => {
    let index = 0;
    for (const surah of parsedXml.surahs) {
      for (const ayah of surah.ayahs) {
        const record = dataset.ayahs[index];
        expect(record.surahNameArabic).toBe(surah.name);
        expect(record.arabicText).toBe(ayah.text);
        expect(record.bismillahText).toBe(ayah.bismillah);
        index += 1;
      }
    }
    expect(index).toBe(6236);
  });

  it("preserves source Bismillah representation", () => {
    const withBismillah = dataset.ayahs.filter((ayah) => ayah.bismillahText !== null);

    expect(withBismillah).toHaveLength(112);
    expect(withBismillah.every((ayah) => ayah.ayahNumber === 1)).toBe(true);
    expect(dataset.ayahs[0].bismillahText).toBeNull();
    expect(dataset.ayahs[0].arabicText).toBe(parsedXml.surahs[0].ayahs[0].text);
    expect(dataset.ayahs.filter((ayah) => ayah.surahNumber === 9).every((ayah) => ayah.bismillahText === null)).toBe(true);
  });
});
