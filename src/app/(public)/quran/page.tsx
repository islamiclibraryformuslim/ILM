import type { Metadata } from "next";
import { QuranContinueReadingCard } from "@/components/quran/QuranContinueReadingCard";
import { QuranLandingHero } from "@/components/quran/QuranLandingHero";
import { QuranNavigationSelector } from "@/components/quran/QuranNavigationSelector";
import { QuranProvenance } from "@/components/quran/QuranProvenance";
import { QuranQuickNav } from "@/components/quran/QuranQuickNav";
import { QuranSurahBrowser } from "@/components/quran/QuranSurahBrowser";
import { QuranUnavailable } from "@/components/quran/QuranUnavailable";
import { getQuranNavigationIndex, getQuranOverview } from "@/server/services/quran-reader.service";

export const metadata: Metadata = {
  title: "The Quran",
  description: "Read the validated Tanzil Uthmani Arabic Quran with surah navigation and source provenance.",
};

export default function QuranPage() {
  const result = getQuranOverview();
  const navigationResult = getQuranNavigationIndex();

  if (!result.ok) {
    return (
      <QuranUnavailable
        eyebrow="Quran reader"
        title="The Quran"
        description="The validated Quran dataset could not be loaded for this reader."
        breadcrumbs={[{ label: "Categories", href: "/categories" }, { label: "Quran" }]}
        stateTitle="The Quran reader is unavailable"
        stateDescription="No Quran text is displayed because the validated dataset could not be loaded."
      />
    );
  }

  const navigation = navigationResult.ok ? navigationResult.data : null;
  const navigationError = navigationResult.ok ? null : navigationResult.message;

  return (
    <div className="bg-brand-ivory py-300" data-quran-content>
      <div className="mx-auto w-full max-w-[1600px] space-y-300 px-200">
        <QuranLandingHero />
        <QuranContinueReadingCard surahs={result.data.surahs} />
        <QuranQuickNav />
        <QuranSurahBrowser surahs={result.data.surahs} />

        <section id="quran-navigation" aria-label="Navigate the Quran" className="scroll-mt-900">
          <QuranNavigationSelector
            surahs={result.data.surahs}
            navigation={navigation}
            navigationError={navigationError}
            placement="hub"
          />
        </section>

        <div className="max-w-[560px]">
          <QuranProvenance provenance={result.data.provenance} />
        </div>
      </div>
    </div>
  );
}
