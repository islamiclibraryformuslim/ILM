import type { Metadata } from "next";
import { QuranReader } from "@/components/quran/QuranReader";
import { QuranUnavailable } from "@/components/quran/QuranUnavailable";
import { quranSurahPath } from "@/modules/quran/routes";
import { getAyahReaderByRoute, getQuranNavigationIndex } from "@/server/services/quran-reader.service";

type AyahRouteProps = {
  params: Promise<{ slug: string; ayahNumber: string }>;
};

export async function generateMetadata({ params }: AyahRouteProps): Promise<Metadata> {
  const { slug, ayahNumber } = await params;
  const result = getAyahReaderByRoute(slug, ayahNumber);

  if (!result.ok) {
    return {
      title: "Ayah unavailable",
      description: "This ayah route does not map to the validated Quran dataset.",
    };
  }

  return {
    title: `${result.data.surah.nameArabic} ${result.data.ayah.reference.ayahNumber}`,
    description: `Ayah ${result.data.ayah.reference.ayahNumber} of surah ${result.data.surah.number} from the validated Uthmani dataset.`,
  };
}

export default async function QuranAyahRoutePage({ params }: AyahRouteProps) {
  const { slug, ayahNumber } = await params;
  const result = getAyahReaderByRoute(slug, ayahNumber);

  if (!result.ok) {
    return (
      <QuranUnavailable
        eyebrow="Quran reader"
        title="Ayah unavailable"
        description="This ayah route does not map to the validated Quran dataset."
        breadcrumbs={[
          { label: "Categories", href: "/categories" },
          { label: "Quran", href: "/quran" },
          { label: "Surah", href: "/quran" },
          { label: "Ayah" },
        ]}
        stateTitle="Ayah content is unavailable"
        stateDescription="Choose a surah from the Quran library, then open an ayah from the reader."
      />
    );
  }

  const { surah, surahs, ayah, previousAyahNumber, nextAyahNumber, provenance } = result.data;
  const navigationResult = getQuranNavigationIndex();
  const navigation = navigationResult.ok ? navigationResult.data : null;
  const navigationError = navigationResult.ok ? null : navigationResult.message;

  return (
    <QuranReader
      surah={surah}
      surahs={surahs}
      ayahs={[ayah]}
      provenance={provenance}
      navigation={navigation}
      navigationError={navigationError}
      selectedAyahNumber={ayah.reference.ayahNumber}
      previousAyahNumber={previousAyahNumber}
      nextAyahNumber={nextAyahNumber}
      breadcrumbs={[
        { label: "Categories", href: "/categories" },
        { label: "Quran", href: "/quran" },
        { label: surah.nameArabic, href: quranSurahPath({ number: surah.number, slug: surah.slug }) },
        { label: `Ayah ${ayah.reference.ayahNumber}` },
      ]}
    />
  );
}
