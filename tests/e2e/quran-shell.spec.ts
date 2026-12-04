import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { expect, test, type Page } from "@playwright/test";

type DatasetAyah = {
  surahNumber: number;
  ayahNumber: number;
  surahNameArabic: string;
  arabicText: string;
  bismillahText: string | null;
};

const dataset = JSON.parse(
  readFileSync(resolve(process.cwd(), "data/quran/quran-uthmani-v1.1.json"), "utf8"),
) as { ayahs: DatasetAyah[] };

function firstAyahOfSurah(surahNumber: number): DatasetAyah {
  const ayah = dataset.ayahs.find((candidate) => candidate.surahNumber === surahNumber && candidate.ayahNumber === 1);
  if (!ayah) {
    throw new Error(`Missing surah ${surahNumber} ayah 1 in dataset`);
  }
  return ayah;
}

async function gotoWithHydration(page: Page, url: string) {
  await page.goto(url);
  await page.waitForLoadState("networkidle");
}

test("quran hub renders the validated surah library", async ({ page }) => {
  await gotoWithHydration(page, "/quran");

  await expect(page.getByRole("heading", { level: 1 })).toContainText("Al-Quran");
  await expect(page.locator("[data-quran-content]")).toBeVisible();
  await expect(page.locator("[data-quran-surah]")).toHaveCount(114);
  await expect(page.getByLabel("Search by name or number")).toBeVisible();
  await expect(page.getByRole("tab")).toHaveCount(4);
  await expect(page.getByRole("main")).toHaveCount(1);
});

test("quran hub uses a compact emerald landing hero", async ({ page }) => {
  await gotoWithHydration(page, "/quran");

  const hero = page.locator("[data-quran-hero]");
  await expect(hero).toBeVisible();
  await expect(hero).toHaveCSS("background-color", "rgb(18, 60, 50)");
  await expect(page.locator("[data-quran-progress]")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Surah directory" })).toBeVisible();

  const viewportWidth = page.viewportSize()?.width ?? 390;
  const maxHeight = viewportWidth >= 1024 ? 380 : viewportWidth >= 768 ? 380 : 580;
  const heroHeight = await hero.evaluate((element) => Math.round(element.getBoundingClientRect().height));
  expect(heroHeight, "compact hero height").toBeLessThanOrEqual(maxHeight);
});

test("quran surah reader renders actual Arabic dataset text with RTL layout", async ({ page }) => {
  const ayah = firstAyahOfSurah(1);
  await gotoWithHydration(page, "/quran/surah/surah-1");

  await expect(page.getByRole("heading", { level: 1 })).toContainText(ayah.surahNameArabic);
  await expect(page.locator("[data-quran-content]")).toBeVisible();
  await expect(page.locator("[data-quran-ayah]")).toHaveCount(7);
  await expect(page.locator("[dir='rtl'][data-quran-ayah-list]")).toBeVisible();
  await expect(page.locator("[data-quran-ayah='1']")).toContainText(ayah.arabicText);
  await expect(page.locator("[data-quran-bismillah]")).toHaveCount(0);
});

test("quran reader preserves the separate bismillah field", async ({ page }) => {
  const ayah = firstAyahOfSurah(2);
  await gotoWithHydration(page, "/quran/surah/surah-2");

  await expect(page.locator("[data-quran-bismillah]")).toHaveCount(1);
  await expect(page.locator("[data-quran-bismillah]")).toHaveText(ayah.bismillahText ?? "");
  await expect(page.locator("[data-quran-ayah='1']")).toContainText(ayah.arabicText);
});

test("quran navigation selector switches between all four modes", async ({ page }) => {
  await gotoWithHydration(page, "/quran");

  const selector = page.locator("[data-quran-navigation]");
  await expect(selector).toHaveAttribute("data-quran-navigation-mode", "surah");
  await expect(page.getByRole("tab", { name: /^Surah/ })).toHaveAttribute("aria-selected", "true");

  await page.getByRole("tab", { name: /^Verse/ }).click();
  await expect(selector).toHaveAttribute("data-quran-navigation-mode", "verse");
  await expect(page.getByLabel("Ayah number")).toBeVisible();

  await page.getByRole("tab", { name: /^Juz/ }).click();
  await expect(selector).toHaveAttribute("data-quran-navigation-mode", "juz");
  await expect(page.locator("[data-quran-juz]")).toHaveCount(30);

  await page.getByRole("tab", { name: /^Page/ }).click();
  await expect(selector).toHaveAttribute("data-quran-navigation-mode", "page");
  await expect(page.locator("[data-quran-page]")).toHaveCount(604);

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
  );
  expect(overflow, "horizontal overflow on page mode").toBe(false);
});

test("quran navigation tabs support keyboard switching", async ({ page }) => {
  await gotoWithHydration(page, "/quran");

  const surahTab = page.getByRole("tab", { name: /^Surah/ });
  const verseTab = page.getByRole("tab", { name: /^Verse/ });
  const pageTab = page.getByRole("tab", { name: /^Page/ });

  await surahTab.focus();
  await page.keyboard.press("ArrowRight");
  await expect(verseTab).toHaveAttribute("aria-selected", "true");
  await expect(verseTab).toBeFocused();

  await page.keyboard.press("End");
  await expect(pageTab).toHaveAttribute("aria-selected", "true");
  await expect(pageTab).toBeFocused();

  await page.keyboard.press("Home");
  await expect(surahTab).toHaveAttribute("aria-selected", "true");
  await expect(surahTab).toBeFocused();
});

