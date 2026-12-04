import type { AyahRouteInput, JuzNumber, PageNumber, SurahReference } from "./validators";
import { ayahRouteInputSchema, juzNumberSchema, pageNumberSchema, surahReferenceSchema } from "./validators";

const QURAN_ROOT = "/quran";
const SURAH_SEGMENT = "surah";
const JUZ_SEGMENT = "juz";
const PAGE_SEGMENT = "page";

export function quranHubPath(): "/quran" {
  return QURAN_ROOT;
}

export function quranSurahPath(surah: SurahReference): string {
  const parsed = surahReferenceSchema.parse(surah);
  return `${QURAN_ROOT}/${SURAH_SEGMENT}/${encodeURIComponent(parsed.slug)}`;
}

export function quranAyahPath(input: AyahRouteInput): string {
  const parsed = ayahRouteInputSchema.parse(input);
  return `${quranSurahPath(parsed.surah)}/${encodeURIComponent(String(parsed.ayahNumber))}`;
}

export function quranJuzPath(juzNumber: JuzNumber): string {
  const parsed = juzNumberSchema.parse(juzNumber);
  return `${QURAN_ROOT}/${JUZ_SEGMENT}/${encodeURIComponent(String(parsed))}`;
}

export function quranPagePath(pageNumber: PageNumber): string {
  const parsed = pageNumberSchema.parse(pageNumber);
  return `${QURAN_ROOT}/${PAGE_SEGMENT}/${encodeURIComponent(String(parsed))}`;
}
