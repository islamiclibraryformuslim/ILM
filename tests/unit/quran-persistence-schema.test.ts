import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const schemaPath = fileURLToPath(new URL("../../prisma/schema.prisma", import.meta.url));
const migrationPath = fileURLToPath(
  new URL("../../prisma/migrations/0002_quran_persistence_foundation/migration.sql", import.meta.url),
);
const schema = readFileSync(schemaPath, "utf8");
const migration = readFileSync(migrationPath, "utf8");

function modelBlock(name: string): string {
  const match = schema.match(new RegExp(`model ${name} \\{([\\s\\S]*?)\\n\\}`, "m"));
  if (!match) {
    throw new Error(`Missing model ${name}`);
  }
  return match[1];
}

describe("quran persistence schema", () => {
  it("defines only approved Quran persistence models", () => {
    const modelNames = [...schema.matchAll(/^model (Quran\w+) \{/gm)]
      .map((match) => match[1])
      .sort();

    expect(modelNames).toEqual([
      "QuranAyah",
      "QuranAyahText",
      "QuranEdition",
      "QuranJuzBoundary",
      "QuranSurah",
    ]);
  });

  it("keeps canonical identity separate from text", () => {
    expect(modelBlock("QuranSurah")).not.toMatch(/^\s*text\s+String/m);
    expect(modelBlock("QuranAyah")).not.toMatch(/^\s*text\s+String/m);
    expect(modelBlock("QuranAyahText")).toMatch(/text\s+String\s+@db\.Text/);
    expect(modelBlock("QuranAyahText")).toMatch(/@@unique\(\[ayahId, editionId\]\)/);
  });

  it("uses safe integer width for ayah numbers and counts", () => {
    expect(modelBlock("QuranAyah")).toMatch(/ayahNumber\s+BigInt/);
    expect(modelBlock("QuranSurah")).toMatch(/ayahCount\s+BigInt\?/);
    expect(modelBlock("QuranAyah")).not.toMatch(/ayahNumber\s+Int/);
  });

  it("requires provenance and one workflow for editions", () => {
    const edition = modelBlock("QuranEdition");

    expect(edition).toMatch(/sourceId\s+String\s+@db\.Uuid/);
    expect(edition).toMatch(/licenseId\s+String\s+@db\.Uuid/);
    expect(edition).toMatch(/contentItemId\s+String\s+@db\.Uuid/);
    expect(edition).toMatch(/artifactReference\s+String/);
    expect(edition).toMatch(/artifactChecksum\s+String/);
    expect(edition).toMatch(/fetchedAt\s+DateTime/);
    expect(edition).not.toMatch(/^\s*status\s+ContentStatus/m);
  });

  it("scopes Juz boundaries to an edition and two Ayah references", () => {
    const boundary = modelBlock("QuranJuzBoundary");

    expect(boundary).toMatch(/editionId\s+String\s+@db\.Uuid/);
    expect(boundary).toMatch(/startAyahId\s+String\s+@db\.Uuid/);
    expect(boundary).toMatch(/endAyahId\s+String\s+@db\.Uuid/);
    expect(boundary).toMatch(/@@unique\(\[editionId, juzNumber\]\)/);
    expect(boundary).not.toMatch(/^\s*text\s+String/m);
  });

  it("reuses existing source, license, and content workflows", () => {
    expect(schema).toMatch(/model License \{[\s\S]*?quranEditions\s+QuranEdition\[\]\s+@relation\("EditionLicense"\)/);
    expect(schema).toMatch(/model Source \{[\s\S]*?quranEditions\s+QuranEdition\[\]\s+@relation\("EditionSource"\)/);
    expect(schema).toMatch(/model ContentItem \{[\s\S]*?quranEditions\s+QuranEdition\[\]\s+@relation\("EditionContent"\)/);
    expect(schema).toMatch(/model ContentItem \{[\s\S]*?quranAyahTexts\s+QuranAyahText\[\]\s+@relation\("AyahTextContent"\)/);
    expect(schema).toMatch(/enum ContentType \{[\s\S]*?QURAN_EDITION/);
    expect(schema).toMatch(/enum QuranEditionKind \{\s*SOURCE\s*TRANSLATION\s*STRUCTURAL\s*\}/);
  });

  it("creates structural tables without inserting content", () => {
    expect(migration.match(/CREATE TABLE "/g)).toHaveLength(5);
    expect(migration).not.toMatch(/\bINSERT\b/i);
    expect(migration).not.toMatch(/\bCOPY\b/i);
  });

  it("matches schema constraints in the migration", () => {
    const expectedFragments = [
      'CREATE TYPE "QuranEditionKind" AS ENUM (\'SOURCE\', \'TRANSLATION\', \'STRUCTURAL\')',
      "ALTER TYPE \"ContentType\" ADD VALUE 'QURAN_EDITION'",
      'CREATE UNIQUE INDEX "quran_surahs_number_key" ON "quran_surahs"("number")',
      'CREATE UNIQUE INDEX "quran_surahs_slug_key" ON "quran_surahs"("slug")',
      'CREATE UNIQUE INDEX "quran_ayahs_surahId_ayahNumber_key" ON "quran_ayahs"("surahId", "ayahNumber")',
      'CREATE UNIQUE INDEX "quran_ayah_texts_ayahId_editionId_key" ON "quran_ayah_texts"("ayahId", "editionId")',
      'CREATE UNIQUE INDEX "quran_juz_boundaries_editionId_juzNumber_key" ON "quran_juz_boundaries"("editionId", "juzNumber")',
      'ADD CONSTRAINT "quran_editions_sourceId_fkey"',
      'ADD CONSTRAINT "quran_editions_licenseId_fkey"',
      'ADD CONSTRAINT "quran_editions_contentItemId_fkey"',
      'ADD CONSTRAINT "quran_surahs_metadataEditionId_fkey"',
      'ADD CONSTRAINT "quran_ayahs_surahId_fkey"',
      'ADD CONSTRAINT "quran_ayah_texts_ayahId_fkey"',
      'ADD CONSTRAINT "quran_ayah_texts_editionId_fkey"',
      'ADD CONSTRAINT "quran_ayah_texts_contentItemId_fkey"',
      'ADD CONSTRAINT "quran_juz_boundaries_editionId_fkey"',
      'ADD CONSTRAINT "quran_juz_boundaries_startAyahId_fkey"',
      'ADD CONSTRAINT "quran_juz_boundaries_endAyahId_fkey"',
    ];

    for (const fragment of expectedFragments) {
      expect(migration).toContain(fragment);
    }
  });

  it("avoids raw CHECK constraints that would drift from Prisma schema", () => {
    expect(schema).not.toMatch(/\bCHECK\s*\(/i);
    expect(migration).not.toMatch(/\bCHECK\s*\(/i);
  });
});
