# ILM — Brand Asset Guidelines

**Status:** Approved final brand direction implemented. This document is the operating guide for the canonical ILM brand asset system.

**Product name:** ILM

**Full name:** Islamic Library for Muslim

**Arabic wordmark:** عِلْم

**Meaning:** Knowledge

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
- Put the wordmark inside the favicon or any symbol-only export.
- Introduce off-palette colors or a competing mark.

---

## 2. Approved canonical logo

### Geometry

The approved symbol is a symmetrical gold floral/architectural arch on forest, with a smaller inner arch, a central four-point light motif, and an ivory open book at the bottom.

| Property | Value |
|---|---|
| Single source of truth | `src/lib/brand/ilm-mark.ts` |
| React implementation | `src/components/brand/ILMBrand.tsx` |
| Generated SVG exports | `public/brand/logo/*.svg`, `public/og-image.svg`, `src/app/icon.svg` |
| ViewBox | `0 0 64 64` |
| App icon corner radius | `14` |
| Outer arch | `ILM_MARK_OUTER` |
| Side petals | `ILM_MARK_SIDE_LEFT`, `ILM_MARK_SIDE_RIGHT` |
| Inner arch | `ILM_MARK_INNER` |
| Four-point light | `ILM_MARK_STAR` |
| Open book | `ILM_MARK_BOOK_LEFT`, `ILM_MARK_BOOK_RIGHT`, `ILM_MARK_BOOK_SPINE` |
| Book outline | `1.25` stroke in the same architectural color |

The canonical source exports the complete path data and palette. `scripts/generate-brand-assets.mjs` reads those constants directly and writes every standalone SVG before rasterizing derivatives; do not maintain duplicate geometry in individual SVG files.

### Wordmark

The wordmark is the Arabic word **عِلْم** above the English full name **Islamic Library for Muslim**. The English line is set in Geist, weight `600`, uppercase with restrained tracking. The full lockup is used where the brand needs to identify both the wordmark and its meaning.

Use the compact variant only where the Arabic wordmark is already understood by context. Use the icon variant only where the symbol is the brand signifier, such as favicons and app icons.

---

## 3. Variants

All variants use the same canonical geometry.

| Variant | File | Treatment |
|---|---|---|
| Symbol, light surface | `public/brand/logo/ilm-mark-light.svg` | Forest rounded square, gold arch and light, ivory book. |
| Symbol, dark surface | `public/brand/logo/ilm-mark-dark.svg` | Transparent field, gold arch and light, ivory book. |
| Symbol, monochrome | `public/brand/logo/ilm-mark-monochrome.svg` | One-color charcoal geometry. |
| Primary logo | `public/brand/logo/ilm-logo-primary.svg` | Forest panel, large symbol above Arabic and English wordmark. |
| Wordmark, light | `public/brand/logo/ilm-wordmark-light.svg` | Charcoal Arabic and English wordmark, accessible-gold Arabic accent where applicable. |
| Wordmark, dark | `public/brand/logo/ilm-wordmark-dark.svg` | Ivory Arabic and English wordmark, gold Arabic accent. |
| Horizontal, light | `public/brand/logo/ilm-lockup-horizontal-light.svg` | Forest symbol tile beside Arabic and English wordmark. |
| Horizontal, dark | `public/brand/logo/ilm-lockup-horizontal-dark.svg` | Transparent symbol beside Arabic and English wordmark. |
| Horizontal, monochrome | `public/brand/logo/ilm-lockup-horizontal-monochrome.svg` | One-color symbol and wordmark. |
| Stacked, light | `public/brand/logo/ilm-lockup-stacked-light.svg` | Forest symbol tile above Arabic and English wordmark. |
| Stacked, dark | `public/brand/logo/ilm-lockup-stacked-dark.svg` | Transparent symbol above Arabic and English wordmark. |
| Compact | `public/brand/logo/ilm-mark-compact.svg` | Arabic wordmark on a forest tile for tight spaces. |

In-app rendering uses `ILMMark` with `variant="light" | "dark" | "monochrome"` and `ILMBrand` with `variant="full" | "compact" | "icon"`. `Logo` composes the approved symbol with the wordmark and is used by the header, footer, and auth layout.

### Raster exports

- `public/brand/logo/png/ilm-mark-*-512.png`
- `public/brand/logo/png/ilm-logo-primary-1x.png` (`720×480`)
- `public/brand/logo/png/ilm-logo-primary-2x.png` (`1440×960`)
- `public/brand/logo/png/ilm-lockup-horizontal-*-2x.png` (`840×192`)
- `public/brand/logo/png/ilm-lockup-horizontal-*-4x.png` (`1680×384`)
- `public/brand/logo/png/ilm-lockup-stacked-*-2x.png` (`600×400`)

Standalone SVG text declares Geist for Latin and the approved Arabic fallback stack. External viewers may not have those fonts. Use PNG exports when typography must be pixel-exact. The generator injects the local Geist variable font before rasterizing.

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
|---|---|---:|
| `--color-brand-gold` | `#c6a45a` | `2.19:1` on ivory, `2.37:1` on white, `5.16:1` on forest |
| `--color-brand-gold-accessible` | `#7a5b1f` | `5.81:1` on ivory, `6.28:1` on white |

Use `--color-brand-gold` for decorative highlights, small text on forest/emerald, dark focus rings, and the symbol architecture. Use `--color-brand-gold-accessible` for eyebrows, captions, labels, meaningful light-surface borders, and light-surface taglines.

Do not use `#c6a45a` for small text or meaningful borders on ivory/white, or white text on a gold button background.

Dark surfaces must set `data-brand-surface="dark"` so the focus ring switches back to original gold.

---

## 7. Favicon and app icon system

The favicon and all app icons use the symbol-only geometry. They never include the Arabic or English wordmark.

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
- Composition: ivory canvas, forest panel, approved symbol on the left, Arabic wordmark above English full name on the right, one short factual tagline below.

Social copy must stay factual and restrained. Do not add Quranic text, Hadith text, authenticity claims, authority imagery, fabricated numbers, or testimonials.

---

## 9. Incorrect usage

Do not:

- Use the old stroked rosette, circle/diamond, or circle/star symbols.
- Add the Arabic or English wordmark to the favicon, app icons, or symbol-only exports.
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

- `ILMMark` and every standalone SVG use the same canonical path constants.
- Favicon and app icons contain no wordmark.
- Light, dark, and monochrome variants use only approved tokens.
- The Arabic wordmark renders correctly above the English full name.
- The symbol remains legible at `16px`, `24px`, `40px`, and `512px`.
- Rendered UI uses Geist and does not fall back to banned fonts.
- Focus rings pass on light and `data-brand-surface="dark"` surfaces.
- OG and Twitter metadata reference the raster image.
- No broken local asset references or 404s appear in the browser or build output.
- Existing navigation, search, forms, and pages still work after the changes.

Unit coverage for the asset inventory and mark consistency lives in `tests/unit/brand-assets.test.ts`.
