# NOOR — Brand Asset Guidelines

**Status:** Approved new logo direction implemented. This document is the operating guide for the canonical Noor brand asset system.

**Source audit:** `docs/design/NOOR_VISUAL_AUDIT.md`. The approved reference overrides the audit's earlier rosette recommendation. The reference images in `docs/assets/` are visual references only; production assets are clean SVG geometry generated from `src/lib/brand/noor-mark.ts`.

---

## 1. Scope and preservation rules

Preserve the established identity:

- Forest `#123c32`, emerald `#075b46`, gold `#c6a45a`, ivory `#f8f6ef`, charcoal `#242923`.
- Accessible gold `#7a5b1f` for small text and meaningful borders on light surfaces.
- Ivory canvas, white surfaces, flat bordered cards, restrained motion, Geist-first Latin typography.
- One approved symbol across UI, app icons, favicons, social preview, and standalone exports.

Do not:

- Redraw the symbol from memory or use a generated raster as the final logo.
- Add crescents, extra stars, new symbols, gradients, textures, photography, or decorative motifs.
- Alter the outer arch, inner arch, side petals, four-point light motif, or open-book geometry.
- Put the word “Noor” inside the favicon or any symbol-only export.
- Introduce off-palette colors or a competing mark.

---

## 2. Approved canonical logo

### Geometry

The approved symbol is a symmetrical gold floral/architectural arch on forest, with a smaller inner arch, a central four-point light motif, and an ivory open book at the bottom.

| Property | Value |
|---|---|
| Single source of truth | `src/lib/brand/noor-mark.ts` |
| React implementation | `src/components/brand/BrandMark.tsx` |
| Generated SVG exports | `public/brand/logo/*.svg`, `public/og-image.svg`, `src/app/icon.svg` |
| ViewBox | `0 0 64 64` |
| App icon corner radius | `14` |
| Outer arch | `NOOR_MARK_OUTER` |
| Side petals | `NOOR_MARK_SIDE_LEFT`, `NOOR_MARK_SIDE_RIGHT` |
| Inner arch | `NOOR_MARK_INNER` |
| Four-point light | `NOOR_MARK_STAR` |
| Open book | `NOOR_MARK_BOOK_LEFT`, `NOOR_MARK_BOOK_RIGHT`, `NOOR_MARK_BOOK_SPINE` |
| Book outline | `1.25` stroke in the same architectural color |

The canonical source exports the complete path data and palette. `scripts/generate-brand-assets.mjs` reads those constants directly and writes every standalone SVG before rasterizing derivatives; do not maintain duplicate geometry in individual SVG files.

### Wordmark

The wordmark is “Noor” set in Geist, weight `600`, with the established “Knowledge and light” tagline where a lockup has room. The application wordmark is visually “Noor”; accessible labels and metadata continue to identify the product as Noor-e-Islam where needed.

---

## 3. Variants

All variants use the same canonical geometry.

| Variant | File | Treatment |
|---|---|---|
| Symbol, light surface | `public/brand/logo/noor-mark-light.svg` | Forest rounded square, gold arch and light, ivory book. |
| Symbol, dark surface | `public/brand/logo/noor-mark-dark.svg` | Transparent field, gold arch and light, ivory book. |
| Symbol, monochrome | `public/brand/logo/noor-mark-monochrome.svg` | One-color charcoal geometry. |
| Primary logo | `public/brand/logo/noor-logo-primary.svg` | Forest panel, large symbol above “Noor” and tagline. |
| Wordmark, light | `public/brand/logo/noor-wordmark-light.svg` | Charcoal wordmark, accessible-gold tagline. |
| Wordmark, dark | `public/brand/logo/noor-wordmark-dark.svg` | Ivory wordmark, gold tagline. |
| Horizontal, light | `public/brand/logo/noor-lockup-horizontal-light.svg` | Forest symbol tile beside charcoal wordmark. |
| Horizontal, dark | `public/brand/logo/noor-lockup-horizontal-dark.svg` | Transparent symbol beside ivory wordmark. |
| Horizontal, monochrome | `public/brand/logo/noor-lockup-horizontal-monochrome.svg` | One-color symbol and wordmark. |
| Stacked, light | `public/brand/logo/noor-lockup-stacked-light.svg` | Forest symbol tile above charcoal wordmark. |
| Stacked, dark | `public/brand/logo/noor-lockup-stacked-dark.svg` | Transparent symbol above ivory wordmark. |

