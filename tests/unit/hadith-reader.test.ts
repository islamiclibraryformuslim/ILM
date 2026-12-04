import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { hadithTextDirectionSchema } from "@/modules/hadith/validators";
import {
  getHadithBook,
  getHadithCollection,
  getHadithOverview,
  getHadithReader,
  getHadithSearch,
} from "@/server/services/hadith-reader.service";

interface HadithRecord {
  id: string;
  collectionSlug: string;
  translation: { text: string };
  numbering: { sourceNumber: number };
}

const dataset = JSON.parse(
  readFileSync(resolve(process.cwd(), "data/hadith/collections/hadith-en-staged-v1.json"), "utf8"),
) as { hadiths: HadithRecord[] };

describe("Hadith reader service", () => {
  it("loads the staged overview with validation disclosures", () => {
    const result = getHadithOverview();

    expect(result.ok).toBe(true);
    if (!result.ok) {
      return;
    }

    expect(result.data.collections).toHaveLength(8);
    expect(result.data.totalHadiths).toBe(19912);
    expect(result.data.totalPdfCount).toBe(288);
    expect(result.data.validation.status).toBe("PASS_WITH_WARNINGS");
    expect(result.data.validation.extractionComplete).toBe(false);
    expect(result.data.validation.sourceDefectCount).toBe(1);
    expect(result.data.edition.translator).toBeNull();
    expect(result.data.edition.license).toBeNull();
  });

  it("builds collection and book navigation from the staged dataset", () => {
    const collectionResult = getHadithCollection("abu-dawud");

    expect(collectionResult.ok).toBe(true);
    if (!collectionResult.ok) {
      return;
    }

    expect(collectionResult.data.collection.title).toBe("Abu Dawud");
    expect(collectionResult.data.books.some((book) => book.number === 1)).toBe(true);
    expect(collectionResult.data.chapters.every((chapter) => chapter.collectionSlug === "abu-dawud")).toBe(true);
    expect(collectionResult.data.recentHadiths[0].id).toBe(dataset.hadiths[0].id);

    const bookResult = getHadithBook("abu-dawud", 1);
    expect(bookResult.ok).toBe(true);
    if (!bookResult.ok) {
      return;
    }
    expect(bookResult.data.hadiths[0].id).toBe(dataset.hadiths[0].id);
    expect(bookResult.data.unavailableReason).toBeNull();
  });

  it("discloses unavailable source-defect books", () => {
    const result = getHadithBook("shama-il-tirmidhi", 18);

    expect(result.ok).toBe(true);
    if (!result.ok) {
      return;
    }
    expect(result.data.book.availabilityStatus).toBe("UNAVAILABLE_SOURCE_DEFECT");
    expect(result.data.book.hadithCount).toBe(0);
    expect(result.data.unavailableReason).toContain("Chapter 18");
  });

  it("returns verbatim narration text with staged provenance and adjacent routes", () => {
    const first = dataset.hadiths[0];
    const second = dataset.hadiths[1];
    const result = getHadithReader(first.id);

    expect(result.ok).toBe(true);
    if (!result.ok) {
      return;
    }

    expect(result.data.hadith.translationText).toBe(first.translation.text);
    expect(result.data.hadith.textDirection).toBe("ltr");
    expect(result.data.hadith.originalText).toBeNull();
    expect(result.data.hadith.translator).toBeNull();
    expect(result.data.hadith.grading).toBeNull();
    expect(result.data.hadith.publicationStatus).toBe("STAGED");
    expect(result.data.hadith.approvalStatus).toBe("NOT_APPROVED");
    expect(result.data.previousHadith).toBeNull();
    expect(result.data.nextHadith?.id).toBe(second.id);
  });

  it("rejects invalid reader and route identifiers", () => {
    const invalidId = getHadithReader("not-a-hadith-id");
    const invalidSlug = getHadithCollection("ABU-DAWUD");
    const invalidBook = getHadithBook("abu-dawud", 0);

    expect(invalidId.ok).toBe(false);
    expect(invalidSlug.ok).toBe(false);
    expect(invalidBook.ok).toBe(false);
    if (!invalidId.ok) {
      expect(invalidId.reason).toBe("INVALID_IDENTIFIER");
    }
    if (!invalidBook.ok) {
      expect(invalidBook.reason).toBe("INVALID_ROUTE_INPUT");
    }
  });

  it("searches collection, number, and full narration text beyond the preview", () => {
    const first = dataset.hadiths[0];
    const byReference = getHadithSearch({
      q: "Mughirah ibn Shu’bah",
      collection: first.collectionSlug,
      number: String(first.numbering.sourceNumber),
    });

    expect(byReference.ok).toBe(true);
    if (byReference.ok) {
      expect(byReference.data.results.some((item) => item.id === first.id)).toBe(true);
      expect(byReference.data.collectionSlug).toBe(first.collectionSlug);
      expect(byReference.data.sourceNumber).toBe(first.numbering.sourceNumber);
    }

    const longRecord = dataset.hadiths.find((hadith) => hadith.translation.text.length > 320);
    expect(longRecord).toBeDefined();
    if (!longRecord) {
      return;
    }
    const tailPhrase = longRecord.translation.text.slice(-120).replace(/\s+/g, " ").trim();
    const byFullText = getHadithSearch({ q: tailPhrase });

    expect(byFullText.ok).toBe(true);
    if (byFullText.ok) {
      expect(byFullText.data.results.some((item) => item.id === longRecord.id)).toBe(true);
    }
  });

  it("supports explicit RTL read models for future languages", () => {
    expect(hadithTextDirectionSchema.parse("rtl")).toBe("rtl");
    expect(hadithTextDirectionSchema.parse("ltr")).toBe("ltr");
  });
});
