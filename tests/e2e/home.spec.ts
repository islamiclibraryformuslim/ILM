import { expect, test, type Page } from "@playwright/test";

async function gotoWithHydration(page: Page, url: string) {
  await page.goto(url);
  await page.waitForLoadState("networkidle");
}

test("homepage presents the immersive discovery structure", async ({ page }) => {
  await gotoWithHydration(page, "/");

  const heading = page.getByRole("heading", { level: 1 });
  await expect(heading).toContainText("Knowledge that");
  await expect(heading).toContainText("illuminates life.");
  await expect(page.getByRole("link", { name: "Start learning" })).toBeVisible();

  if ((page.viewportSize()?.width ?? 1440) >= 1024) {
    const navigation = page.getByRole("navigation", { name: "Primary navigation" });
    for (const name of ["Home", "Quran", "Hadith", "Teachings", "Daily Life", "Categories"]) {
      await expect(navigation.getByRole("link", { name, exact: true })).toBeVisible();
    }
    await expect(navigation.getByRole("link", { name: "More", exact: true })).toHaveCount(0);
  } else {
    await expect(page.getByRole("button", { name: "Open navigation" })).toBeVisible();
  }

  const library = page.getByRole("region", { name: "A quieter way to learn." });
  await expect(library).toBeVisible();

  for (const name of ["Quran", "Hadith", "Teachings", "Daily Life", "Duas", "Seerah"]) {
    await expect(library.getByRole("link", { name: new RegExp(name) })).toBeVisible();
  }

  await expect(page.getByRole("heading", { name: "Rooted in knowledge" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Privacy policy" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Terms of use" })).toBeVisible();
});

test("quran route clearly identifies validated content", async ({ page }) => {
  await gotoWithHydration(page, "/quran");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Al-Quran");
  await expect(page.getByRole("region", { name: "Browse the Quran" })).toBeVisible();
  await expect(page.locator("[data-quran-content]")).toBeVisible();
  await expect(page.getByLabel("Demonstration content notice")).toHaveCount(0);
});

test("language selection updates document language and direction", async ({ page }) => {
  const cases = [
    { code: "EN", lang: "en", dir: "ltr" },
    { code: "AR", lang: "ar", dir: "rtl" },
    { code: "UR", lang: "ur", dir: "rtl" },
    { code: "HI", lang: "hi", dir: "ltr" },
    { code: "UR_RO", lang: "ur-Latn", dir: "ltr" },
  ];

  for (const item of cases) {
    await gotoWithHydration(page, `/?lang=${item.code}`);
    await expect(page.locator("html")).toHaveAttribute("lang", item.lang);
    await expect(page.locator("html")).toHaveAttribute("dir", item.dir);
  }
});

test("branded 404 returns to the library", async ({ page }) => {
  await gotoWithHydration(page, "/this-page-does-not-exist");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("This page is not in the library");
  await expect(page.getByRole("link", { name: "Return home" })).toBeVisible();
});

test("global navigation uses the approved destinations and active route", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await gotoWithHydration(page, "/quran");

  const navigation = page.getByRole("navigation", { name: "Primary navigation" });
  for (const name of ["Home", "Quran", "Hadith", "Teachings", "Daily Life", "Categories"]) {
    await expect(navigation.getByRole("link", { name, exact: true })).toBeVisible();
  }
  await expect(navigation.getByRole("link", { name: "More", exact: true })).toHaveCount(0);
  await expect(navigation.getByRole("link", { name: "Quran", exact: true })).toHaveAttribute("aria-current", "page");

  await gotoWithHydration(page, "/categories");
  await expect(navigation.getByRole("link", { name: "Categories", exact: true })).toHaveAttribute("aria-current", "page");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Find a path through the library.");

  await gotoWithHydration(page, "/dua");
  await expect(navigation.getByRole("link", { name: "Categories", exact: true })).toHaveAttribute("aria-current", "page");
});

test.describe("390px viewport", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("homepage has no horizontal overflow and shows the primary action early", async ({ page }) => {
    await gotoWithHydration(page, "/");
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
    expect(overflow).toBe(false);

    const cta = page.getByRole("link", { name: "Start learning" }).first();
    await expect(cta).toBeVisible();
    const box = await cta.boundingBox();
    expect(box?.y).toBeLessThan(844);
  });

  test("navigation panel supports keyboard close and focus return", async ({ page }) => {
    await gotoWithHydration(page, "/");
    const openButton = page.getByRole("button", { name: "Open navigation" });
    await openButton.click();
    await expect(page.getByRole("button", { name: "Close navigation" })).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(openButton).toBeFocused();
  });
});
