import { z } from "zod";
import {
  JUZ_NUMBER_MAX,
  JUZ_NUMBER_MIN,
  PAGE_NUMBER_MAX,
  PAGE_NUMBER_MIN,
  quranFailure,
  quranSuccess,
  type QuranResult,
} from "./types";
import { ayahReferenceSchema, juzNumberSchema, pageNumberSchema } from "./validators";

export const quranStructuralProvenanceSchema = z.strictObject({
  provider: z.string().min(1),
  sourceUrl: z.string().url(),
  license: z.string().min(1),
  licenseUrl: z.string().url(),
  version: z.string().min(1),
  checksumSha256: z.string().length(64),
  reviewerName: z.string().min(1),
  approvalStatus: z.enum(["APPROVED", "NOT_APPROVED"]),
});
export type QuranStructuralProvenance = z.infer<typeof quranStructuralProvenanceSchema>;

export const rawJuzBoundarySchema = z.strictObject({
  juzNumber: juzNumberSchema,
  start: ayahReferenceSchema,
  end: ayahReferenceSchema,
});
export type RawJuzBoundary = z.infer<typeof rawJuzBoundarySchema>;

export const rawMushafPageBoundarySchema = z.strictObject({
  pageNumber: pageNumberSchema,
  start: ayahReferenceSchema,
  end: ayahReferenceSchema,
});
export type RawMushafPageBoundary = z.infer<typeof rawMushafPageBoundarySchema>;

export const rawJuzBoundaryRegistrySchema = z
  .strictObject({
    schemaVersion: z.literal(1),
    kind: z.literal("JUZ_BOUNDARIES"),
    expectedCount: z.literal(JUZ_NUMBER_MAX),
    status: z.enum(["AVAILABLE", "UNAVAILABLE"]),
    provenance: quranStructuralProvenanceSchema.nullable(),
    boundaries: z.array(rawJuzBoundarySchema),
  })
  .superRefine((registry, context) => {
    if (registry.status === "UNAVAILABLE" && registry.boundaries.length !== 0) {
      context.addIssue({
        code: "custom",
        path: ["boundaries"],
        message: "An unavailable juz registry must not contain boundaries.",
      });
    }
    if (registry.status === "AVAILABLE" && registry.provenance?.approvalStatus !== "APPROVED") {
      context.addIssue({
        code: "custom",
        path: ["provenance"],
        message: "An available juz registry requires approved provenance.",
      });
    }
    if (registry.status === "AVAILABLE" && registry.boundaries.length !== JUZ_NUMBER_MAX) {
      context.addIssue({
        code: "custom",
        path: ["boundaries"],
        message: `An available juz registry must contain ${JUZ_NUMBER_MAX} boundaries.`,
      });
    }
  });
export type RawJuzBoundaryRegistry = z.infer<typeof rawJuzBoundaryRegistrySchema>;

export const rawMushafPageBoundaryRegistrySchema = z
  .strictObject({
    schemaVersion: z.literal(1),
    kind: z.literal("MUSHAF_PAGE_BOUNDARIES"),
    expectedCount: z.literal(PAGE_NUMBER_MAX),
    status: z.enum(["AVAILABLE", "UNAVAILABLE"]),
    provenance: quranStructuralProvenanceSchema.nullable(),
    boundaries: z.array(rawMushafPageBoundarySchema),
  })
  .superRefine((registry, context) => {
    if (registry.status === "UNAVAILABLE" && registry.boundaries.length !== 0) {
      context.addIssue({
        code: "custom",
        path: ["boundaries"],
        message: "An unavailable page registry must not contain boundaries.",
      });
    }
    if (registry.status === "AVAILABLE" && registry.provenance?.approvalStatus !== "APPROVED") {
      context.addIssue({
        code: "custom",
        path: ["provenance"],
        message: "An available page registry requires approved provenance.",
      });
    }
    if (registry.status === "AVAILABLE" && registry.boundaries.length !== PAGE_NUMBER_MAX) {
      context.addIssue({
        code: "custom",
        path: ["boundaries"],
        message: `An available page registry must contain ${PAGE_NUMBER_MAX} boundaries.`,
      });
    }
  });