test("quran surah search filters and opens the selected surah", async ({ page }) => {
  await gotoWithHydration(page, "/quran");

  await page.getByLabel("Search the surah directory").fill(firstAyahOfSurah(2).surahNameArabic);
  await expect(page.locator("[data-quran-surah]")).toHaveCount(1);
  await expect(page.locator('[data-quran-surah="2"]')).toBeVisible();

  await page.locator('[data-quran-surah="2"]').click();
  await expect(page).toHaveURL(/\/quran\/surah\/surah-2$/, { timeout: 15000 });
});

test("quran verse navigation validates ayah ranges and opens valid ayahs", async ({ page }) => {
  await gotoWithHydration(page, "/quran");
  await page.getByRole("tab", { name: /^Verse/ }).click();

  await page.locator('[data-quran-verse-surah="1"]').click();
  await page.getByLabel("Ayah number").fill("999");
  await page.getByRole("button", { name: "Go to verse" }).click();
  await expect(page.locator("#quran-verse-validation")).toContainText("between 1 and 7");
  await expect(page).toHaveURL(/\/quran$/);

  await page.locator('[data-quran-verse-surah="2"]').click();
  await page.getByLabel("Ayah number").fill("255");
  await page.getByRole("button", { name: "Go to verse" }).click();
  await expect(page).toHaveURL(/\/quran\/surah\/surah-2\/255$/, { timeout: 15000 });
});

test("quran juz and page modes remain unavailable without verified boundaries", async ({ page }) => {
  await gotoWithHydration(page, "/quran");

  await page.getByRole("tab", { name: /^Juz/ }).click();
  await expect(page.locator("[data-quran-juz]")).toHaveCount(30);
  await expect(page.locator('[data-quran-juz="1"]')).toContainText("Unavailable");
  await expect(page.locator('[data-quran-juz-list] a')).toHaveCount(0);
  await page.getByLabel("Search juz by number").fill("30");
  await expect(page.locator("[data-quran-juz]")).toHaveCount(1);

  await page.getByRole("tab", { name: /^Page/ }).click();
  await expect(page.locator("[data-quran-page]")).toHaveCount(604);
  await expect(page.locator('[data-quran-page="1"]')).toContainText("Unavailable");
  await expect(page.locator('[data-quran-page-list] a')).toHaveCount(0);
  await page.getByLabel("Search pages by number").fill("604");
  await expect(page.locator("[data-quran-page]")).toHaveCount(1);
});

test("quran reader navigation opens a surah and preserves adjacent surah links", async ({ page }) => {
  await gotoWithHydration(page, "/quran/surah/surah-1");

  await expect(page.locator("[data-quran-navigation]")).toHaveAttribute("data-quran-navigation-mode", "surah");
  await page.locator('[data-quran-surah="2"]').click();
  await expect(page).toHaveURL(/\/quran\/surah\/surah-2$/, { timeout: 15000 });

  await page.getByRole("link", { name: "Next surah" }).first().click();
  await expect(page).toHaveURL(/\/quran\/surah\/surah-3$/, { timeout: 15000 });
});

test("quran ayah route renders one ayah and adjacent ayah navigation", async ({ page }) => {
  const ayah = dataset.ayahs.find((candidate) => candidate.surahNumber === 2 && candidate.ayahNumber === 255);
  expect(ayah).toBeDefined();

  await gotoWithHydration(page, "/quran/surah/surah-2/255");

  await expect(page.locator("[data-quran-ayah]")).toHaveCount(1);
  await expect(page.locator("[data-quran-ayah='255']")).toContainText(ayah?.arabicText ?? "");
  await expect(page.getByRole("link", { name: "Previous ayah" })).toBeVisible();
  await page.getByRole("link", { name: "Next ayah" }).click();
  await expect(page).toHaveURL(/\/quran\/surah\/surah-2\/256$/);
});

test("quran bookmarks and reading progress persist on this device", async ({ page }) => {
  await gotoWithHydration(page, "/quran/surah/surah-1");

  const bookmark = page.locator('[data-quran-bookmark="ilm:quran:bookmark:surah:1"]');
  await bookmark.click();
  await expect(bookmark).toHaveAttribute("aria-pressed", "true");
  await page.reload();
  await page.waitForLoadState("networkidle");
  await expect(bookmark).toHaveAttribute("aria-pressed", "true");

  await gotoWithHydration(page, "/quran");
  await expect(page.locator("[data-quran-progress]")).toContainText("Surah 1");
  await expect(page.getByRole("link", { name: "Continue reading" })).toBeVisible();
});

test("quran invalid and unsupported routes stay truthfully unavailable", async ({ page }) => {
  test.slow();
  for (const path of [
    "/quran/surah/!!invalid-route!!",
    "/quran/surah/sample/1",
    "/quran/surah/surah-1/not-a-number",
    "/quran/surah/surah-1/999",
    "/quran/juz/1",
    "/quran/juz/not-a-number",
    "/quran/page/1",
    "/quran/page/605",
    "/quran/page/not-a-number",
  ]) {
    await gotoWithHydration(page, path);

    await expect(page.getByRole("region", { name: "Quran content unavailable" })).toBeVisible();
    await expect(page.locator("[data-quran-content]")).toHaveCount(0);
    const unavailableText = await page.locator('[data-quran-route-state="unavailable"]').innerText();
    expect(unavailableText).not.toMatch(/[\u0600-\u06FF]/);
  }
});

test("quran routes have no horizontal overflow", async ({ page }) => {
  test.slow();
  for (const path of [
    "/quran",
    "/quran/surah/surah-1",
    "/quran/surah/surah-2/255",
    "/quran/juz/1",
    "/quran/page/1",
  ]) {
    await gotoWithHydration(page, path);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    );
    expect(overflow, `horizontal overflow at ${path}`).toBe(false);
  }
});
