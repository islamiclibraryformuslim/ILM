import { z } from "zod";
import { formatAyahKey } from "./identity";
import { ayahNumberSchema, surahNumberSchema } from "./validators";

export const quranBookmarkTargetSchema = z.discriminatedUnion("kind", [
  z.strictObject({ kind: z.literal("SURAH"), surahNumber: surahNumberSchema }),
  z.strictObject({ kind: z.literal("AYAH"), surahNumber: surahNumberSchema, ayahNumber: ayahNumberSchema }),
]);
export type QuranBookmarkTarget = z.infer<typeof quranBookmarkTargetSchema>;

export const quranProgressSchema = z.strictObject({
  surahNumber: surahNumberSchema,
  ayahNumber: ayahNumberSchema,
});
export type QuranProgress = z.infer<typeof quranProgressSchema>;

const LEGACY_QURAN_BOOKMARK_PREFIX = "noor:quran:bookmark";
const LEGACY_QURAN_BOOKMARK_STORAGE_KEY = "noor:quran:bookmarks";
const LEGACY_QURAN_PROGRESS_KEY = "noor:quran:reading-progress";

export const QURAN_BOOKMARK_PREFIX = "ilm:quran:bookmark";
export const QURAN_BOOKMARK_STORAGE_KEY = "ilm:quran:bookmarks";
export const QURAN_BOOKMARKS_EVENT = "ilm:quran:bookmarks-change";
export const QURAN_PROGRESS_KEY = "ilm:quran:reading-progress";
export const QURAN_PROGRESS_EVENT = "ilm:quran:progress-change";

export function quranBookmarkKey(target: QuranBookmarkTarget): string {
  const parsedTarget = quranBookmarkTargetSchema.parse(target);
  if (parsedTarget.kind === "SURAH") {
    return `${QURAN_BOOKMARK_PREFIX}:surah:${parsedTarget.surahNumber}`;
  }

  return `${QURAN_BOOKMARK_PREFIX}:ayah:${formatAyahKey({
    surahNumber: parsedTarget.surahNumber,
    ayahNumber: parsedTarget.ayahNumber,
  })}`;
}

export function parseQuranBookmarkKeys(raw: string | null): readonly string[] {
  if (!raw) {
    return [];
  }

  try {
    const parsed = z.array(z.string()).safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : [];
  } catch {
    return [];
  }
}

export function readQuranBookmarkKeys(): readonly string[] {
  if (typeof localStorage === "undefined") {
    return [];
  }

  const current = parseQuranBookmarkKeys(localStorage.getItem(QURAN_BOOKMARK_STORAGE_KEY));
  const legacy = parseQuranBookmarkKeys(localStorage.getItem(LEGACY_QURAN_BOOKMARK_STORAGE_KEY));
  const migrated = legacy.map((key) =>
    key.startsWith(`${LEGACY_QURAN_BOOKMARK_PREFIX}:`)
      ? `${QURAN_BOOKMARK_PREFIX}${key.slice(LEGACY_QURAN_BOOKMARK_PREFIX.length)}`
      : key,
  );
  const merged = [...new Set([...current, ...migrated])];

  if (legacy.length > 0) {
    localStorage.setItem(QURAN_BOOKMARK_STORAGE_KEY, JSON.stringify(merged));
  }

  return merged;
}

export function writeQuranBookmarkKeys(keys: readonly string[]): void {
  localStorage.setItem(QURAN_BOOKMARK_STORAGE_KEY, JSON.stringify(keys));
}

export function readQuranProgressSnapshot(): string {
  if (typeof localStorage === "undefined") {
    return "";
  }

  const current = localStorage.getItem(QURAN_PROGRESS_KEY);
  if (current) {
    return current;
  }

  const legacy = localStorage.getItem(LEGACY_QURAN_PROGRESS_KEY);
  if (legacy) {
    localStorage.setItem(QURAN_PROGRESS_KEY, legacy);
    return legacy;
  }

  return "";
}

export function serializeQuranProgress(progress: QuranProgress): string {
  return JSON.stringify(quranProgressSchema.parse(progress));
}

export function parseQuranProgress(raw: string | null): QuranProgress | null {
  if (!raw) {
    return null;
  }

  try {
    const parsed = quranProgressSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}
