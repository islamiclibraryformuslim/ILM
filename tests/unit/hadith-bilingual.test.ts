import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import {
  getHadithBook,
  getHadithCollection,
  getHadithOverview,
  getHadithReader,
  getHadithSearch,
} from "@/server/services/hadith-reader.service";

function load<T>(relativePath: string): T {
  return JSON.parse(readFileSync(resolve(process.cwd(), relativePath), "utf8")) as T;
}

interface Inventory {
  language: string;
  summary: {
    pdfCount: number;
    totalBytes: number;
    pageCount: number;
    collectionCount: number;
    corruptPdfCount: number;
    duplicateHashCount: number;
    ocrRequiredPdfCount: number;
  };
  files: {
    fileName: string;
    collectionSlug: string | null;
    ocrRequired: boolean;
    sha256: string;
  }[];
}

interface BilingualDataset {
  language: string;
  textDirection: string;
  availabilityStatus: string;
  correspondenceStatus: string;
  hadiths: unknown[];
  collections: { slug: string; availabilityStatus: string; recordCount: number }[];
  books: { collectionSlug: string; number: number; availabilityStatus: string }[];
}

describe("bilingual Hadith artifacts", () => {
  const enInventory = load<Inventory>("data/hadith/manifests/source-inventory-en.v1.json");
  const urInventory = load<Inventory>("data/hadith/manifests/source-inventory-ur.v1.json");
  const urduDataset = load<BilingualDataset>("data/hadith/collections/hadith-ur-staged-v1.json");

  it("keeps separate English and Urdu source inventory reports", () => {
    expect(enInventory.language).toBe("en");
    expect(enInventory.summary.pdfCount).toBe(288);
    expect(enInventory.summary.collectionCount).toBe(8);
    expect(enInventory.summary.corruptPdfCount).toBe(1);
    expect(enInventory.summary.ocrRequiredPdfCount).toBe(0);

    expect(urInventory.language).toBe("ur");
    expect(urInventory.summary.pdfCount).toBe(75);
    expect(urInventory.summary.collectionCount).toBe(10);
    expect(urInventory.summary.corruptPdfCount).toBe(0);
    expect(urInventory.summary.duplicateHashCount).toBe(0);
    expect(urInventory.summary.ocrRequiredPdfCount).toBe(75);
    expect(urInventory.files.every((file) => file.ocrRequired)).toBe(true);
    expect(urInventory.files.every((file) => file.sha256.length === 64)).toBe(true);
  });

  it("flags Urdu sources as inventory-only without fabricating records", () => {
    expect(urduDataset.language).toBe("ur");
    expect(urduDataset.textDirection).toBe("rtl");
    expect(urduDataset.availabilityStatus).toBe("OCR_REQUIRED");
    expect(urduDataset.correspondenceStatus).toBe("UNRESOLVED");
    expect(urduDataset.hadiths).toHaveLength(0);
    expect(urduDataset.collections.length).toBeGreaterThan(0);
    expect(urduDataset.collections.every((collection) => collection.availabilityStatus === "OCR_REQUIRED")).toBe(true);
    expect(urduDataset.books.every((book) => book.availabilityStatus === "OCR_REQUIRED")).toBe(true);

    const validation = load<{ status: string; checks: { correspondenceResolved: boolean } }>(
      "data/hadith/validation/urdu-validation-report.json",
    );
    expect(validation.status).toBe("BLOCKED_OCR_REQUIRED");
    expect(validation.checks.correspondenceResolved).toBe(false);

    const correspondence = load<{ status: string; linkedRecordCount: number }>(
      "data/hadith/manifests/cross-language-correspondence.v1.json",
    );
    expect(correspondence.status).toBe("UNRESOLVED");
    expect(correspondence.linkedRecordCount).toBe(0);
  });

  it("exposes independent language coverage in the schema and dataset", () => {
    const coverage = load<{
      status: string;
      languages: { code: string; textDirection: string; availabilityStatus: string }[];
    }>("data/hadith/manifests/language-coverage.v1.json");
    const englishDataset = load<{
      languageCoverage: { status: string };
    }>("data/hadith/collections/hadith-en-staged-v1.json");
    const schema = load<{ properties: Record<string, unknown> }>("data/schemas/hadith-dataset.schema.json");

    expect(coverage.status).toBe("PARTIAL");
    expect(coverage.languages.map((language) => language.code)).toEqual(["en", "ur"]);
    expect(coverage.languages.find((language) => language.code === "ur")?.textDirection).toBe("rtl");
    expect(englishDataset.languageCoverage.status).toBe("PARTIAL");
    expect(schema.properties).toHaveProperty("languageCoverage");
  });

  it("serves Urdu inventory routes with RTL context and no narration text", () => {
    const overview = getHadithOverview("ur");
    expect(overview.ok).toBe(true);
    if (!overview.ok) {
      return;
    }
    expect(overview.data.language.code).toBe("ur");
    expect(overview.data.language.textDirection).toBe("rtl");
    expect(overview.data.language.availabilityStatus).toBe("OCR_REQUIRED");
    expect(overview.data.edition.language).toBe("ur");
    expect(overview.data.totalHadiths).toBe(0);
    expect(overview.data.collections.length).toBeGreaterThan(0);

    const collection = getHadithCollection("sahih-bukhari-urdu", "ur");
    expect(collection.ok).toBe(true);
    if (collection.ok) {
      expect(collection.data.language.textDirection).toBe("rtl");
      expect(collection.data.books.length).toBeGreaterThan(0);
      expect(collection.data.recentHadiths).toHaveLength(0);
    }

    const bookNumber = collection.ok ? collection.data.books[0]?.number : undefined;
    expect(bookNumber).toBeDefined();
    if (bookNumber) {
      const book = getHadithBook("sahih-bukhari-urdu", bookNumber, "ur");
      expect(book.ok).toBe(true);
      if (book.ok) {
        expect(book.data.book.availabilityStatus).toBe("OCR_REQUIRED");
        expect(book.data.hadiths).toHaveLength(0);
        expect(book.data.unavailableReason).toContain("OCR");
      }
    }
  });

  it("does not expose English narration text through the Urdu reader or search", () => {
    const englishDataset = load<{ hadiths: { id: string; translation: { text: string } }[] }>(
      "data/hadith/collections/hadith-en-staged-v1.json",
    );
    const first = englishDataset.hadiths[0];
    const reader = getHadithReader(first.id, "ur");

    expect(reader.ok).toBe(false);
    if (!reader.ok) {
      expect(reader.message).toContain("OCR");
    }

    const search = getHadithSearch({ lang: "ur", q: "Mughirah ibn Shu’bah" });
    expect(search.ok).toBe(true);
    if (search.ok) {
      expect(search.data.language.textDirection).toBe("rtl");
      expect(search.data.results).toHaveLength(0);
      expect(search.data.total).toBe(0);
    }

    const invalidLanguage = getHadithOverview("ar");
    expect(invalidLanguage.ok).toBe(false);
  });

  it("keeps normalized search separate from stored text and supports book filters", () => {
    const englishDataset = load<{ hadiths: { id: string; translation: { text: string } }[] }>(
      "data/hadith/collections/hadith-en-staged-v1.json",
    );
    const target = englishDataset.hadiths.find((hadith) => hadith.translation.text.length > 320);
    expect(target).toBeDefined();
    if (!target) {
      return;
    }
    const storedText = target.translation.text;
    const tailPhrase = storedText.slice(-100).replace(/\s+/g, " ").trim().toLowerCase();
    const result = getHadithSearch({ lang: "en", q: tailPhrase });

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data.language.textDirection).toBe("ltr");
      expect(result.data.results.some((item) => item.id === target.id)).toBe(true);
    }
    expect(load<{ hadiths: { id: string; translation: { text: string } }[] }>(
      "data/hadith/collections/hadith-en-staged-v1.json",
    ).hadiths.find((hadith) => hadith.id === target.id)?.translation.text).toBe(storedText);

    const invalidBook = getHadithSearch({ book: "0" });
    expect(invalidBook.ok).toBe(false);
  });
});
