import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { expect, test, type Page } from "@playwright/test";

interface HadithRecord {
  id: string;
  collectionSlug: string;
  translation: { text: string };
  numbering: { sourceNumber: number; sourceReference: string };
}

const dataset = JSON.parse(
  readFileSync(resolve(process.cwd(), "data/hadith/collections/hadith-en-staged-v1.json"), "utf8"),
) as { hadiths: HadithRecord[] };
const firstHadith = dataset.hadiths[0];

async function gotoWithHydration(page: Page, url: string) {
  await page.goto(url);
  await page.waitForLoadState("networkidle");
}

test("hadith hub renders the staged collection library", async ({ page }) => {
  await gotoWithHydration(page, "/hadith");

  await expect(page.getByRole("heading", { level: 1 })).toContainText("Hadith Collections");
  await expect(page.locator("[data-hadith-status]")).toBeVisible();
  await expect(page.locator("[data-hadith-collection]")).toHaveCount(8);
  await expect(page.getByRole("main")).toHaveCount(1);

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
  );
  expect(overflow, "horizontal overflow on hadith hub").toBe(false);
});

test("hadith collection and book routes render dataset navigation", async ({ page }) => {
  await gotoWithHydration(page, "/hadith/collection/abu-dawud");

  await expect(page.getByRole("heading", { level: 1 })).toContainText("Abu Dawud");
  await expect(page.locator("[data-hadith-book]")).not.toHaveCount(0);
  await expect(page.locator("[data-hadith-item]")).not.toHaveCount(0);

  await gotoWithHydration(page, "/hadith/collection/abu-dawud/book/1");

  await expect(page.locator("[data-hadith-book-content]")).toBeVisible();
  await expect(page.locator("[data-hadith-item]")).not.toHaveCount(0);
});

test("hadith reader renders verbatim staged English text with LTR layout", async ({ page }) => {
  await gotoWithHydration(page, `/hadith/hadith/${firstHadith.id}`);

  await expect(page.locator("[data-hadith-reader]")).toBeVisible();
  await expect(page.locator("[data-hadith-text-direction='ltr']")).toBeVisible();
  await expect(page.locator("[data-hadith-text-direction='ltr']")).toContainText(
    firstHadith.translation.text.slice(0, 80),
  );
  await expect(page.getByText("Staged · not approved")).toBeVisible();
  await expect(page.getByText("Not established in supplied source").first()).toBeVisible();
});

test("hadith search filters by words, collection, and source number", async ({ page }) => {
  const query = encodeURIComponent("Mughirah ibn Shu’bah");
  await gotoWithHydration(
    page,
    `/hadith/search?q=${query}&collection=${firstHadith.collectionSlug}&number=${firstHadith.numbering.sourceNumber}`,
  );

  await expect(page.getByRole("search", { name: "Search staged Hadith narrations" })).toBeVisible();
  await expect(page.locator("[data-hadith-search-results] [data-hadith-item]")).not.toHaveCount(0);
  await expect(page.locator("[data-hadith-search-results]")).toContainText(
    firstHadith.numbering.sourceReference,
  );
});

test("hadith hub supports Urdu language selection with RTL inventory states", async ({ page }) => {
  await gotoWithHydration(page, "/hadith?lang=ur");

  await expect(page.locator("[data-hadith-language-switcher]")).toBeVisible();
  await expect(page.locator("[data-hadith-language='ur'][dir='rtl']").first()).toBeVisible();
  await expect(page.locator("[data-hadith-collection]")).toHaveCount(10);
  await expect(page.locator("[data-hadith-collection]").first()).toContainText("OCR required");
  await expect(page.getByText("0", { exact: true }).first()).toBeVisible();

  await page.locator("[data-hadith-language-option='en']").click();
  await page.waitForLoadState("networkidle");
  await expect(page.locator("[data-hadith-language='en'][dir='ltr']").first()).toBeVisible();
  await expect(page.locator("[data-hadith-collection]")).toHaveCount(8);
});

test("Urdu collection and volume routes disclose OCR requirements", async ({ page }) => {
  await gotoWithHydration(page, "/hadith/collection/sahih-bukhari-urdu?lang=ur");

  await expect(page.getByRole("heading", { level: 1 })).toContainText("Sahih Bukhari");
  await expect(page.locator("[data-hadith-book]").first()).toBeVisible();
  await expect(page.locator("[data-hadith-item]")).toHaveCount(0);

  await gotoWithHydration(page, "/hadith/collection/sahih-bukhari-urdu/book/1?lang=ur");

  await expect(page.locator("[data-hadith-book-content][dir='rtl']")).toBeVisible();
  await expect(page.getByText("This Urdu volume requires OCR")).toBeVisible();
  await expect(page.locator("[data-hadith-item]")).toHaveCount(0);
});

test("Urdu search and reader routes do not expose English narration text", async ({ page }) => {
  await gotoWithHydration(page, `/hadith/search?lang=ur&q=${encodeURIComponent("Mughirah ibn Shu’bah")}`);

  await expect(page.locator("[data-hadith-search][dir='rtl']")).toBeVisible();
  await expect(page.getByText("0 matching narrations")).toBeVisible();
  await expect(page.locator("[data-hadith-search-results] [data-hadith-item]")).toHaveCount(0);

  await gotoWithHydration(page, `/hadith/hadith/${firstHadith.id}?lang=ur`);

  await expect(page.locator("[data-hadith-route-state='unavailable']")).toBeVisible();
  await expect(page.getByText(/Urdu Hadith records are unavailable/)).toBeVisible();
});
