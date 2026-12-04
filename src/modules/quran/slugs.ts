import { surahNumberSchema, surahSlugSchema, type SurahNumber, type SurahSlug } from "./validators";

const surahSlugPrefix = "surah-";

export function createSurahSlug(number: SurahNumber): SurahSlug {
  const parsedNumber = surahNumberSchema.parse(number);
  return surahSlugSchema.parse(`${surahSlugPrefix}${parsedNumber}`);
}

export function readSurahNumberFromSlug(slug: string): SurahNumber | null {
  const parsedSlug = surahSlugSchema.safeParse(slug);
  if (!parsedSlug.success || !parsedSlug.data.startsWith(surahSlugPrefix)) {
    return null;
  }

  const suffix = parsedSlug.data.slice(surahSlugPrefix.length);
  if (!/^[1-9][0-9]*$/.test(suffix)) {
    return null;
  }

  const parsedNumber = surahNumberSchema.safeParse(Number(suffix));
  return parsedNumber.success ? parsedNumber.data : null;
}
