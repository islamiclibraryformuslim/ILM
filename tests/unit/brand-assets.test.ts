import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  ILM_MARK_BOOK_LEFT,
  ILM_MARK_BOOK_RIGHT,
  ILM_MARK_BOOK_SPINE,
  ILM_MARK_INNER,
  ILM_MARK_OUTER,
  ILM_MARK_SIDE_LEFT,
  ILM_MARK_SIDE_RIGHT,
  ILM_MARK_STAR,
} from "@/lib/brand/ilm-mark";

const root = new URL("../../", import.meta.url);

function asset(relativePath: string) {
  return fileURLToPath(new URL(relativePath, root));
}

function text(relativePath: string) {
  return readFileSync(asset(relativePath), "utf8");
}

function pngSize(relativePath: string) {
  const buffer = readFileSync(asset(relativePath));
  expect(buffer.subarray(1, 4).toString("ascii")).toBe("PNG");
  return { width: buffer.readUInt32BE(16), height: buffer.readUInt32BE(20) };
}

const canonicalPaths = [
  ILM_MARK_OUTER,
  ILM_MARK_SIDE_LEFT,
  ILM_MARK_SIDE_RIGHT,
  ILM_MARK_INNER,
  ILM_MARK_STAR,
  ILM_MARK_BOOK_LEFT,
  ILM_MARK_BOOK_RIGHT,
  ILM_MARK_BOOK_SPINE,
];

const svgMarkSources = [
  "src/app/icon.svg",
  "public/og-image.svg",
  "public/brand/logo/ilm-mark-light.svg",
  "public/brand/logo/ilm-mark-dark.svg",
  "public/brand/logo/ilm-mark-monochrome.svg",
  "public/brand/logo/ilm-logo-primary.svg",
  "public/brand/logo/ilm-lockup-horizontal-light.svg",
  "public/brand/logo/ilm-lockup-horizontal-dark.svg",
  "public/brand/logo/ilm-lockup-horizontal-monochrome.svg",
  "public/brand/logo/ilm-lockup-stacked-light.svg",
  "public/brand/logo/ilm-lockup-stacked-dark.svg",
];

