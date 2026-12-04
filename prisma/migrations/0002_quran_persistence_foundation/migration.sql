CREATE TYPE "QuranEditionKind" AS ENUM ('SOURCE', 'TRANSLATION', 'STRUCTURAL');

ALTER TYPE "ContentType" ADD VALUE 'QURAN_EDITION';

CREATE TABLE "quran_editions" (
    "id" UUID NOT NULL,
    "kind" "QuranEditionKind" NOT NULL,
    "label" VARCHAR(160) NOT NULL,
    "languageCode" VARCHAR(35) NOT NULL,
    "versionLabel" VARCHAR(80),
    "attribution" VARCHAR(1000),
    "artifactReference" VARCHAR(2048) NOT NULL,
    "artifactChecksum" VARCHAR(128) NOT NULL,
    "fetchedAt" TIMESTAMPTZ(6) NOT NULL,
    "sourceId" UUID NOT NULL,
    "licenseId" UUID NOT NULL,
    "contentItemId" UUID NOT NULL,
    "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "quran_editions_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "quran_surahs" (
    "id" UUID NOT NULL,
    "metadataEditionId" UUID NOT NULL,
    "number" INTEGER NOT NULL,
    "slug" VARCHAR(64) NOT NULL,
    "name" VARCHAR(160) NOT NULL,
    "nameArabic" VARCHAR(160),
    "ayahCount" BIGINT,
    "revelationOrder" INTEGER,
    "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "quran_surahs_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "quran_ayahs" (
    "id" UUID NOT NULL,
    "surahId" UUID NOT NULL,
    "ayahNumber" BIGINT NOT NULL,
    "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "quran_ayahs_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "quran_ayah_texts" (
    "id" UUID NOT NULL,
    "ayahId" UUID NOT NULL,
    "editionId" UUID NOT NULL,
    "contentItemId" UUID NOT NULL,
    "text" TEXT NOT NULL,
    "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "quran_ayah_texts_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "quran_juz_boundaries" (
    "id" UUID NOT NULL,
    "editionId" UUID NOT NULL,
    "juzNumber" INTEGER NOT NULL,
    "startAyahId" UUID NOT NULL,
    "endAyahId" UUID NOT NULL,
    "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "quran_juz_boundaries_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "quran_editions_artifactReference_artifactChecksum_key" ON "quran_editions"("artifactReference", "artifactChecksum");

CREATE UNIQUE INDEX "quran_editions_contentItemId_key" ON "quran_editions"("contentItemId");

CREATE INDEX "quran_editions_kind_idx" ON "quran_editions"("kind");

CREATE INDEX "quran_editions_sourceId_idx" ON "quran_editions"("sourceId");

CREATE INDEX "quran_editions_licenseId_idx" ON "quran_editions"("licenseId");

CREATE UNIQUE INDEX "quran_surahs_number_key" ON "quran_surahs"("number");

CREATE UNIQUE INDEX "quran_surahs_slug_key" ON "quran_surahs"("slug");

CREATE INDEX "quran_surahs_metadataEditionId_idx" ON "quran_surahs"("metadataEditionId");

CREATE UNIQUE INDEX "quran_ayahs_surahId_ayahNumber_key" ON "quran_ayahs"("surahId", "ayahNumber");

CREATE UNIQUE INDEX "quran_ayah_texts_ayahId_editionId_key" ON "quran_ayah_texts"("ayahId", "editionId");

CREATE UNIQUE INDEX "quran_ayah_texts_contentItemId_key" ON "quran_ayah_texts"("contentItemId");

CREATE INDEX "quran_ayah_texts_editionId_idx" ON "quran_ayah_texts"("editionId");

CREATE UNIQUE INDEX "quran_juz_boundaries_editionId_juzNumber_key" ON "quran_juz_boundaries"("editionId", "juzNumber");

CREATE INDEX "quran_juz_boundaries_startAyahId_idx" ON "quran_juz_boundaries"("startAyahId");

CREATE INDEX "quran_juz_boundaries_endAyahId_idx" ON "quran_juz_boundaries"("endAyahId");

ALTER TABLE "quran_editions" ADD CONSTRAINT "quran_editions_sourceId_fkey" FOREIGN KEY ("sourceId") REFERENCES "sources"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "quran_editions" ADD CONSTRAINT "quran_editions_licenseId_fkey" FOREIGN KEY ("licenseId") REFERENCES "licenses"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "quran_editions" ADD CONSTRAINT "quran_editions_contentItemId_fkey" FOREIGN KEY ("contentItemId") REFERENCES "content_items"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "quran_surahs" ADD CONSTRAINT "quran_surahs_metadataEditionId_fkey" FOREIGN KEY ("metadataEditionId") REFERENCES "quran_editions"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "quran_ayahs" ADD CONSTRAINT "quran_ayahs_surahId_fkey" FOREIGN KEY ("surahId") REFERENCES "quran_surahs"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "quran_ayah_texts" ADD CONSTRAINT "quran_ayah_texts_ayahId_fkey" FOREIGN KEY ("ayahId") REFERENCES "quran_ayahs"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "quran_ayah_texts" ADD CONSTRAINT "quran_ayah_texts_editionId_fkey" FOREIGN KEY ("editionId") REFERENCES "quran_editions"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "quran_ayah_texts" ADD CONSTRAINT "quran_ayah_texts_contentItemId_fkey" FOREIGN KEY ("contentItemId") REFERENCES "content_items"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "quran_juz_boundaries" ADD CONSTRAINT "quran_juz_boundaries_editionId_fkey" FOREIGN KEY ("editionId") REFERENCES "quran_editions"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "quran_juz_boundaries" ADD CONSTRAINT "quran_juz_boundaries_startAyahId_fkey" FOREIGN KEY ("startAyahId") REFERENCES "quran_ayahs"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "quran_juz_boundaries" ADD CONSTRAINT "quran_juz_boundaries_endAyahId_fkey" FOREIGN KEY ("endAyahId") REFERENCES "quran_ayahs"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
