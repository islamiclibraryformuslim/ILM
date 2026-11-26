import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { MODULE_ICON_PATHS, MODULE_ICON_STROKE_WIDTH, MODULE_ICON_VIEWBOX } from "@/lib/product/module-icons";
import { MODULE_SLUGS } from "@/modules/navigation/catalog";

const root = new URL("../../", import.meta.url);

function source(relativePath: string) {
  return readFileSync(fileURLToPath(new URL(relativePath, root)), "utf8");
}

describe("product visual assets", () => {
  it("defines one 24px line-icon family for every real module", () => {
    expect(MODULE_ICON_VIEWBOX).toBe("0 0 24 24");
    expect(MODULE_ICON_STROKE_WIDTH).toBe(1.75);
    expect(Object.keys(MODULE_ICON_PATHS)).toEqual([...MODULE_SLUGS]);

    for (const slug of MODULE_SLUGS) {
      const paths = MODULE_ICON_PATHS[slug];
      expect(paths.length, slug).toBeGreaterThanOrEqual(3);
      for (const path of paths) {
        expect(path.startsWith("M"), `${slug}: ${path}`).toBe(true);
      }
    }
  });

  it("uses token colors and decorative SVG semantics in product components", () => {
    const moduleIcon = source("src/components/product/ModuleIcon.tsx");
    const stateIllustration = source("src/components/product/StateIllustration.tsx");

    for (const component of [moduleIcon, stateIllustration]) {
      expect(component).toContain('aria-hidden="true"');
      expect(component).toContain('focusable="false"');
      expect(component).not.toContain("#");
      expect(component).not.toContain("gradient");
      expect(component).not.toContain("filter");
    }

    expect(stateIllustration).toContain('StateIllustrationVariant = "search" | "no-results"');
    expect(stateIllustration).toContain("data-state-illustration={variant}");
    expect(moduleIcon).toContain("data-module-icon={slug}");
    expect(moduleIcon).toContain("currentColor");
  });

  it("integrates the icon system into navigation and content surfaces", () => {
    for (const relativePath of [
      "src/components/content/ModuleGrid.tsx",
      "src/components/content/ModulePage.tsx",
      "src/app/(public)/search/page.tsx",
    ]) {
      expect(source(relativePath), relativePath).toContain("<ModuleIcon");
    }

    expect(source("src/components/layout/GlobalNavigation.tsx")).toContain("<HomeIcon");
  });

  it("integrates only the two real search-state illustrations", () => {
    const searchPage = source("src/app/(public)/search/page.tsx");
    expect(searchPage).toContain('illustration="search"');
    expect(searchPage).toContain('illustration="no-results"');
    expect(source("src/components/ui/StatePanel.tsx")).toContain("<StateIllustration");
  });
});
