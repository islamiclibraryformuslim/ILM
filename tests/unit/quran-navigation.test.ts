import { describe, expect, it } from "vitest";
import {
  buildJuzNavigationIndex,
  buildMushafPageNavigationIndex,
  createAyahReferenceKey,
  rawJuzBoundaryRegistrySchema,
  rawMushafPageBoundaryRegistrySchema,
} from "@/modules/quran/navigation";
import { quranPagePath } from "@/modules/quran/routes";
import { JUZ_NUMBER_MAX, PAGE_NUMBER_MAX } from "@/modules/quran/types";
import {
  getQuranNavigationIndex,
} from "@/server/services/quran-reader.service";
import { pageNumberParamSchema, pageRouteParamsSchema } from "@/modules/quran/validators";

const approvedProvenance = {
  provider: "Fixture Provider",
  sourceUrl: "https://example.com/fixture",
  license: "Fixture License",
  licenseUrl: "https://example.com/fixture-license",
  version: "fixture-v1",
  checksumSha256: "1111111111111111111111111111111111111111111111111111111111111111",
  reviewerName: "Fixture Reviewer",
  approvalStatus: "APPROVED",
} as const;

const unavailableJuzRegistry = {
  schemaVersion: 1,
  kind: "JUZ_BOUNDARIES",
  expectedCount: JUZ_NUMBER_MAX,
  status: "UNAVAILABLE",
  provenance: null,
  boundaries: [],
} as const;

const unavailablePageRegistry = {
  schemaVersion: 1,
  kind: "MUSHAF_PAGE_BOUNDARIES",
  expectedCount: PAGE_NUMBER_MAX,
  status: "UNAVAILABLE",
  provenance: null,
  boundaries: [],
} as const;

function juzBoundaryFixture() {
  return Array.from({ length: JUZ_NUMBER_MAX }, (_, index) => ({
    juzNumber: index + 1,
    start: { surahNumber: index + 1, ayahNumber: 1 },
    end: { surahNumber: index + 1, ayahNumber: 2 },
  }));
}

function juzReferenceFixture() {
  return new Set(
    Array.from({ length: JUZ_NUMBER_MAX }, (_, index) => [
      createAyahReferenceKey({ surahNumber: index + 1, ayahNumber: 1 }),
      createAyahReferenceKey({ surahNumber: index + 1, ayahNumber: 2 }),
    ]).flat(),
  );
}

function pageReference(index: number) {
  return { surahNumber: Math.floor(index / 11) + 1, ayahNumber: (index % 11) + 1 };
}

function pageBoundaryFixture() {
  return Array.from({ length: PAGE_NUMBER_MAX }, (_, index) => ({
    pageNumber: index + 1,
    start: pageReference(index * 2),
    end: pageReference(index * 2 + 1),
  }));
}

function pageReferenceFixture() {
  return new Set(
    Array.from({ length: PAGE_NUMBER_MAX * 2 }, (_, index) => createAyahReferenceKey(pageReference(index))),
  );
}