In-app rendering uses `BrandMark` with `variant="light" | "dark" | "monochrome"`. `Logo` composes the approved symbol with the wordmark and is used by the header, footer, and auth layout.

### Raster exports

- `public/brand/logo/png/noor-mark-*-512.png`
- `public/brand/logo/png/noor-logo-primary-1x.png` (`720×400`)
- `public/brand/logo/png/noor-logo-primary-2x.png` (`1440×800`)
- `public/brand/logo/png/noor-lockup-horizontal-*-2x.png` (`720×128`)
- `public/brand/logo/png/noor-lockup-horizontal-*-4x.png` (`1440×256`)
- `public/brand/logo/png/noor-lockup-stacked-*-2x.png` (`480×264`)

Standalone SVG text declares Geist, but external viewers may not have the font. Use PNG exports when typography must be pixel-exact. The generator injects the local Geist variable font before rasterizing.

---

## 4. Clear space and sizes

- Clear space around the symbol or lockup is at least `0.25×` the symbol height; for a `64px` symbol, keep at least `16px` clear.
- In-app symbol: `40px` in header/footer; `24px` absolute minimum for meaningful UI use.
- Favicon/app icon: `16px` minimum; use the symbol-only design.
- Horizontal lockup: do not render below `160px` wide.
- Stacked lockup: do not render below `120px` wide.
- Primary logo: do not render below `320px` wide.

Do not stretch, squash, rotate the symbol independently, add glows/shadows, outline it with a second color, place it on a busy image, crop the book, or remove the side petals.

---

## 5. Typography

### Delivery

- `GeistSans.variable` is attached to `<html>` in `src/app/layout.tsx`, so `--font-geist-sans` is defined at the root before `--font-sans` is consumed.
- `body` uses `font-family: var(--font-sans)`.
- Do not move the font variable back to `<body>`; that caused `--font-sans` to compute empty and the UI to fall back to banned system fonts.

### Latin UI

- Font: Geist.
- Weights: `400`, `500`, `600`; `700` is declared but not a default style.
- No italic styling.
- Sentence case, no custom letter-spacing in UI copy.
- Use existing named classes: `text-heading-1` through `text-heading-6`, `text-title-1` through `text-title-5`, `text-body-1` through `text-body-6`, `text-button-lg/xsm`, and `text-caption-1` through `text-caption-5`.

Banned font families: Inter, Roboto, Arial, Open Sans, Helvetica, and Poppins. Do not add any of them to CSS, SVG assets, or generated images.

### Script fallbacks

| Script | Stack |
|---|---|
| Arabic | `"Noto Naskh Arabic", "Amiri", "Geeza Pro", "Traditional Arabic", serif` |
| Urdu | `"Noto Nastaliq Urdu", "Jameel Noori Nastaleeq", "Geeza Pro", serif` |
| Devanagari | `"Noto Sans Devanagari", "Mangal", "Nirmala UI", sans-serif` |

Use script utilities only for actual Arabic, Urdu, or Devanagari content. Do not rewrite canonical text for styling or search normalization.

---

## 6. Gold accessibility treatment

Gold remains an accent. It is not a primary reading color.

| Token | Hex | Contrast |
|---|---:|---|
| `--color-brand-gold` | `#c6a45a` | `2.19:1` on ivory, `2.37:1` on white, `5.16:1` on forest |
| `--color-brand-gold-accessible` | `#7a5b1f` | `5.81:1` on ivory, `6.28:1` on white |

