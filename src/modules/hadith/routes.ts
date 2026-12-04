import {
  hadithBookNumberSchema,
  hadithCollectionSlugSchema,
  hadithContentLanguageSchema,
  hadithIdSchema,
  type HadithBookNumber,
  type HadithCollectionSlug,
  type HadithContentLanguage,
  type HadithId,
} from "./validators";

const HADITH_ROOT = "/hadith";
const COLLECTION_SEGMENT = "collection";
const BOOK_SEGMENT = "book";
const HADITH_SEGMENT = "hadith";
const SEARCH_SEGMENT = "search";

export function hadithHubPath(): "/hadith" {
  return HADITH_ROOT;
}

export function hadithCollectionPath(slug: HadithCollectionSlug): string {
  const parsed = hadithCollectionSlugSchema.parse(slug);
  return `${HADITH_ROOT}/${COLLECTION_SEGMENT}/${encodeURIComponent(parsed)}`;
}

export function hadithBookPath(slug: HadithCollectionSlug, bookNumber: HadithBookNumber): string {
  const parsedSlug = hadithCollectionSlugSchema.parse(slug);
  const parsedNumber = hadithBookNumberSchema.parse(bookNumber);
  return `${hadithCollectionPath(parsedSlug)}/${BOOK_SEGMENT}/${encodeURIComponent(String(parsedNumber))}`;
}

export function hadithReaderPath(hadithId: HadithId): string {
  const parsed = hadithIdSchema.parse(hadithId);
  return `${HADITH_ROOT}/${HADITH_SEGMENT}/${encodeURIComponent(parsed)}`;
}

export function hadithSearchPath(): "/hadith/search" {
  return `${HADITH_ROOT}/${SEARCH_SEGMENT}`;
}

export function withHadithLanguage(path: string, languageInput: HadithContentLanguage): string {
  const language = hadithContentLanguageSchema.parse(languageInput);
  const separator = path.includes("?") ? "&" : "?";
  return language === "en" ? path : `${path}${separator}lang=${language}`;
}
