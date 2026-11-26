# NOOR — Immersive Homepage Direction

**Status:** Implemented. This document records the current homepage visual direction, the local artwork system, the files changed, and the verification boundary for the transformation.

**Source documents:** `docs/design/NOOR_BRAND_GUIDELINES.md` is the operating guide for the canonical mark and asset inventory. `docs/design/NOOR_PRODUCT_ASSETS.md` governs product icons and state illustrations. `docs/design/NOOR_VISUAL_AUDIT.md`, `docs/design/noor-design-system.md`, and `docs/design/landing-page-design.md` remain the source audits and design rules.

---

## 1. Objective

Recreate the supplied homepage art direction as a real, responsive product page: a dark integrated header, an immersive Makkah inspired hero, a five-part knowledge library, a scenic transition, and a dark value led footer.

The transformation changes presentation only. Routes, forms, authentication, APIs, database access, content governance, localization, and navigation behavior are unchanged.

---

## 2. Inspected baseline

Inspection covered the design documents, public and auth shells, homepage, module routes, shared navigation, footer, cards, buttons, badges, state panels, CSS tokens, generated brand assets, product icons, unit tests, and E2E expectations.

Rendered inspection used the existing local server at `http://127.0.0.1:3000/`. DOM and computed-style checks were run at `1440×1000` and `390×844`. The homepage had no horizontal overflow before or after implementation, Geist resolved from the root element, and the approved brand mark remained unified across UI, icons, and metadata.

The previous restrained architectural layer established the visual vocabulary. The new homepage carries that vocabulary into a stronger composition with purpose-built local artwork, richer surface contrast, and a more editorial reading rhythm.

---

## 3. Preserved identity

The following remain unchanged:

- Forest `#123c32`, emerald `#075b46`, gold `#c6a45a`, ivory `#f8f6ef`, and charcoal `#242923`.
- Accessible gold `#7a5b1f` for small text and meaningful light-surface accents.
- Geist for Latin UI, with Arabic, Urdu, and Devanagari script fallbacks preserved.
- The approved arch and open-book symbol in `src/lib/brand/noor-mark.ts`.
- Existing module icons in `src/lib/product/module-icons.ts`.
- Existing search and state illustrations in `src/components/product/StateIllustration.tsx`.
- Flat surfaces, full borders, named text styles, token spacing, and reduced-motion behavior.
- Demonstration content notices and source first editorial language.

The architectural layer is not a new logo. It never modifies, replaces, or wraps the canonical mark in a way that changes the approved symbol geometry.

---

## 4. Visual direction

### Header

The homepage header is transparent over the dark hero, then resolves to a solid forest bar after a small scroll. It uses the light logo tone on dark surfaces, a centered primary navigation, a search icon, an outlined `Sign In`, and a gold `Get Started` action. The mobile navigation uses a gold outlined trigger on the hero and preserves keyboard focus return.

### Hero

The hero is a full-width forest stage with a local geometric pattern, a warm gold arch frame, and a Makkah inspired architectural illustration. The headline uses a large two-line display treatment with a gold second line. The supporting copy stays narrow for readability. The primary action is `Start learning`; the secondary action scrolls to the library. Four underlined quick links provide direct paths to Quran, Hadith, prayer, and Dua. A coordinate label and a Makkah caption card add orientation without turning the artwork into a photograph or a factual claim about a real site.

### Library section

The ivory library section uses an ornamental mosque divider, a centered editorial heading, and five feature cards. The cards alternate forest and ivory surfaces, use local SVG illustrations, and end with a gold circular arrow. Every card links to an existing route. The five topics are Quran, Hadith, Prayer and Worship, Duas and Supplications, and Hajj and Umrah.

### Landscape transition

A full-bleed scenic SVG moves the eye from ivory into the dark footer. It uses layered mountain silhouettes, mosque forms, a warm sky, and a narrow gold top rule. It is decorative and does not introduce text or claims.

### Footer

The footer is a forest surface with a local geometric pattern. A four-column value strip leads with `Rooted in knowledge`, `Built on authenticity`, `Made for everywhere`, and `Designed for meaning`. Below it, the footer keeps the canonical logo, module links, account links, legal links, source review notice, and demonstration disclaimer. The `About` navigation target resolves to this footer section.

### Surface hierarchy