Use `--color-brand-gold` for decorative highlights, small text on forest/emerald, dark focus rings, and the symbol architecture. Use `--color-brand-gold-accessible` for eyebrows, captions, labels, meaningful light-surface borders, and light-surface taglines.

Do not use `#c6a45a` for small text or meaningful borders on ivory/white, or white text on a gold button background.

Dark surfaces must set `data-brand-surface="dark"` so the focus ring switches back to original gold.

---

## 7. Favicon and app icon system

The favicon and all app icons use the symbol-only geometry. They never include the word “Noor”.

| File | Size / format | Use |
|---|---|---|
| `src/app/icon.svg` | `64×64` SVG | Next.js app icon source; forest rounded square, gold arch/light, ivory book |
| `public/brand/icons/favicon.ico` | 16/32/48 PNG images in ICO | Browser tab fallback |
| `public/brand/icons/favicon-16.png` | `16×16` | Browser tab |
| `public/brand/icons/favicon-32.png` | `32×32` | Browser tab / bookmarks |
| `public/brand/icons/favicon-48.png` | `48×48` | Browser UI |
| `public/brand/icons/apple-touch-icon.png` | `180×180` | iOS home screen |
| `public/brand/icons/pwa-icon-192.png` | `192×192` | Web app manifest |
| `public/brand/icons/pwa-icon-512.png` | `512×512` | Web app manifest / install icon |
| `public/site.webmanifest` | JSON | Name, colors, display, icon references |

`src/app/layout.tsx` metadata references the SVG, ICO, PNG favicons, Apple touch icon, and manifest. Do not reintroduce the retired rosette, circle/diamond, or off-palette values `#0d3b2e`, `#d8b45a`, and `#f5f2ea`.

Regenerate all raster assets with:

```bash
node scripts/generate-brand-assets.mjs
```

The generator uses the existing `@playwright/test` dev dependency and local Geist WOFF2. It does not add a runtime dependency.

---

## 8. Social preview

- Authoring source: `public/og-image.svg`, `1200×630`.
- Raster asset: `public/brand/social/og-default.png`, `1200×630`.
- Metadata: `openGraph.images` and `twitter.images` in `src/app/layout.tsx` point to the PNG.
- Composition: ivory canvas, forest panel, approved symbol on the left, Geist “Noor” wordmark on the right, one short factual tagline below.

Social copy must stay factual and restrained. Do not add Quranic text, Hadith text, authenticity claims, authority imagery, fabricated numbers, or testimonials.

---

## 9. Incorrect usage

Do not:

- Use the old stroked rosette, circle/diamond, or circle/star symbols.
- Add the wordmark to the favicon, app icons, or symbol-only exports.
- Add crescents, extra stars, rays, flags, calligraphy, or other religious symbols.
- Change the open book into a scroll, tablet, shield, or closed book.
- Recolor the symbol outside the forest/gold/ivory treatment, except documented monochrome use.
- Use `#c6a45a` small text on ivory/white.
- Distort, rotate, crop, outline, shade, glow, or rasterize the primary logo when SVG is appropriate.
- Place the mark on low-contrast or busy imagery.

---

## 10. Verification checklist

Run before treating any brand asset change as complete:

```bash
npm run typecheck
npm run lint
npm run test
npm run build
node scripts/generate-brand-assets.mjs
```

Then verify:

- `BrandMark` and every standalone SVG use the same canonical path constants.
- Favicon and app icons contain no wordmark.
- Light, dark, and monochrome variants use only approved tokens.
- The symbol remains legible at `16px`, `24px`, `40px`, and `512px`.
- Rendered UI uses Geist and does not fall back to banned fonts.
- Focus rings pass on light and `data-brand-surface="dark"` surfaces.
- OG and Twitter metadata reference the raster image.
- No broken local asset references or 404s appear in the browser or build output.
- Existing navigation, search, forms, and pages still work after the changes.

Unit coverage for the asset inventory and mark consistency lives in `tests/unit/brand-assets.test.ts`.