describe("quran structural navigation contracts", () => {
  it("requires provenance and exact counts before structural data can be available", () => {
    expect(rawJuzBoundaryRegistrySchema.safeParse(unavailableJuzRegistry).success).toBe(true);
    expect(rawMushafPageBoundaryRegistrySchema.safeParse(unavailablePageRegistry).success).toBe(true);

    expect(
      rawJuzBoundaryRegistrySchema.safeParse({
        ...unavailableJuzRegistry,
        status: "AVAILABLE",
        provenance: null,
        boundaries: juzBoundaryFixture(),
      }).success,
    ).toBe(false);

    expect(
      rawMushafPageBoundaryRegistrySchema.safeParse({
        ...unavailablePageRegistry,
        status: "AVAILABLE",
        provenance: approvedProvenance,
        boundaries: pageBoundaryFixture().slice(1),
      }).success,
    ).toBe(false);

    expect(
      rawJuzBoundaryRegistrySchema.safeParse({
        ...unavailableJuzRegistry,
        boundaries: juzBoundaryFixture().slice(0, 1),
      }).success,
    ).toBe(false);
  });

  it("builds all 30 juz and 604 page entries without inventing destinations", () => {
    const juz = buildJuzNavigationIndex(unavailableJuzRegistry, new Set<string>());
    const page = buildMushafPageNavigationIndex(unavailablePageRegistry, new Set<string>());

    expect(juz.ok).toBe(true);
    expect(page.ok).toBe(true);
    if (!juz.ok || !page.ok) {
      return;
    }

    expect(juz.data.status).toBe("UNAVAILABLE");
    expect(juz.data.entries).toHaveLength(JUZ_NUMBER_MAX);
    expect(juz.data.entries.every((entry) => !entry.available && entry.start === null && entry.end === null)).toBe(true);

    expect(page.data.status).toBe("UNAVAILABLE");
    expect(page.data.entries).toHaveLength(PAGE_NUMBER_MAX);
    expect(page.data.entries.every((entry) => !entry.available && entry.start === null && entry.end === null)).toBe(true);
  });

  it("builds available juz navigation only from supplied verified boundaries", () => {
    const registry = {
      ...unavailableJuzRegistry,
      status: "AVAILABLE",
      provenance: approvedProvenance,
      boundaries: juzBoundaryFixture(),
    };
    const result = buildJuzNavigationIndex(registry, juzReferenceFixture());

    expect(result.ok).toBe(true);
    if (!result.ok) {
      return;
    }

    expect(result.data.entries).toHaveLength(30);
    expect(result.data.entries[0]).toMatchObject({
      number: 1,
      available: true,
      start: { surahNumber: 1, ayahNumber: 1 },
      end: { surahNumber: 1, ayahNumber: 2 },
    });
    expect(result.data.entries[29].number).toBe(30);
  });

  it("builds available page navigation only from supplied verified mappings", () => {
    const registry = {
      ...unavailablePageRegistry,
      status: "AVAILABLE",
      provenance: approvedProvenance,
      boundaries: pageBoundaryFixture(),
    };
    const result = buildMushafPageNavigationIndex(registry, pageReferenceFixture());

    expect(result.ok).toBe(true);
    if (!result.ok) {
      return;
    }

    expect(result.data.entries).toHaveLength(604);
    expect(result.data.entries[0]).toMatchObject({
      number: 1,
      available: true,
      start: { surahNumber: 1, ayahNumber: 1 },
      end: { surahNumber: 1, ayahNumber: 2 },
    });
    expect(result.data.entries[603].number).toBe(604);
  });

  it("rejects structural boundaries that do not match the validated text", () => {
    const registry = {
      ...unavailableJuzRegistry,
      status: "AVAILABLE",
      provenance: approvedProvenance,
      boundaries: juzBoundaryFixture(),
    };

    expect(buildJuzNavigationIndex(registry, new Set(["1:1"])).ok).toBe(false);

    const reversed = juzBoundaryFixture();
    reversed[0] = {
      ...reversed[0],
      start: { surahNumber: 1, ayahNumber: 2 },
      end: { surahNumber: 1, ayahNumber: 1 },
    };
    expect(
      buildJuzNavigationIndex({ ...registry, boundaries: reversed }, juzReferenceFixture()).ok,
    ).toBe(false);
  });

  it("loads the staged unavailable navigation registries through the service", () => {
    const result = getQuranNavigationIndex();

    expect(result.ok).toBe(true);
    if (!result.ok) {
      return;
    }

    expect(result.data.juz.status).toBe("UNAVAILABLE");
    expect(result.data.juz.provenance).toBeNull();
    expect(result.data.juz.entries).toHaveLength(30);
    expect(result.data.page.status).toBe("UNAVAILABLE");
    expect(result.data.page.provenance).toBeNull();
    expect(result.data.page.entries).toHaveLength(604);
  });
});

describe("quran page route contract", () => {
  it("builds and validates standard Mushaf page routes", () => {
    expect(quranPagePath(1)).toBe("/quran/page/1");
    expect(quranPagePath(PAGE_NUMBER_MAX)).toBe("/quran/page/604");
    expect(() => quranPagePath(PAGE_NUMBER_MAX + 1)).toThrow();
    expect(pageNumberParamSchema.safeParse("1").success).toBe(true);
    expect(pageNumberParamSchema.safeParse("605").success).toBe(false);
    expect(pageRouteParamsSchema.safeParse({ pageNumber: "604" }).success).toBe(true);
    expect(pageRouteParamsSchema.safeParse({ pageNumber: "0" }).success).toBe(false);
  });
});
