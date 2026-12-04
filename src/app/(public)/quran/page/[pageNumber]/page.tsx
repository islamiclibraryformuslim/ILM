import type { Metadata } from "next";
import { QuranUnavailable } from "@/components/quran/QuranUnavailable";
import { pageNumberParamSchema } from "@/modules/quran/validators";

export const metadata: Metadata = {
  title: "Page unavailable",
  description: "Mushaf page boundaries are not present in the prepared Quran navigation data.",
};

export default async function QuranPageRoutePage({ params }: { params: Promise<{ pageNumber: string }> }) {
  const { pageNumber } = await params;
  const parsed = pageNumberParamSchema.safeParse(pageNumber);
  const label = parsed.success ? `Page ${parsed.data}` : "Page";

  return (
    <QuranUnavailable
      eyebrow="Quran reader"
      title="Page route"
      description="The prepared Quran data does not include a verified Madinah Mushaf page-to-ayah mapping."
      breadcrumbs={[
        { label: "Categories", href: "/categories" },
        { label: "Quran", href: "/quran" },
        { label },
      ]}
      stateTitle="Page content is unavailable"
      stateDescription={
        parsed.success
          ? `Page ${parsed.data} has no verified mapping in the prepared Quran data. No page boundary is inferred.`
          : "This page number is not valid. Page numbers must be between 1 and 604."
      }
    />
  );
}