export type RawMushafPageBoundaryRegistry = z.infer<typeof rawMushafPageBoundaryRegistrySchema>;

export const quranJuzNavigationEntryReadModelSchema = z.strictObject({
  number: juzNumberSchema,
  available: z.boolean(),
  start: ayahReferenceSchema.nullable(),
  end: ayahReferenceSchema.nullable(),
  unavailableReason: z.string().min(1).nullable(),
});
export type QuranJuzNavigationEntryReadModel = z.infer<typeof quranJuzNavigationEntryReadModelSchema>;

export const quranJuzNavigationIndexReadModelSchema = z.strictObject({
  status: z.enum(["AVAILABLE", "UNAVAILABLE"]),
  expectedCount: z.literal(JUZ_NUMBER_MAX),
  provenance: quranStructuralProvenanceSchema.nullable(),
  entries: z.array(quranJuzNavigationEntryReadModelSchema).length(JUZ_NUMBER_MAX),
});
export type QuranJuzNavigationIndexReadModel = z.infer<typeof quranJuzNavigationIndexReadModelSchema>;

export const quranMushafPageNavigationEntryReadModelSchema = z.strictObject({
  number: pageNumberSchema,
  available: z.boolean(),
  start: ayahReferenceSchema.nullable(),
  end: ayahReferenceSchema.nullable(),
  unavailableReason: z.string().min(1).nullable(),
});
export type QuranMushafPageNavigationEntryReadModel = z.infer<typeof quranMushafPageNavigationEntryReadModelSchema>;

export const quranMushafPageNavigationIndexReadModelSchema = z.strictObject({
  status: z.enum(["AVAILABLE", "UNAVAILABLE"]),
  expectedCount: z.literal(PAGE_NUMBER_MAX),
  provenance: quranStructuralProvenanceSchema.nullable(),
  entries: z.array(quranMushafPageNavigationEntryReadModelSchema).length(PAGE_NUMBER_MAX),
});
export type QuranMushafPageNavigationIndexReadModel = z.infer<typeof quranMushafPageNavigationIndexReadModelSchema>;

export const quranNavigationIndexReadModelSchema = z.strictObject({
  juz: quranJuzNavigationIndexReadModelSchema,
  page: quranMushafPageNavigationIndexReadModelSchema,
});
export type QuranNavigationIndexReadModel = z.infer<typeof quranNavigationIndexReadModelSchema>;

export const STRUCTURAL_DATA_UNAVAILABLE_REASON = "Verified boundary data is not available in the prepared Quran data.";

export function createAyahReferenceKey(reference: { surahNumber: number; ayahNumber: number }): string {
  return `${reference.surahNumber}:${reference.ayahNumber}`;
}

function compareAyahReferences(
  left: { surahNumber: number; ayahNumber: number },
  right: { surahNumber: number; ayahNumber: number },
): number {
  if (left.surahNumber !== right.surahNumber) {
    return left.surahNumber - right.surahNumber;
  }
  return left.ayahNumber - right.ayahNumber;
}

function validateBoundarySequence<T extends { start: { surahNumber: number; ayahNumber: number }; end: { surahNumber: number; ayahNumber: number } }>(
  boundaries: readonly T[],
  knownReferences: ReadonlySet<string>,
): boolean {
  let previousEnd: { surahNumber: number; ayahNumber: number } | null = null;

  for (const boundary of boundaries) {
    if (!knownReferences.has(createAyahReferenceKey(boundary.start))) {
      return false;
    }
    if (!knownReferences.has(createAyahReferenceKey(boundary.end))) {
      return false;
    }
    if (compareAyahReferences(boundary.start, boundary.end) > 0) {
      return false;
    }
    if (previousEnd && compareAyahReferences(previousEnd, boundary.start) >= 0) {
      return false;
    }
    previousEnd = boundary.end;
  }

  return true;
}

