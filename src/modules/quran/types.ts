export const SURAH_NUMBER_MIN = 1;
export const SURAH_NUMBER_MAX = 114;
export const JUZ_NUMBER_MIN = 1;
export const JUZ_NUMBER_MAX = 30;
export const PAGE_NUMBER_MIN = 1;
export const PAGE_NUMBER_MAX = 604;
export const SURAH_SLUG_MAX_LENGTH = 64;
export const AYAH_KEY_SEPARATOR = ":";

export const QURAN_FAILURE_REASONS = [
  "INVALID_IDENTIFIER",
  "INVALID_ROUTE_INPUT",
  "CONTENT_UNAVAILABLE",
  "MISSING_APPROVED_CONTENT",
  "UNSUPPORTED_REQUEST",
] as const;

export type QuranFailureReason = (typeof QURAN_FAILURE_REASONS)[number];

export type QuranResult<T> =
  | { readonly ok: true; readonly data: T }
  | { readonly ok: false; readonly reason: QuranFailureReason; readonly message: string };

export function quranSuccess<T>(data: T): QuranResult<T> {
  return { ok: true, data };
}

export function quranFailure<T = never>(reason: QuranFailureReason, message: string): QuranResult<T> {
  return { ok: false, reason, message };
}
