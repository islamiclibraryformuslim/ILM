import type { Metadata } from "next";
import { QuranUnavailable } from "@/components/quran/QuranUnavailable";
import { juzNumberParamSchema } from "@/modules/quran/validators";

export const metadata: Metadata = {
  title: "Juz unavailable",
  description: "Juz boundaries are not present in the validated Quran staging dataset.",
};

export default async function QuranJuzRoutePage({ params }: { params: Promise<{ juzNumber: string }> }) {
  const { juzNumber } = await params;
  const parsed = juzNumberParamSchema.safeParse(juzNumber);
  const label = parsed.success ? `Juz ${parsed.data}` : "Juz";

  return (
    <QuranUnavailable
      eyebrow="Quran reader"
      title="Juz route"
      description="The validated dataset contains surah and ayah structure only. It does not include verified juz boundaries."
      breadcrumbs={[{ label: "Categories", href: "/categories" }, { label: "Quran", href: "/quran" }, { label }]}
      stateTitle="Juz content is unavailable"
      stateDescription={
        parsed.success
          ? `Juz ${parsed.data} has no verified boundary in the prepared Quran data. No boundary is inferred.`
          : "This juz number is not valid. Juz numbers must be between 1 and 30."
      }
    />
  );
}
