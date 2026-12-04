export const HADITH_FAILURE_REASONS = [
  "INVALID_IDENTIFIER",
  "INVALID_ROUTE_INPUT",
  "CONTENT_UNAVAILABLE",
  "UNSUPPORTED_REQUEST",
] as const;

export type HadithFailureReason = (typeof HADITH_FAILURE_REASONS)[number];

export type HadithResult<T> =
  | { readonly ok: true; readonly data: T }
  | { readonly ok: false; readonly reason: HadithFailureReason; readonly message: string };

export function hadithSuccess<T>(data: T): HadithResult<T> {
  return { ok: true, data };
}

export function hadithFailure<T = never>(reason: HadithFailureReason, message: string): HadithResult<T> {
  return { ok: false, reason, message };
}