- Ivory remains the default canvas.
- White and ivory cards remain the primary reading surfaces.
- Forest panels remain high emphasis surfaces.
- Gold is used as architectural linework and quiet emphasis only.
- Meaningful small text on ivory and white continues to use accessible gold `#7a5b1f`.
- Dark surfaces continue to declare `data-brand-surface="dark"` so focus rings resolve to decorative gold.

### Motion

No continuous animation was introduced. The header background resolves with a short color transition. Hover feedback on cards, links, and action links uses the existing brand easing and restrained transforms. Reduced-motion behavior remains intact.

### Responsive behavior

The hero stacks on mobile with text first and artwork second. The five-card library collapses to one column on narrow screens, two on small tablets, three on large tablets, and five on wide screens. The landscape strip scales proportionally. The footer stacks values and link groups. The primary action remains above the fold at `390×844`.

---

## 5. Implementation inventory

### New local artwork

- `public/images/home/hero-pattern.svg`
- `public/images/home/hero-makkah.svg`
- `public/images/home/hero-transition.svg`
- `public/images/home/divider-mosque.svg`
- `public/images/home/feature-quran.svg`
- `public/images/home/feature-hadith.svg`
- `public/images/home/feature-prayer.svg`
- `public/images/home/feature-duas.svg`
- `public/images/home/feature-hajj.svg`
- `public/images/home/landscape-mosques.svg`

### New components

- `src/components/home/HomeIcon.tsx`
- `src/components/home/HomeFeatureCard.tsx`

### Updated components and pages

- `src/app/(public)/page.tsx`
- `src/components/layout/SiteHeader.tsx`
- `src/components/layout/SiteFooter.tsx`
- `src/components/layout/Logo.tsx`
- `src/components/navigation/MobileNav.tsx`
- `tests/e2e/home.spec.ts`

### Tokens and utilities

- `src/app/globals.css` retains `.arch-panel` for arch topped framing and `.architecture-rule` for gold architectural separators.

---

## 6. Explicitly excluded

No social media creatives or ad assets were created.

No new logo, alternate mark, crescent, extra star, calligraphy artwork, fabricated religious text, authenticity claim, endorsement, statistic, or authority image was introduced.

No canonical brand or product asset was regenerated. No generated imagery is presented as documentation or a photograph of a real site.

No remote imagery, hotlinks, stock photography, new fonts, new colors, 3D libraries, WebGL, or added dependencies were introduced.

No backend, schema, authentication, rate limit, account status enforcement, CSP, proxy, deployment, or dependency configuration was changed for this visual task.

---

## 7. Verification

Static checks completed during implementation:

- `npm run typecheck` passed.
- `npm run lint` passed with 8 advisory `<img>` warnings for the local SVG artwork; there were 0 errors.
- `npm run build` passed: production compilation, TypeScript, and all 21 page data generation steps completed.
- `npm run test` passed: 16 test files passed, 1 skipped; 104 tests passed, 3 skipped.

Rendered DOM checks completed on the live dev server:

| Route | Viewport | Result |
|---|---|---|
| `/` | `1440×1000` | No horizontal overflow, hero starts under the transparent header, all 10 local images loaded, 5 feature cards present, footer present. |
| `/` | `390×844` | No horizontal overflow, primary action above the fold, mobile trigger visible, 5 feature cards present, footer present. |
| `/` scrolled | `1440×1000` | Header resolved to forest `95%` opacity with blur after scroll. |
| `/` mobile menu | `390×844` | Panel opens, body scroll locks, close control is focused, Escape returns focus to the trigger. |

Computed body font resolved to `GeistSans` at both homepage widths. No console page errors were observed in the checked routes.

Final E2E verification:

- `npm run test:e2e` passed: 18 tests across Chromium, tablet 768, and mobile 390 projects.

---

## 8. Review checklist

Before treating this direction as release ready:

- Run `npm run typecheck`, `npm run lint`, `npm run test`, and `npm run build`.
- Confirm E2E coverage still passes, especially the 390px CTA and mobile navigation tests.
- Confirm all decorative artwork remains hidden from assistive technology.
- Confirm focus rings remain visible on ivory, white, and dark surfaces.
- Confirm reduced motion still removes movement while preserving the final composition.
- Confirm no broken local asset references or unintended console errors appear.
- Confirm existing navigation, search, forms, module pages, auth pages, and legal pages remain functional.
