import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

interface HadithRecord {
  id: string;
  originalText: string | null;
  publicationStatus: string;
  validationStatus: string;
  qualityFlags: string[];
  translation: {
    language: string;
    type: string;
    translator: string | null;
    text: string;
    rawText: string;
  };
  grading: string | null;
  source: {
    pdf: string;
    pdfSha256: string;
  };
}

interface HadithDataset {
  schemaVersion: number;
  publicationStatus: string;
  approvalStatus: string;
  edition: {
    id: string;
    translator: string | null;
    publisher: string | null;
    license: string | null;
    publicationDate: string | null;
    sourceWebsite: string;
  };
  collections: unknown[];
  hadiths: HadithRecord[];
  counts: {
    collections: number;
    hadiths: number;
  };
}

const datasetPath = resolve(process.cwd(), "data/hadith/collections/hadith-en-staged-v1.json");
const validationPath = resolve(process.cwd(), "data/hadith/validation/validation-report.json");
const manifestPath = resolve(process.cwd(), "data/hadith/manifests/source-pdfs.v1.json");
const schemaPath = resolve(process.cwd(), "data/schemas/hadith-dataset.schema.json");
const dataset = JSON.parse(readFileSync(datasetPath, "utf8")) as HadithDataset;
const validation = JSON.parse(readFileSync(validationPath, "utf8")) as {
  status: string;
  checks: { extractionCompleteness: boolean; numberingConsistency: boolean };
  pdfIntegrity: { sourceDefects: { pdf: string; reason: string }[] };
  records: {
    duplicateNumbersByUnit: Record<string, number[]>;
    duplicateBodyGroups: Record<string, string[]>;
  };
};
const manifest = JSON.parse(readFileSync(manifestPath, "utf8")) as {
  sources: { collectionDirectory: string; fileName: string; sha256: string }[];
};
const schema = JSON.parse(readFileSync(schemaPath, "utf8")) as {
  required: string[];
  properties: Record<string, unknown>;
};

describe("staged Hadith ingestion artifacts", () => {
  it("keeps the canonical dataset staged and unreviewed", () => {
    expect(dataset.schemaVersion).toBe(1);
    expect(dataset.publicationStatus).toBe("STAGED");
    expect(dataset.approvalStatus).toBe("NOT_APPROVED");
    expect(dataset.collections).toHaveLength(8);
    expect(dataset.counts.collections).toBe(8);
    expect(dataset.counts.hadiths).toBe(19912);
    expect(dataset.hadiths).toHaveLength(19912);
    expect(dataset.edition.sourceWebsite).toBe("www.HadithCollection.com");
    expect(dataset.edition.translator).toBeNull();
    expect(dataset.edition.publisher).toBeNull();
    expect(dataset.edition.license).toBeNull();
    expect(dataset.edition.publicationDate).toBeNull();
  });

  it("preserves English-only translation text without invented originals or credits", () => {
    expect(dataset.hadiths.length).toBeGreaterThan(0);
    for (const hadith of dataset.hadiths) {
      expect(hadith.id).toMatch(/^hadith-[a-f0-9]{12}$/);
      expect(hadith.originalText).toBeNull();
      expect(hadith.grading).toBeNull();
      expect(hadith.publicationStatus).toBe("STAGED");
      expect(hadith.validationStatus).toBe("STAGED_UNREVIEWED");
      expect(hadith.translation.language).toBe("en");
      expect(hadith.translation.type).toBe("TRANSLATION");
      expect(hadith.translation.translator).toBeNull();
      expect(hadith.translation.text.length).toBeGreaterThan(0);
      expect(hadith.translation.rawText.length).toBeGreaterThan(0);
      expect(hadith.source.pdf.length).toBeGreaterThan(0);
      expect(hadith.source.pdfSha256).toMatch(/^[a-f0-9]{64}$/);
    }
  });

  it("has stable unique identifiers", () => {
    const identifiers = dataset.hadiths.map((hadith) => hadith.id);

    expect(new Set(identifiers).size).toBe(identifiers.length);
  });

  it("flags duplicated and Arabic-script source text instead of correcting it", () => {
    const flags = new Set(dataset.hadiths.flatMap((hadith) => hadith.qualityFlags));

    expect(flags.has("DUPLICATE_SOURCE_NUMBER_IN_UNIT")).toBe(true);
    expect(flags.has("DUPLICATE_TEXT_HASH")).toBe(true);
    expect(flags.has("ARABIC_SCRIPT_PRESENT_IN_ENGLISH_TEXT")).toBe(true);
  });

  it("reports the corrupt source PDF and staged warnings", () => {
    const corruptPdf = "Shama-il-Tirmidhi/Shama-il Tirmidhi Chapter 18 – The Walking Of Rasulullah.pdf";

    expect(validation.status).toBe("PASS_WITH_WARNINGS");
    expect(validation.checks.extractionCompleteness).toBe(false);
    expect(validation.checks.numberingConsistency).toBe(false);
    expect(validation.pdfIntegrity.sourceDefects).toContainEqual({
      pdf: corruptPdf,
      reason: "INVALID_PDF_HEADER",
      error: "PdfStreamError: Stream has ended unexpectedly",
    });
    expect(Object.keys(validation.records.duplicateBodyGroups)).toHaveLength(9);
    expect(Object.keys(validation.records.duplicateNumbersByUnit)).toHaveLength(13);
  });

  it("records SHA-256 hashes for all supplied source PDFs", () => {
    expect(manifest.sources).toHaveLength(288);
    const corrupt = manifest.sources.find(
      (source) =>
        source.collectionDirectory === "Shama-il-Tirmidhi" &&
        source.fileName === "Shama-il Tirmidhi Chapter 18 – The Walking Of Rasulullah.pdf",
    );
    expect(corrupt).toBeDefined();

    const bytes = readFileSync(
      resolve(
        process.cwd(),
        "docs/PDF/Hadith-Collection-PDFs/En",
        corrupt?.collectionDirectory ?? "",
        corrupt?.fileName ?? "",
      ),
    );
    expect(createHash("sha256").update(bytes).digest("hex")).toBe(corrupt?.sha256);
  });

  it("includes the edition object in the canonical schema", () => {
    expect(schema.required).toContain("edition");
    expect(schema.properties).toHaveProperty("edition");
  });
});