describe("brand assets", () => {
  it("uses one approved symbol geometry across every generated SVG", () => {
    for (const source of svgMarkSources) {
      for (const path of canonicalPaths) {
        expect(text(source), `${source}: ${path}`).toContain(path);
      }
      expect(text(source)).not.toContain("M24 3.5");
      expect(text(source)).not.toContain('r="6.2"');
    }

    const component = text("src/components/brand/ILMBrand.tsx");
    for (const name of [
      "ILM_MARK_OUTER",
      "ILM_MARK_SIDE_LEFT",
      "ILM_MARK_SIDE_RIGHT",
      "ILM_MARK_INNER",
      "ILM_MARK_STAR",
      "ILM_MARK_BOOK_LEFT",
      "ILM_MARK_BOOK_RIGHT",
      "ILM_MARK_BOOK_SPINE",
    ]) {
      expect(component).toContain(name);
    }
    expect(text("src/components/layout/Logo.tsx")).toContain("<ILMBrand");
    expect(text("src/components/layout/Logo.tsx")).toContain("Islamic Library for Muslim home");
  });

  it("shows the Arabic wordmark above the English full name", () => {
    const component = text("src/components/brand/ILMBrand.tsx");
    const arabicIndex = component.indexOf("{ILM_BRAND_ARABIC}");
    const englishIndex = component.indexOf("{ILM_BRAND_FULL_NAME}");

    expect(arabicIndex).toBeGreaterThan(-1);
    expect(englishIndex).toBeGreaterThan(arabicIndex);
    expect(component).toContain('dir="rtl"');
    expect(component).toContain('lang="ar"');
    expect(component).toContain("arabic-text");
    expect(component).not.toContain("fontFamily");
    expect(component).not.toContain("gap-150");
    expect(component).toContain('variant?: ILMBrandVariant');
    expect(component).toContain('"full" | "compact" | "icon"');
  });

  it("keeps the favicon and app icons symbol-only", () => {
    expect(text("src/app/icon.svg")).not.toContain("<text");
    expect(text("src/app/icon.svg")).not.toContain("عِلْم");
    expect(text("public/brand/logo/ilm-mark-light.svg")).not.toContain("<text");
    expect(text("public/brand/logo/ilm-mark-dark.svg")).not.toContain("<text");
    expect(text("public/brand/logo/ilm-mark-monochrome.svg")).not.toContain("<text");
  });

  it("provides the complete logo, icon, social, manifest, and guideline inventory", () => {
    const required = [
      "docs/design/ILM_BRAND_GUIDELINES.md",
      "public/site.webmanifest",
      "public/og-image.svg",
      "public/brand/social/og-default.png",
      "public/brand/icons/favicon.ico",
      "public/brand/icons/favicon-16.png",
      "public/brand/icons/favicon-32.png",
      "public/brand/icons/favicon-48.png",
      "public/brand/icons/apple-touch-icon.png",
      "public/brand/icons/pwa-icon-192.png",
      "public/brand/icons/pwa-icon-512.png",
      "public/brand/logo/ilm-logo-primary.svg",
      "public/brand/logo/ilm-wordmark-light.svg",
      "public/brand/logo/ilm-wordmark-dark.svg",
      "public/brand/logo/ilm-mark-compact.svg",
      "public/brand/logo/png/ilm-mark-light-512.png",
      "public/brand/logo/png/ilm-mark-dark-512.png",
      "public/brand/logo/png/ilm-mark-monochrome-512.png",
      "public/brand/logo/png/ilm-logo-primary-1x.png",
      "public/brand/logo/png/ilm-logo-primary-2x.png",
      "public/brand/logo/png/ilm-lockup-horizontal-light-2x.png",
      "public/brand/logo/png/ilm-lockup-horizontal-dark-2x.png",
      "public/brand/logo/png/ilm-lockup-horizontal-light-4x.png",
      "public/brand/logo/png/ilm-lockup-horizontal-dark-4x.png",
      "public/brand/logo/png/ilm-lockup-stacked-light-2x.png",
      "public/brand/logo/png/ilm-lockup-stacked-dark-2x.png",
    ];

    for (const relativePath of required) {
      expect(existsSync(asset(relativePath)), relativePath).toBe(true);
    }
  });

  it("exports every raster asset at its documented dimensions", () => {
    expect(pngSize("public/brand/icons/favicon-16.png")).toEqual({ width: 16, height: 16 });
    expect(pngSize("public/brand/icons/favicon-32.png")).toEqual({ width: 32, height: 32 });
    expect(pngSize("public/brand/icons/favicon-48.png")).toEqual({ width: 48, height: 48 });
    expect(pngSize("public/brand/icons/apple-touch-icon.png")).toEqual({ width: 180, height: 180 });
    expect(pngSize("public/brand/icons/pwa-icon-192.png")).toEqual({ width: 192, height: 192 });
    expect(pngSize("public/brand/icons/pwa-icon-512.png")).toEqual({ width: 512, height: 512 });
    expect(pngSize("public/brand/logo/png/ilm-logo-primary-1x.png")).toEqual({ width: 720, height: 480 });
    expect(pngSize("public/brand/logo/png/ilm-logo-primary-2x.png")).toEqual({ width: 1440, height: 960 });
    expect(pngSize("public/brand/logo/png/ilm-lockup-horizontal-light-2x.png")).toEqual({ width: 840, height: 192 });
    expect(pngSize("public/brand/logo/png/ilm-lockup-horizontal-light-4x.png")).toEqual({ width: 1680, height: 384 });
    expect(pngSize("public/brand/logo/png/ilm-lockup-stacked-light-2x.png")).toEqual({ width: 600, height: 400 });
    expect(pngSize("public/brand/social/og-default.png")).toEqual({ width: 1200, height: 630 });

    const ico = readFileSync(asset("public/brand/icons/favicon.ico"));
    expect(ico.readUInt16LE(0)).toBe(0);
    expect(ico.readUInt16LE(2)).toBe(1);
    expect(ico.readUInt16LE(4)).toBe(3);
  });

  it("uses token-compliant colors and no retired icon palette", () => {
    const icon = text("src/app/icon.svg");
    for (const color of ["#123c32", "#f8f6ef", "#c6a45a"]) {
      expect(icon).toContain(color);
    }
    for (const color of ["#0d3b2e", "#d8b45a", "#f5f2ea"]) {
      expect(icon).not.toContain(color);
    }
  });

  it("generates derivatives from the canonical source", () => {
    const generator = text("scripts/generate-brand-assets.mjs");
    expect(generator).toContain("src/lib/brand/ilm-mark.ts");
    expect(generator).toContain("function writeSvg");
    expect(generator).toContain("ILM_MARK_OUTER");
    expect(generator).toContain("public/brand/logo/ilm-logo-primary.svg");
    expect(generator).toContain("public/brand/social/og-default.png");
  });

  it("delivers Geist from the root element and updated social metadata", () => {
    const css = text("src/app/globals.css");
    const layout = text("src/app/layout.tsx");

    expect(css).toContain("--font-sans: var(--font-geist-sans)");
    expect(css).toContain("--color-brand-gold-accessible: #7a5b1f");
    expect(layout).toMatch(/<html[^>]*className=\{GeistSans\.variable\}/s);
    expect(layout).not.toContain("<body className");
    expect(layout).not.toContain("/og-image.svg");
    expect(layout).toContain("/brand/social/og-default.png");
    expect(layout).toContain("/brand/icons/favicon.ico");
    expect(layout).toContain("/site.webmanifest");
    expect(layout).toContain("ILM Arabic wordmark above Islamic Library for Muslim");
    expect(layout).not.toContain("rosette");
  });
});