export function buildJuzNavigationIndex(
  registry: unknown,
  knownReferences: ReadonlySet<string>,
): QuranResult<QuranJuzNavigationIndexReadModel> {
  const parsed = rawJuzBoundaryRegistrySchema.safeParse(registry);
  if (!parsed.success) {
    return quranFailure("CONTENT_UNAVAILABLE", "The juz boundary registry is invalid.");
  }

  if (parsed.data.status === "UNAVAILABLE") {
    return quranSuccess(
      quranJuzNavigationIndexReadModelSchema.parse({
        status: "UNAVAILABLE",
        expectedCount: JUZ_NUMBER_MAX,
        provenance: null,
        entries: Array.from({ length: JUZ_NUMBER_MAX }, (_, index) => ({
          number: JUZ_NUMBER_MIN + index,
          available: false,
          start: null,
          end: null,
          unavailableReason: STRUCTURAL_DATA_UNAVAILABLE_REASON,
        })),
      }),
    );
  }

  const boundaries = [...parsed.data.boundaries].sort((left, right) => left.juzNumber - right.juzNumber);
  const expectedNumbers = Array.from({ length: JUZ_NUMBER_MAX }, (_, index) => JUZ_NUMBER_MIN + index);
  const numbersMatch = boundaries.every((boundary, index) => boundary.juzNumber === expectedNumbers[index]);
  if (!numbersMatch || !validateBoundarySequence(boundaries, knownReferences)) {
    return quranFailure("CONTENT_UNAVAILABLE", "The juz boundary registry does not match the validated Quran text.");
  }

  return quranSuccess(
    quranJuzNavigationIndexReadModelSchema.parse({
      status: "AVAILABLE",
      expectedCount: JUZ_NUMBER_MAX,
      provenance: parsed.data.provenance,
      entries: boundaries.map((boundary) => ({
        number: boundary.juzNumber,
        available: true,
        start: boundary.start,
        end: boundary.end,
        unavailableReason: null,
      })),
    }),
  );
}

export function buildMushafPageNavigationIndex(
  registry: unknown,
  knownReferences: ReadonlySet<string>,
): QuranResult<QuranMushafPageNavigationIndexReadModel> {
  const parsed = rawMushafPageBoundaryRegistrySchema.safeParse(registry);
  if (!parsed.success) {
    return quranFailure("CONTENT_UNAVAILABLE", "The mushaf page boundary registry is invalid.");
  }

  if (parsed.data.status === "UNAVAILABLE") {
    return quranSuccess(
      quranMushafPageNavigationIndexReadModelSchema.parse({
        status: "UNAVAILABLE",
        expectedCount: PAGE_NUMBER_MAX,
        provenance: null,
        entries: Array.from({ length: PAGE_NUMBER_MAX }, (_, index) => ({
          number: PAGE_NUMBER_MIN + index,
          available: false,
          start: null,
          end: null,
          unavailableReason: STRUCTURAL_DATA_UNAVAILABLE_REASON,
        })),
      }),
    );
  }

  const boundaries = [...parsed.data.boundaries].sort((left, right) => left.pageNumber - right.pageNumber);
  const expectedNumbers = Array.from({ length: PAGE_NUMBER_MAX }, (_, index) => PAGE_NUMBER_MIN + index);
  const numbersMatch = boundaries.every((boundary, index) => boundary.pageNumber === expectedNumbers[index]);
  if (!numbersMatch || !validateBoundarySequence(boundaries, knownReferences)) {
    return quranFailure("CONTENT_UNAVAILABLE", "The mushaf page boundary registry does not match the validated Quran text.");
  }

  return quranSuccess(
    quranMushafPageNavigationIndexReadModelSchema.parse({
      status: "AVAILABLE",
      expectedCount: PAGE_NUMBER_MAX,
      provenance: parsed.data.provenance,
      entries: boundaries.map((boundary) => ({
        number: boundary.pageNumber,
        available: true,
        start: boundary.start,
        end: boundary.end,
        unavailableReason: null,
      })),
    }),
  );
}
