import type { Metadata } from "next";
import { QuranReader } from "@/components/quran/QuranReader";
import { QuranUnavailable } from "@/components/quran/QuranUnavailable";
import { getQuranNavigationIndex, getSurahReaderBySlug } from "@/server/services/quran-reader.service";

type SurahRouteProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: SurahRouteProps): Promise<Metadata> {
  const { slug } = await params;
  const result = getSurahReaderBySlug(slug);

  if (!result.ok) {
    return {
      title: "Surah unavailable",
      description: "This surah route does not map to the validated Quran dataset.",
    };
  }

  return {
    title: `${result.data.surah.nameArabic}`,
    description: `Read surah ${result.data.surah.number} with ${result.data.surah.ayahCount} ayahs from the validated Uthmani dataset.`,
  };
}

export default async function QuranSurahRoutePage({ params }: SurahRouteProps) {
  const { slug } = await params;
  const result = getSurahReaderBySlug(slug);

  if (!result.ok) {
    return (
      <QuranUnavailable
        eyebrow="Quran reader"
        title="Surah unavailable"
        description="This surah route does not map to the validated Quran dataset."
        breadcrumbs={[{ label: "Categories", href: "/categories" }, { label: "Quran", href: "/quran" }, { label: "Surah" }]}
        stateTitle="Surah content is unavailable"
        stateDescription="Choose a surah from the Quran library to open validated Arabic text."
      />
    );
  }

  const { surah, surahs, ayahs, provenance } = result.data;
  const navigationResult = getQuranNavigationIndex();
  const navigation = navigationResult.ok ? navigationResult.data : null;
  const navigationError = navigationResult.ok ? null : navigationResult.message;

  return (
    <QuranReader
      surah={surah}
      surahs={surahs}
      ayahs={ayahs}
      provenance={provenance}
      navigation={navigation}
      navigationError={navigationError}
      breadcrumbs={[
        { label: "Categories", href: "/categories" },
        { label: "Quran", href: "/quran" },
        { label: surah.nameArabic },
      ]}
    />
  );
}
