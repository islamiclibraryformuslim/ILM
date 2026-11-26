import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  NOOR_MARK_BOOK_LEFT,
  NOOR_MARK_BOOK_RIGHT,
  NOOR_MARK_INNER,
  NOOR_MARK_OUTER,
  NOOR_MARK_SIDE_LEFT,
  NOOR_MARK_SIDE_RIGHT,
  NOOR_MARK_STAR,
} from "@/lib/brand/noor-mark";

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
  NOOR_MARK_OUTER,
  NOOR_MARK_SIDE_LEFT,
  NOOR_MARK_SIDE_RIGHT,
  NOOR_MARK_INNER,
  NOOR_MARK_STAR,
  NOOR_MARK_BOOK_LEFT,
  NOOR_MARK_BOOK_RIGHT,
];

const svgMarkSources = [
  "src/app/icon.svg",
  "public/og-image.svg",
  "public/brand/logo/noor-mark-light.svg",
  "public/brand/logo/noor-mark-dark.svg",
  "public/brand/logo/noor-mark-monochrome.svg",
  "public/brand/logo/noor-logo-primary.svg",
  "public/brand/logo/noor-lockup-horizontal-light.svg",
  "public/brand/logo/noor-lockup-horizontal-dark.svg",
  "public/brand/logo/noor-lockup-horizontal-monochrome.svg",
  "public/brand/logo/noor-lockup-stacked-light.svg",
  "public/brand/logo/noor-lockup-stacked-dark.svg",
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

    const component = text("src/components/brand/BrandMark.tsx");
    for (const name of [
      "NOOR_MARK_OUTER",
      "NOOR_MARK_SIDE_LEFT",
      "NOOR_MARK_SIDE_RIGHT",
      "NOOR_MARK_INNER",
      "NOOR_MARK_STAR",
      "NOOR_MARK_BOOK_LEFT",
      "NOOR_MARK_BOOK_RIGHT",
    ]) {
      expect(component).toContain(name);
    }
    expect(text("src/components/layout/Logo.tsx")).toContain("<BrandMark");
    expect(text("src/components/layout/Logo.tsx")).toContain(">Noor</span>");
  });

  it("keeps the favicon and app icons symbol-only", () => {
    expect(text("src/app/icon.svg")).not.toContain("<text");
    expect(text("src/app/icon.svg")).not.toContain("Noor");
    expect(text("public/brand/logo/noor-mark-light.svg")).not.toContain("<text");
    expect(text("public/brand/logo/noor-mark-dark.svg")).not.toContain("<text");
    expect(text("public/brand/logo/noor-mark-monochrome.svg")).not.toContain("<text");
  });

  it("provides the complete logo, icon, social, manifest, and guideline inventory", () => {
    const required = [
      "docs/design/NOOR_BRAND_GUIDELINES.md",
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
      "public/brand/logo/noor-logo-primary.svg",
      "public/brand/logo/png/noor-mark-light-512.png",
      "public/brand/logo/png/noor-mark-dark-512.png",
      "public/brand/logo/png/noor-mark-monochrome-512.png",
      "public/brand/logo/png/noor-logo-primary-1x.png",
      "public/brand/logo/png/noor-logo-primary-2x.png",
      "public/brand/logo/png/noor-lockup-horizontal-light-2x.png",
      "public/brand/logo/png/noor-lockup-horizontal-dark-2x.png",
      "public/brand/logo/png/noor-lockup-horizontal-light-4x.png",
      "public/brand/logo/png/noor-lockup-horizontal-dark-4x.png",
      "public/brand/logo/png/noor-lockup-stacked-light-2x.png",
      "public/brand/logo/png/noor-lockup-stacked-dark-2x.png",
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
    expect(pngSize("public/brand/logo/png/noor-logo-primary-1x.png")).toEqual({ width: 720, height: 400 });
    expect(pngSize("public/brand/logo/png/noor-logo-primary-2x.png")).toEqual({ width: 1440, height: 800 });
    expect(pngSize("public/brand/logo/png/noor-lockup-horizontal-light-2x.png")).toEqual({ width: 720, height: 128 });
    expect(pngSize("public/brand/logo/png/noor-lockup-horizontal-light-4x.png")).toEqual({ width: 1440, height: 256 });
    expect(pngSize("public/brand/logo/png/noor-lockup-stacked-light-2x.png")).toEqual({ width: 480, height: 264 });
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
    expect(generator).toContain("src/lib/brand/noor-mark.ts");
    expect(generator).toContain("function writeSvg");
    expect(generator).toContain("NOOR_MARK_OUTER");
    expect(generator).toContain("public/brand/logo/noor-logo-primary.svg");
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
    expect(layout).toContain("Noor geometric arch symbol and wordmark");
    expect(layout).not.toContain("rosette");
  });
});
