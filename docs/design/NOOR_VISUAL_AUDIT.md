# NOOR — Step 1 Visual Brand & Asset Audit

**Status:** Step 1 complete. No assets generated, no UI redesign performed, no application code or existing assets modified.

**Audit scope:** `F:\AI Project\Noor-e-islam`

**Evidence note:** Inspection used project files, committed documentation, the local dev server at `http://127.0.0.1:3000/` (HTTP `200`), rendered HTML, and headless Chromium computed-style/geometry checks at `1440×900` and `390×844`. No screenshots were captured and no image/asset files were created. Before this document was written, the working tree already contained unrelated modified and untracked files from prior work; none were touched by this audit.

---

## 1. Executive summary

Noor-e-Islam currently has a coherent, restrained, text-first visual system built on Tailwind CSS v4 tokens in `src/app/globals.css`. The identity is emerald/ivory/forest/gold, spacious, flat, bordered, and conservative. The strongest brand signals are the green primary actions, ivory canvas, dark forest feature panels, gold micro-accents, Geist-intended typography, card-based modular structure, and repeated “source first / demonstration build” messaging.

The UI is professionally structured and responsive, but the visual asset system is minimal: only two SVG files exist (`src/app/icon.svg`, `public/og-image.svg`) plus two inline SVG patterns (`Logo.tsx`, `SearchBox.tsx`). There is no logos pack, favicon set, raster social image, PWA icon set, illustration library, photography, banner system, or marketing/social creative library.

The most important findings are:

- **Critical:** the rendered UI is not actually using Geist. Computed body, heading, and button font-family resolve to the Tailwind/system stack containing `Roboto`, `Helvetica`, and `Arial`, despite the source declaring Geist. Font faces are present but `unloaded`.
- **Critical:** gold (`#c6a45a`) is used for small uppercase labels and the focus ring, but its contrast on ivory/white is only `2.19:1` / `2.37:1`, below WCAG AA text and non-text thresholds.
- **Major:** the UI logo, app icon, and OG mark are three different symbols; the app icon also uses off-palette colors.
- **Major:** the social/OG asset is SVG-only and no favicon/apple/PWA icon set exists.
- **Major:** the project is a foundation/demo build with strong content-integrity rules; visual assets must not imply verified Quranic text, Hadith, translations, grades, endorsements, or scholarly approval.

No full redesign is recommended. The recommended direction is to preserve the current system and build a canonical, token-compliant asset library around it.

---

## 2. Project / UI overview

### Project structure

- `src/app/` — App Router routes, layouts, metadata routes, API handlers.
- `src/components/` — UI split into `ui`, `layout`, `navigation`, `content`, `search`, `forms`, `motion`.
- `src/modules/` — domain modules: `auth`, `content`, `navigation`, `search`.
- `src/lib/` — cross-cutting infrastructure: `api`, `auth`, `config`, `db`, `errors`, `i18n`, `logging`.
- `src/server/` — server security, validators, services, repositories.
- `prisma/` — schema, migrations, seed.
- `public/` — effectively empty except `og-image.svg` and `.gitkeep`.
- `tests/` — unit, integration, security, and E2E tests.
- `docs/` — architecture, content policy, design, deployment, security, status reports.

Architecture boundaries are documented in `docs/architecture/module-boundaries.md:25-60`: `app -> components/server -> modules -> lib`, with UI components forbidden from importing Prisma.

### Frontend framework and UI architecture

| Concern | Evidence |
|---|---|
| Next.js App Router | `package.json:35`; route files under `src/app/**` |
| React 19.3.1 | `package.json:38-39` |
| TypeScript 6.0.3 | `package.json:55`; `tsconfig.json:2-44` |
| Tailwind CSS 4.3.5 | `package.json:44,53`; `postcss.config.mjs:1-7` |
| Geist 1.9.2 | `package.json:34`; `src/app/layout.tsx:3,46` |
| Auth.js / Prisma / Zod | `package.json:30-40` |
| No component library | No MUI, Radix, shadcn, Chakra, Bootstrap, or icon-library dependency in `package.json:29-57` |
| No icon library | Only hand-authored inline SVG in `Logo.tsx:6-20` and `SearchBox.tsx:8-18` |
| No Sass/CSS Modules | Only `src/app/globals.css` exists as project CSS |

Most pages and layouts are server-rendered. Client components are limited to interactive needs: `SiteHeader`, `MobileNav`, `LanguageSelector`, `LocaleEffects`, `Reveal`, `TaglineReveal`, `LoginForm`, `RegisterForm`.

### Main routes and pages

| Route | File | Visual purpose |
|---|---|---|
| `/` | `src/app/(public)/page.tsx:39-357` | Long text-first discovery homepage: hero, search, workflow card, 8 module sections, fundamentals, tagline, about, FAQ. |
| `/quran`, `/hadith`, `/teachings`, `/daily-life`, `/dua`, `/concepts`, `/myth-vs-fact`, `/prophets` | `src/app/(public)/*/page.tsx:5-12` | Thin wrappers around shared `ModulePage` template. |
| `/search` | `src/app/(public)/search/demo page` in `src/app/(public)/search/page.tsx:14-129` | Search form, filter pills, demo result cards, empty/error states. |
| `/donate` | `src/app/(public)/donate/page.tsx:9-41` | Text-first donation status and safeguards; payments disabled. |
| `/privacy`, `/terms` | `src/app/(public)/privacy/page.tsx:4-40`, `terms/page.tsx:4-36` | Prose legal pages. |
| `/login`, `/register`, `/forgot-password` | `src/app/(auth)/**` | Centered auth card shell with forms/demo notices. |
| `/dashboard`, `/admin` | `src/app/dashboard/page.tsx:9-54`, `src/app/admin/page.tsx:9-57` | Protected shells with placeholder cards; no dedicated layouts. |
| 404 | `src/app/not-found.tsx:4-22` | Branded centered card, “This page is not in the library”. |

Sitemap paths are listed in `src/app/sitemap.ts:6-33`; robots rules are in `src/app/robots.ts:6-14`.

### Layout and navigation

- Public shell: `min-h-screen flex flex-col`, skip link, header, `<main id="main-content" className="flex-1 pt-800">`, footer (`src/app/(public)/layout.tsx:5-20`).
- Header: fixed, centered, translucent ivory, blurred, rounded, bordered, floating shadow (`SiteHeader.tsx:21-24`).
- Desktop nav: Home + first four modules; remaining modules in native `<details>` “More” menu (`SiteHeader.tsx:26-59`).
- Utilities: compact search, language selector, Donate, Login (`SiteHeader.tsx:62-73`).
- Mobile nav: full-screen ivory panel with focus management, Escape close, body scroll lock, `aria-hidden`, `inert`, and focus return (`MobileNav.tsx:17-36,40-122`).
- Footer: four-column responsive grid with logo, module links, account links, legal links, and explicit demonstration notice (`SiteFooter.tsx:8-56`).
- Navigation source of truth: `src/modules/navigation/catalog.ts:1-97`.

### CSS architecture

`src/app/globals.css` is the only stylesheet. It uses:

- `@theme` tokens at `globals.css:1-175`.
- `@layer base` at `globals.css:177-213`.
- `@layer utilities` at `globals.css:215-274`.
- One media query: `@media (prefers-reduced-motion: reduce)` at `globals.css:276-294`.

All component styling is Tailwind utility classes plus custom classes from `globals.css`. No inline `style=` attributes, arbitrary-value utilities, or `@apply` were found in components.

### Image and icon usage

- No `<img>` or `next/image` usage was found in `src`.
- No raster images exist.
- Two SVG files exist: `src/app/icon.svg`, `public/og-image.svg`.
- Two inline SVG patterns exist: logo mark (`Logo.tsx:6-20`) and search icon (`SearchBox.tsx:8-18`).
- The only gradient is hero heading text: `linear-gradient(90deg, ...)` with `background-clip: text` (`globals.css:224-228`).

### Asset directories

- `public/` contains only `.gitkeep` and `og-image.svg`.
- No `public/images/`, `public/brand/`, `public/icons/`, `public/illustrations/`, or font directory exists.
- Geist font is loaded from the npm package, not stored as a project asset (`package.json:34`; `src/app/layout.tsx:3`).

---

## 3. Existing theme and exact color values

### Brand colors

All values are declared in `src/app/globals.css:4-18`.

| Role | Token | Exact value | Notes |
|---|---|---|---|
| Primary | `--color-brand-primary` | `#075b46` | Buttons, links, logo stroke. Viewport theme color is uppercase `#075B46` at `layout.tsx:37`. |
| Primary dark | `--color-brand-primary-dark` | `#054436` | Hover state. |
| Secondary / dark surface | `--color-brand-forest` | `#123c32` | Dark cards, about section, shadow RGB base. |
| Accent | `--color-brand-gold` | `#c6a45a` | Eyebrows, taglines, focus ring. |
| Canvas | `--color-brand-ivory` | `#f8f6ef` | Body background. |
| Text | `--color-brand-charcoal` | `#242923` | Body text. |
| Muted text | `--color-brand-muted` | `#5f675f` | Secondary text, placeholders. |
| Border | `--color-brand-line` | `#ded9cb` | Full borders on cards/inputs/header. |
| Surface | `--color-brand-surface` | `#ffffff` | Cards, inputs, auth card. |
| Hero gradient end | `--color-brand-heading-end` | `#676e67` | Only used in `.hero-heading-text`. |

### State colors

| Role | Token | Exact value | Source |
|---|---|---|---|
| Hover | `--color-state-hover` | `#e9f2ee` | `globals.css:14` |
| Active | `--color-state-active` | `#dae9e3` | `globals.css:15` |
| Disabled | `--color-state-disabled` | `#8c948d` | `globals.css:16` |
| Error | `--color-state-error` | `#8a2e2e` | `globals.css:17` |
| Error surface | `--color-state-error-surface` | `#fdf1f1` | `globals.css:18` |

No dedicated `--color-state-success`, `--color-state-warning`, or `--color-state-info` tokens exist. “Green” badges are composed from existing tokens: `border-brand-primary bg-state-hover text-brand-primary-dark` (`Badge.tsx:8`). Auth success uses the same trio (`login/page.tsx:18`).

### Additional color evidence

- Shadow colors are hard-coded as `rgb(18 60 50 / 0.06)` and `rgb(18 60 50 / 0.14)` at `globals.css:156-157`, equivalent to the forest token.
- Rendered body computed colors: background `rgb(248, 246, 239)` and text `rgb(36, 41, 35)`, matching `#f8f6ef` / `#242923`.
- `src/app/icon.svg:2-5` uses off-palette colors: `#0d3b2e`, `#d8b45a`, `#f5f2ea`.
- `public/og-image.svg:2-7` uses exact palette values `#F8F6EF`, `#123C32`, `#C6A45A`.

### Contrast observations

Measured WCAG contrast ratios:

| Pair | Ratio |
|---|---:|
| `#242923` on `#f8f6ef` | `13.71:1` |
| `#5f675f` on `#f8f6ef` | `5.41:1` |
| `#075b46` on `#f8f6ef` | `7.49:1` |
| `#054436` on `#e9f2ee` | `9.75:1` |
| `#c6a45a` on `#f8f6ef` | `2.19:1` |
| `#c6a45a` on `#ffffff` | `2.37:1` |
| `#f8f6ef` on `#075b46` | `7.49:1` |
| `#f8f6ef` on `#123c32` | `11.30:1` |
| `#ffffff` on `#054436` | `11.13:1` |
| `#8a2e2e` on `#fdf1f1` | `7.58:1` |
| `#8c948d` on `#ffffff` | `3.12:1` — disabled controls only |

The gold accent is the clear contrast problem; see Critical Issues.

---

## 4. Typography audit

### Font families and sources

Declared in `src/app/globals.css:20-23`:

```css
--font-sans: var(--font-geist-sans), "Geist", system-ui, sans-serif;
--font-arabic: "Noto Naskh Arabic", "Amiri", "Geeza Pro", "Traditional Arabic", serif;
--font-urdu: "Noto Nastaliq Urdu", "Jameel Noori Nastaleeq", "Geeza Pro", serif;
--font-devanagari: "Noto Sans Devanagari", "Mangal", "Nirmala UI", sans-serif;
```

- `--font-geist-sans` is injected by `GeistSans.variable` on `<body>` (`src/app/layout.tsx:3,46`).
- Geist is supplied by the `geist` package (`package.json:34`) and preload references a local WOFF2 in the rendered HTML.
- Script font utilities exist but are not used by components: `.arabic-text`, `.urdu-text`, `.devanagari-text` (`globals.css:230-240`).
- No bundled Noto/Amiri/Nastaliq/Devanagari font files exist in `public/`.

### Rendered typography finding

Despite the source declaration, the live rendered UI does **not** use Geist.

Headless Chromium computed styles at `1440×900` and `390×844` returned:

```text
body font-family = -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto,
                   "Helvetica Neue", "Noto Sans", Arial, sans-serif, ...
h1 font-family   = same system stack
button font-family = same system stack
body --font-sans = ""
body --font-geist-sans = "GeistSans", "GeistSans Fallback"
document.fonts: GeistSans status = unloaded
```

This is a critical brand-integrity issue because the rendered stack contains `Roboto`, `Helvetica`, and `Arial`, which project docs explicitly ban (`docs/design/noor-design-system.md:42`; `docs/design/landing-page-design.md:156`). The likely mechanism is that `@theme` defines `--font-sans` at the root using `var(--font-geist-sans)`, while `--font-geist-sans` is only defined on `<body>`; substitution fails before inheritance. This audit does not change code.

### Font weights and weights in use

Declared at `globals.css:131-134`:

| Token | Value |
|---|---:|
| `--font-weight-regular` | `400` |
| `--font-weight-medium` | `500` |
| `--font-weight-semibold` | `600` |
| `--font-weight-bold` | `700` |

Named styles use `400`, `500`, and `600`; `700` is declared but unused.

### Type scale

Declared at `globals.css:25-46`:

| Token | Size | Line height |
|---|---:|---:|
| `--text-xs` | `0.75rem` / 12px | `1rem` / 16px |
| `--text-sm` | `0.875rem` / 14px | `1.25rem` / 20px |
| `--text-base` | `1rem` / 16px | `1.5rem` / 24px |
| `--text-lg` | `1.125rem` / 18px | `1.75rem` / 28px |
| `--text-xl` | `1.25rem` / 20px | `1.75rem` / 28px |
| `--text-2xl` | `1.5rem` / 24px | `2rem` / 32px |
| `--text-3xl` | `1.875rem` / 30px | `2.25rem` / 36px |
| `--text-4xl` | `2.25rem` / 36px | `2.5rem` / 40px |
| `--text-5xl` | `3rem` / 48px | `1` |
| `--text-6xl` | `3.75rem` / 60px | `1` |
| `--text-7xl` | `4.5rem` / 72px | `1` |

`text-8xl` and `text-9xl` are documented (`docs/design/landing-page-design.md:189-190`) but not implemented.

### Typography hierarchy

Named styles at `globals.css:48-129`:

| Style | Size | Line height | Weight |
|---|---:|---:|---:|
| Heading 1 | `3.75rem` / 60px | `3.75rem` / 60px | `600` |
| Heading 2 | `3rem` / 48px | `3rem` / 48px | `600` |
| Heading 3 | `1.875rem` / 30px | `2.25rem` / 36px | `600` |
| Heading 4 | `2.25rem` / 36px | `2.5rem` / 40px | `600` |
| Heading 5 | `1.5rem` / 24px | `2rem` / 32px | `600` |
| Heading 6 | `1.25rem` / 20px | `1.75rem` / 28px | `600` |
| Title 1–5 | `1.25rem` → `0.75rem` | `1.75rem` → `1rem` | `500` |
| Body 1–3 | `1rem` | `1.5rem` | `600`, `500`, `400` |
| Body 4–6 | `0.875rem` | `1.25rem` | `600`, `500`, `400` |
| Button lg/md/sm/xsm | `1.125rem` → `0.75rem` | `1.75rem` → `1rem` | `600` |
| Caption 1–5 | `0.875rem` / `0.75rem` | `1.25rem` / `1rem` | `500`, `400`, `600` |

Additional rules:

- `h1`–`h6` use `text-wrap: balance` (`globals.css:190-197`).
- Body uses `text-wrap: pretty` (`globals.css:186`).
- `em, i { font-style: normal }` enforces no italic (`globals.css:199-202`).
- No letter-spacing tokens or `tracking-*` classes exist.

Rendered h1 evidence:

- Desktop `1440×900`: `font-size: 60px`, `font-weight: 600`.
- Mobile `390×844`: `font-size: 36px`, `font-weight: 600`.
- Rendered text: “Discover reliable Islamic knowledge”.

---

## 5. UI design system audit

### Border radius

Declared at `globals.css:150-154`:

| Token | Value | Usage |
|---|---:|---|
| `--radius-md` | `6px` | Buttons, action links, language select |
| `--radius-lg` | `8px` | Inputs, nested rows, dropdown |
| `--radius-xl` | `12px` | Cards, auth card |
| `--radius-2xl` | `16px` | Header bar, 404 card |
| `--radius-full` | `9999px` | Badges, spinner |

No `--radius-sm` exists.

### Shadows

Declared at `globals.css:156-158`:

```css
--shadow-card: 0 1px 2px rgb(18 60 50 / 0.06);
--shadow-floating: 0 12px 32px rgb(18 60 50 / 0.14);
--shadow-none: none;
```

Used by `Card.tsx:11`, `SiteHeader.tsx:23`, `auth/layout.tsx:16`, `not-found.tsx:7`, and header “More” menu.

### Spacing system

Declared at `globals.css:136-148`:

| Token | px |
|---|---:|
| `--spacing-0` | 0 |
| `--spacing-25` | 2 |
| `--spacing-50` | 4 |
| `--spacing-75` | 8 |
| `--spacing-100` | 12 |
| `--spacing-200` | 16 |
| `--spacing-300` | 24 |
| `--spacing-400` | 32 |
| `--spacing-500` | 40 |
| `--spacing-600` | 48 |
| `--spacing-700` | 64 |
| `--spacing-800` | 80 |
| `--spacing-900` | 96 |

### Buttons and action links

- `Button.tsx:12-24`: variants `primary`, `secondary`, `ghost`, `gold`, `onDark`; sizes `sm`, `md`, `lg`.
- Base classes (`Button.tsx:37`): `interactive inline-flex items-center justify-center gap-100 rounded-md disabled:cursor-not-allowed disabled:bg-state-disabled disabled:text-brand-surface`.
- Primary: `bg-brand-primary text-brand-surface hover:bg-brand-primary-dark`.
- Secondary: `border border-brand-line bg-brand-surface text-brand-forest hover:border-brand-primary hover:bg-state-hover`.
- Loading: `disabled`, `aria-busy`, and `animate-pulse` circular indicator (`Button.tsx:38-42`).
- `ActionLink.tsx:13-25` mirrors variants/sizes; ghost differs slightly (`text-brand-primary` vs `text-brand-forest`).

### Cards

- `Card.tsx:11`: `article`, `rounded-xl border border-brand-line bg-brand-surface p-200 shadow-card`.
- Homepage uses dark forest card variant (`page.tsx:70`) and ivory card variant (`page.tsx:116`).
- Nested rows commonly use `rounded-lg` (`page.tsx:74,77,80,83`; `ModulePage.tsx:48`).

### Inputs

- Search (`SearchBox.tsx:27`): `interactive w-full rounded-lg border border-brand-line bg-brand-surface py-75 ps-400 pe-100 text-body-6 ... hover:border-brand-primary focus:border-brand-primary`; `maxLength={120}`, `type="search"`, sr-only label.
- Auth inputs (`LoginForm.tsx:49,63`; `RegisterForm.tsx:54,67,82`): `rounded-lg border border-brand-line bg-brand-ivory px-100 py-100 ... focus:border-brand-primary`.
- Error message: `rounded-lg border border-state-error bg-state-error-surface ... text-state-error` with `role="alert"`.
- Language select (`LanguageSelector.tsx:28`): `rounded-md border border-brand-line bg-brand-surface px-100 py-75 text-button-sm`.

### Navigation

- Desktop links: `interactive rounded-md px-100 py-75 text-button-sm`; active `bg-state-active text-brand-primary-dark`; inactive `text-brand-forest hover:bg-state-hover` (`SiteHeader.tsx:12-14`).
- Dropdown: `absolute end-0 top-500 w-60 rounded-lg border border-brand-line bg-brand-surface p-100 shadow-floating` (`SiteHeader.tsx:40-58`).
- Mobile toggle: `h-500 w-500 rounded-md border border-brand-line`; hamburger bars `h-25` (`MobileNav.tsx:43-52`).
- Mobile panel: fixed full-screen `bg-brand-ivory/95 backdrop-blur-lg`, opacity transition, `lg:hidden` (`MobileNav.tsx:57-60`).

### Modal styling

No modal/dialog component exists. No `<dialog>` or `role="dialog"` was found. The closest overlay is the mobile navigation panel. FAQ and “More” menu use native `<details>`.

### Icon style

- Logo: inline SVG `viewBox="0 0 48 48"`, `h-500 w-500`, `stroke="currentColor"`, `strokeWidth="1.8"`, `strokeLinejoin="round"`, `aria-hidden="true"` (`Logo.tsx:6-20`).
- Search: inline SVG `viewBox="0 0 24 24"`, `h-200 w-200`, `strokeWidth="2"`, `text-brand-muted`, `aria-hidden="true"` (`SearchBox.tsx:8-18`).
- No icon library or standalone icon files.

### Animation and transitions

- Easing: `--ease-brand: cubic-bezier(0.22, 1, 0.36, 1)` (`globals.css:160`).
- Durations: `300ms`, `500ms`, `700ms`, and unused `60ms` menu-step token (`globals.css:161-164`).
- `.interactive` transitions `color, background-color, border-color, opacity, transform` over `300ms` (`globals.css:242-246`).
- `.interactive:active` uses `transform: scale(0.98)` (`globals.css:248-250`).
- Reveal: `opacity: 0` + `translateY(32px)` → final state over `700ms` (`globals.css:252-264`).
- Tagline words: opacity-only active state over `300ms` (`globals.css:266-273`).
- Reduced motion: scroll behavior `auto`, durations forced to `300ms`, reveal/tagline forced to final state (`globals.css:276-294`).

Documentation drift: the documented `60ms` stagger is not implemented, and docs say animate only transform/opacity while code also transitions color/background/border.

### Grid and layout conventions

- Container: `mx-auto w-full max-w-content px-200 sm:px-300 lg:px-400` (`Container.tsx:4`), max `80rem` / 1280px.
- Prose measure: `max-w-prose` (42.5rem / 680px) used across headings and legal text.
- Common grids:
  - `grid gap-100 sm:grid-cols-2 lg:grid-cols-3` (`page.tsx:206`).
  - `grid gap-200 sm:grid-cols-2 lg:grid-cols-4` (`ModuleGrid.tsx:24`).
  - `grid gap-200 md:grid-cols-3` (`page.tsx:139`).
  - `grid gap-500 lg:grid-cols-2` (`page.tsx:159,328`; `ModulePage.tsx:25,43`).
  - Footer `grid gap-500 md:grid-cols-4` (`SiteFooter.tsx:10`).
- Rendered first hero-area grid: desktop `584px 584px`; mobile `358px` single column.

---

## 6. Existing asset inventory

### File assets

| Filename | Location | Purpose | Format | Dimensions | Used? | Reusable? | Needs improvement? |
|---|---|---|---|---|---|---|---|
| `icon.svg` | `src/app/icon.svg:1-6` | App icon / favicon via Next.js convention | SVG | `viewBox="0 0 64 64"`, rounded `64×64` square | Yes, implicitly by Next.js | As app-icon source only | **Yes** — different mark from UI/OG and uses off-palette colors `#0d3b2e`, `#d8b45a`, `#f5f2ea`; no ICO/Apple/PWA sizes. |
| `og-image.svg` | `public/og-image.svg:1-8` | Open Graph / Twitter social preview | SVG | `viewBox="0 0 1200 630"` | Yes, `layout.tsx:24,30` | Basic metadata only | **Yes** — SVG-only social preview may render poorly in crawlers; text uses `font-family="Geist, sans-serif"` without embedded font. |
| `.gitkeep` | `public/.gitkeep` | Keeps `public/` tracked | Empty placeholder | N/A | No visual use | No | Not a visual asset; signals no real public media library. |

### Code-embedded visual assets

| Asset | Location | Purpose | Format | Dimensions | Used? | Reusable? | Needs improvement? |
|---|---|---|---|---|---|---|---|
| `Logo` mark + wordmark | `src/components/layout/Logo.tsx:3-29` | Primary UI logo lockup | Inline SVG + text | `viewBox="0 0 48 48"`, rendered `40×40` | Yes: header, footer, auth layout | Yes, React component | **Yes** — no standalone exportable logo file; differs from app icon and OG mark. |
| Search icon | `src/components/search/SearchBox.tsx:8-18` | Search input icon | Inline SVG | `viewBox="0 0 24 24"`, rendered `16×16` | Yes, all SearchBox usages | Only within component | Minor: acceptable now; extract only when icon set grows. |
| Hero text gradient | `src/app/globals.css:224-228` | Heading treatment | CSS gradient | N/A | Yes | Yes | Compliant; no improvement needed. |
| Geist font package | `package.json:34`; `layout.tsx:3,46` | Intended primary font | npm/local WOFF2 | N/A | Intended yes, rendered no | Intended yes | **Critical** — rendered UI uses system fallback stack. |
| Script font stacks | `globals.css:21-23,230-240` | Arabic/Urdu/Devanagari support | CSS font names | N/A | Declared, utilities unused | Partially | No bundled font files; dependent on device fonts. |

### Absent asset categories

Evidence: asset-extension scan found only the two SVG files above; `public/` contains only `.gitkeep` and `og-image.svg`; no `<img>`/`next/image` usage was found.

Missing: raster logo pack, standalone logo mark, light/dark logo variants, favicon `.ico`, apple-touch icon, PWA manifest icons, raster OG/Twitter image, illustrations, hero artwork, category illustrations, empty/error/success graphics, decorative patterns, banners, photography, marketing creatives, social media templates, ad creatives, placeholder images, and bundled font files.

---

## 7. UI / UX visual audit

### Critical issues

1. **Rendered typography is not Geist.**
   - Evidence: computed body/h1/button font-family is the Tailwind/system stack containing `Roboto`, `Helvetica`, and `Arial`; `--font-sans` computed empty; Geist font faces `unloaded`.
   - Sources: `globals.css:20`, `layout.tsx:3,46`, `package.json:34`, `docs/design/noor-design-system.md:42`.
   - Impact: brand typography is not being delivered; docs and tests describe an implementation the rendered UI does not match.

2. **Gold accent fails contrast in text and focus contexts.**
   - Evidence: `#c6a45a` on ivory = `2.19:1`; on white = `2.37:1`. It is used for small uppercase labels (`Logo.tsx:24`, `not-found.tsx:8`, eyebrows across `page.tsx`) and the global focus ring (`globals.css:204-207`).
   - Impact: below WCAG AA for normal text (`4.5:1`) and non-text UI contrast (`3:1`).

### Major issues

3. **Three different brand marks.** `Logo.tsx:11-19` is a stroked star/rosette in brand primary; `icon.svg:3-5` is a gold circle/diamond on dark green; `og-image.svg:4-5` combines a gold circle and ivory star. This weakens recognition and scalability.

4. **App icon system is incomplete.** Only `icon.svg` exists; no `favicon.ico`, apple-touch icon, PWA manifest icons, or multi-size exports (`public/` listing; no `favicon*`, `apple-icon*`, `manifest*` files found).

5. **Social preview is SVG-only.** `layout.tsx:24,30` references `/og-image.svg`; many crawlers prefer or require PNG/JPEG. No raster social image exists.

6. **No product visual asset library.** Search empty state, demo notices, module pages, and admin/dashboard placeholders are all text/card-only. This is coherent but leaves the product without reusable visual support for future onboarding, states, or marketing.

7. **Documentation/code drift affects asset rules.** Icon library rule in `landing-page-design.md:301-305` is not followed; 60ms menu stagger token is unused (`globals.css:164`); `text-8xl`/`text-9xl` documented but absent; success/warning/info tokens absent; circular button spinner conflicts with “not circular spinners” guidance.

### Minor issues

8. Duplicate `id="all-modules-heading"` appears in `ModuleGrid.tsx:6,13` and `SiteFooter.tsx:19`; module pages render both, creating ambiguous anchor targets.

9. Language selection replaces URL with only `?lang=...` (`LanguageSelector.tsx:26`), dropping existing `q`/`module` query parameters on `/search`.

10. `StatePanel` defines a loading skeleton variant (`StatePanel.tsx:9,14,18-23`) but no page uses it; current loading feedback is a button-level pulse spinner.

11. Above-the-fold homepage contains one primary CTA plus secondary “Browse all modules” link and a search form (`page.tsx:53-66`), while docs prefer one primary CTA above the fold.

12. `--container-wide`, `--shadow-none`, `--font-weight-bold`, and `--duration-menu-step` are declared but unused.

### Opportunities for improvement, not problems requiring redesign

- Reuse the existing stroked rosette geometry as the canonical mark family across UI, favicon, OG, and marketing.
- Add token-compliant, flat, line-based module icons for the eight existing modules.
- Add a minimal raster OG image while preserving the existing SVG layout.
- Add empty/success/error state graphics only where they reduce cognitive load; keep the current text-first honesty.
- Document asset licensing/provenance alongside the existing publishing policy (`src/modules/content/publishing-policy.ts:6-80`).

### Overall visual polish

The UI is restrained, readable, and internally consistent at the component-token level. It feels like a serious foundation build rather than a finished public media product. The main polish gap is the absence of a unified asset system and the two critical rendering/contrast issues above.

---

## 8. Responsive design findings

### Declared breakpoints

From `globals.css:170-174`:

| Name | rem | px |
|---|---:|---:|
| `sm` | `40rem` | 640 |
| `md` | `48rem` | 768 |
| `lg` | `64rem` | 1024 |
| `xl` | `80rem` | 1280 |
| `2xl` | `96rem` | 1536 |

`2xl:` is not used in components. The only CSS media query is reduced motion; all size responsiveness is Tailwind prefixes.

### E2E coverage

`playwright.config.ts:15-28` defines:

- `chromium` desktop device.
- `tablet-768`: `768×1024`.
- `mobile-390`: `390×844`.

`tests/e2e/home.spec.ts:61-73` asserts no horizontal overflow at `390×844` and primary CTA visibility above the fold.

### Rendered checks

Headless Chromium at `1440×900`:

- `scrollWidth = 1440`, `clientWidth = 1440` — no horizontal overflow.
- Header rect: `x=0`, `y=16`, `width=1440`, `height=66`.
- Desktop nav display: `flex`; mobile toggle display: `none`.
- H1: `60px`, weight `600`.
- Hero CTA y-position: `474`, visible above fold.
- First grid columns: `584px 584px`.

Headless Chromium at `390×844`:

- `scrollWidth = 390`, `clientWidth = 390` — no horizontal overflow.
- Header rect: `x=0`, `y=16`, `width=390`, `height=66`.
- Desktop nav display: `none`; mobile toggle display: `flex`.
- H1: `36px`, weight `600`.
- Hero CTA y-position: `446`, visible above fold.
- First grid columns: `358px` single column.

### Assessment

Responsive behavior is sound for the current text-first UI. The fixed floating header is compensated by `pt-800` in the public layout. Navigation switches cleanly at `lg`, grids collapse predictably, and the primary CTA remains visible on mobile. No visual screenshots were generated in this audit.

---

## 9. Brand personality assessment

| Quality | Assessment | Evidence |
|---|---|---|
| Cohesive | Mostly yes at token/component level; weakened at logo/icon/OG level. | `globals.css:4-175`; `Logo.tsx`; `icon.svg`; `og-image.svg` |
| Distinctive | Moderate. Palette and rosette idea are distinctive, but three marks dilute recognition. | Same assets above |
| Professional | Yes. Restrained colors, clear typography hierarchy, bordered cards, no decorative excess. | `Card.tsx:11`; `SiteHeader.tsx:21-24`; `auth/layout.tsx:15-17` |
| Modern | Yes. Tailwind v4, Geist intent, flat surfaces, subtle blur, tokenized motion. | `package.json:44,53`; `globals.css:160-174` |
| Trustworthy | Strong. “Source first”, provenance, review, licensing, and demo-only messaging are repeated. | `page.tsx:70-94`; `DemoNotice.tsx:7-10`; `publishing-policy.ts:6-80` |
| Recognizable | Partial. Wordmark is consistent, symbol is not. | `Logo.tsx`; `icon.svg`; `og-image.svg` |
| Scalable | Partial. Tokens/components scale well; asset library and icon system do not yet. | `globals.css`; `src/components/ui/**`; `public/` |

Current visual personality: calm, evidence-led, scholarly but modern, restrained, non-sensational, and intentionally cautious about religious-content claims.

---

## 10. What should be preserved

1. **Palette:** emerald `#075b46`, forest `#123c32`, gold `#c6a45a`, ivory `#f8f6ef`, charcoal `#242923`, white surfaces, muted `#5f675f`, line `#ded9cb`.
2. **Flat surfaces and full borders:** no background gradients; only hero text gradient (`globals.css:224-228`).
3. **Card language:** `rounded-xl`, `border-brand-line`, `bg-brand-surface`, `p-200`, `shadow-card`.
4. **Floating header language:** centered, rounded-2xl, translucent ivory, blur, border, floating shadow.
5. **Spacing/rhythm:** 2–96px scale and section padding `py-600` / `py-700` / `py-800`.
6. **Typography intent:** Geist sans for Latin UI, script fallbacks for Arabic/Urdu/Devanagari, sentence case, no italic.
7. **Motion:** brand easing `cubic-bezier(0.22, 1, 0.36, 1)`, opacity/transform reveals, reduced-motion final states.
8. **Text-first hierarchy:** large but controlled headings, prose measures, card-supported sections.
9. **Content integrity:** demonstration notices, no fabricated religious text or grades, source/reference/license/review language.
10. **Accessibility patterns:** skip link, landmarks, `aria-current`, focus ring intent, mobile focus management, `role="status"`/`role="alert"`, locale `lang`/`dir`.
11. **Logical/RTL-aware styling:** `start-*`, `ps-*`, `pe-*`, and locale direction handling.
12. **Token discipline:** future assets should derive from existing tokens rather than inventing new colors or shapes.

---

## 11. Asset gap analysis

### Core brand

| Asset | Current state | Need level | Rationale |
|---|---|---|---|
| Canonical primary logo | Only inline component; no standalone file | **P0** | Brand integrity across web, docs, icons, social. |
| Logo variations | Missing dark/light/mark/wordmark variants | **P0** | Header/footer/OG/app contexts need consistent lockups. |
| Unified logo symbol | Three different marks exist | **P0** | Recognition and scalability. |
| Favicon set | Only `icon.svg` | **P0** | Browser tab and bookmark integrity. |
| Apple-touch / PWA icons | Missing | **P1** | Needed before mobile app/web-app surfaces. |
| Typography guidelines | Source tokens exist; rendered font broken; no spec doc | **P0** | Brand delivery depends on exact typography. |
| Brand patterns | Missing | **P2** | Optional; current flat style does not require texture. |

### Product UI

| Asset | Current state | Need level | Rationale |
|---|---|---|---|
| Hero artwork | Text/card hero only | **P2** | Current hero works; artwork optional and should remain restrained. |
| Module category icons | Missing | **P1** | Eight modules already exist and need consistent wayfinding. |
| Empty-state graphics | Text-only `StatePanel` | **P1** | Search empty state is a real repeated UI state. |
| Error-state graphics | Text/color only | **P1** | Search/form errors exist; graphics can reduce uncertainty. |
| Success-state graphics | Text/color only | **P1** | Registration/login success notice exists. |
| Onboarding visuals | Missing | **P2** | Not yet a visible product flow. |
| Decorative backgrounds | Missing; flat backgrounds intentional | **P3** | Avoid adding unnecessary decoration. |
| Banners | Missing | **P2** | Useful later for campaigns/in-app announcements. |

### Marketing

| Asset | Current state | Need level | Rationale |
|---|---|---|---|
| Landing-page banner | Missing | **P2** | Current landing hero is strong; optional later. |
| Feature promo banners | Missing | **P2** | Useful for module launch/growth, not current UI blocker. |
| Campaign visuals | Missing | **P3** | No active campaign evidence. |
| Advertisement creatives | Missing | **P3** | Foundation/private phase; not immediate. |

### Social media

| Asset | Current state | Need level | Rationale |
|---|---|---|---|
| Raster OG image (1200×630) | SVG only | **P0** | Current metadata already depends on this asset. |
| Twitter/X card | Reuses SVG OG | **P1** | Raster companion needed. |
| Instagram posts/carousels/stories | Missing | **P2** | Growth asset, not current product UI. |
| Reels covers | Missing | **P3** | No video strategy evidenced. |
| Facebook / LinkedIn creatives | Missing | **P2** | Growth asset, later. |
| YouTube banner/thumbnails | Missing | **P3** | No channel strategy evidenced. |
| WhatsApp promo graphics | Missing | **P3** | Low priority; risk of over-promotion. |

### Other

| Asset | Current state | Need level | Rationale |
|---|---|---|---|
| Documentation screenshots | None captured | **P1** | Useful for docs/QA without changing product UI. |
| Asset manifest/license register | Not found | **P1** | Aligns with provenance/licensing policy. |
| Placeholder image set | None | **P3** | Current demo UI intentionally avoids placeholders. |

---

## 12. Prioritized asset list

| Priority | Asset | Why now |
|---|---|---|
| **P0** | Canonical logo pack: primary mark, wordmark, lockup, light/dark/mono variants in SVG + PNG | Three inconsistent marks currently weaken brand integrity. |
| **P0** | Favicon/icon set: `favicon.ico`, SVG icon, Apple touch icon, PWA 192/512 icons | Current app icon is incomplete and off-palette. |
| **P0** | Raster OG/social preview image at `1200×630` matching existing OG SVG layout | Metadata already references an SVG; raster improves compatibility. |
| **P0** | Typography asset/config correction and typography spec | Rendered UI currently uses banned fallback fonts. |
| **P0** | Contrast-safe gold usage guidance | Gold text/focus fails WCAG; future assets must not inherit the problem. |
| **P1** | Eight module icons using existing rosette/line language | Modules are central navigation and currently have no visual identifiers. |
| **P1** | Empty/error/success state illustrations | Real UI states exist and are currently text-only. |
| **P1** | Asset license/provenance register | Fits existing content-integrity and publishing policy. |
| **P1** | Documentation screenshots | Supports QA and future design review without redoing UI. |
| **P2** | Landing-page and feature banners | Useful when growth/marketing begins. |
| **P2** | Instagram/Facebook/LinkedIn/WhatsApp templates | Only after core brand is canonical. |
| **P3** | YouTube/Reels/video assets, ad creatives, patterns, decorative backgrounds | Future/nice-to-have; not justified by current foundation UI. |

---

## 13. Recommended master visual direction

This direction preserves the existing Noor theme; it is not a redesign.

### Existing elements to preserve

- Ivory canvas, white surfaces, forest dark panels, emerald actions, restrained gold accents.
- Sparse, flat, fully bordered cards.
- Floating translucent header.
- Geist-first Latin typography and script-specific fallbacks.
- Stroked rosette/star geometry from `Logo.tsx` as the most UI-native symbol.
- Sentence case, no italic, generous whitespace, measured prose columns.
- Motion with the existing brand easing and reduced-motion final states.
- Source-first, demo-first messaging.

### Visual principles

1. **Evidence before decoration.** Assets should support clarity, sourcing, and navigation, not imply verification.
2. **Flat and tactile-light.** No background gradients, heavy shadows, glass cards, or ornate 3D treatments.
3. **One mark, many sizes.** Unify the mark used in UI, favicon, OG, and marketing.
4. **Token-derived color.** Use only existing palette/state tokens; no new accent hues.
5. **Quiet confidence.** Restraint communicates trust better than spectacle.
6. **Accessible by default.** Contrast, focus visibility, and reduced motion take priority over subtle styling.

### Illustration style

- Minimal line art or flat two-tone geometry.
- Derive from the existing `stroke="currentColor"` rosette logic: thin strokes, rounded joins, symmetrical geometry.
- Prefer monochrome emerald/forest or forest/ivory/gold combinations.
- Avoid gradients, photorealism, cartoon mascots, ornate religious calligraphy, and images containing unauthenticated Quranic text.
- Use illustrations sparingly for states and modules, not as page wallpaper.

### Photography style

- No photography is currently used or required.
- If added later, prefer quiet, non-sensational, licensed imagery with neutral composition.
- Avoid photos that imply scholarly endorsement, verified religious text, or specific sectarian identity.
- Any text visible inside photography must be license-checked or avoided.

### Icon style

- Hand-authored SVG, `viewBox` aligned to 24px grid for UI icons and 48/64px for brand marks.
- Stroke-based: `1.8` for logo-scale, `2` for 24px UI icons, `strokeLinejoin="round"`, `currentColor`.
- 16px for inline utility icons, 40px for header/footer mark, larger only for lockups.
- Decorative icons remain `aria-hidden="true"`; meaningful icons need accessible labels.

### Graphic and pattern style

- Subtle geometric rosette/circle motifs are acceptable.
- Keep patterns low-density, monochrome or token-based, and optional.
- No background gradients; no textured/parchment effects unless explicitly approved later.
- Gold should be a thin accent, border, or highlight — not a primary reading color.

### Typography direction

- Use Geist for Latin UI at weights 400/500/600; sentence case; no italic.
- Keep the declared type scale and no letter-spacing customizations.
- Use script-specific stacks only for actual Arabic/Urdu/Devanagari content.
- Ensure all future assets use font names that are embedded or reliably available; rasterize social exports where needed.
- Do not introduce Inter, Roboto, Arial, Open Sans, Helvetica, or Poppins.

### Color usage rules

- Emerald `#075b46`: primary actions, active navigation, key links.
- Forest `#123c32`: dark feature panels, high-emphasis contrast surfaces, shadow base.
- Ivory `#f8f6ef`: default canvas.
- White `#ffffff`: cards/inputs.
- Charcoal `#242923`: primary body text.
- Muted `#5f675f`: secondary text only; verified at `5.41:1`.
- Gold `#c6a45a`: accent only after contrast-safe usage rules are defined; do not use for small text on ivory/white.
- Error `#8a2e2e` / `#fdf1f1`: errors only, always with text/icons, not color alone.

### Social media design direction

- 1200×630 raster default card: ivory background, forest panel, canonical mark, wordmark, one short tagline, optional source-first proof point.
- No religious text quotations, authenticity claims, or authority imagery.
- Keep copy sentence case and concise.
- Use the same hierarchy as `og-image.svg`: mark left, wordmark right, tagline below.
- Platform templates should be adaptations of one master system, not separate visual languages.

### Advertising design direction

- Text-forward, evidence-led, calm.
- Emphasize structure, sourcing, provenance, and learning clarity.
- Avoid urgency, sensational claims, fabricated statistics, and unverified content.
- Use flat cards and token colors; no new campaign palette.

---

## 14. Suggested future asset folder structure

Not created in this audit; proposed only.

```text
public/
  brand/
    logo/
      noor-mark.svg
      noor-wordmark.svg
      noor-lockup-primary.svg
      noor-lockup-light.svg
      noor-lockup-dark.svg
      png/
        noor-lockup-primary-1x.png
        noor-lockup-primary-2x.png
        noor-lockup-primary-4x.png
    icons/
      favicon.ico
      icon.svg
      apple-touch-icon.png
      pwa-icon-192.png
      pwa-icon-512.png
    social/
      og-default.png
      twitter-card.png
      linkedin-card.png
  illustrations/
    modules/
      quran.svg
      hadith.svg
      dua.svg
      concepts.svg
      teachings.svg
      daily-life.svg
      myth-vs-fact.svg
      prophets.svg
    states/
      empty.svg
      error.svg
      success.svg
      loading.svg
    features/
  patterns/
    rosette-subtle.svg
  marketing/
    banners/
    social/
      instagram/
      facebook/
      linkedin/
      whatsapp/
    ads/
  docs/
    screenshots/
```

Source files, if later needed, should live outside runtime delivery or in a clearly documented design-source area with license metadata.

---

## 15. Proposed next phases

**Step 2 — Canonical brand mark and icon system**
- Choose one mark geometry, ideally derived from `Logo.tsx`.
- Produce SVG + PNG lockups, favicon set, Apple/PWA icons.
- Apply token palette only; define contrast-safe gold usage.

**Step 3 — Typography and metadata correction**
- Resolve Geist delivery so rendered typography matches source intent.
- Produce raster OG/social default.
- Document typography usage and banned fonts.

**Step 4 — Product UI visual support**
- Eight module icons.
- Empty/error/success state graphics.
- Optional onboarding visuals only if a real flow is introduced.

**Step 5 — Marketing and social system**
- Master banner template.
- Platform-specific social templates.
- Campaign and ad creatives only when growth needs are approved.

**Step 6 — Asset governance**
- Asset manifest with filenames, purpose, license, provenance, and usage context.
- Naming conventions and review checklist aligned with content licensing policy.

No Step 2 work has been started.

---

## 16. Evidence and file references

### Design tokens and CSS

- `src/app/globals.css:1-175` — `@theme` tokens, colors, fonts, type scale, spacing, radii, shadows, motion, containers, breakpoints.
- `src/app/globals.css:177-213` — base styles, body, headings, focus ring, selection.
- `src/app/globals.css:215-274` — utilities, hero gradient, script utilities, interaction and reveal classes.
- `src/app/globals.css:276-294` — reduced motion.

### Framework and architecture

- `package.json:2-57` — project metadata, scripts, dependencies.
- `postcss.config.mjs:1-7` — Tailwind plugin.
- `tsconfig.json:2-44` — TypeScript config and alias.
- `docs/architecture/module-boundaries.md:25-60` — dependency boundaries.
- `docs/architecture/system-architecture.md:37,81,101-123` — architecture, content integrity, localization notes.

### Routes and layouts

- `src/app/layout.tsx:3-52` — Geist import, metadata, viewport theme color, locale attributes.
- `src/app/(public)/layout.tsx:5-20` — public shell and skip link.
- `src/app/(auth)/layout.tsx:6-19` — auth shell.
- `src/app/(public)/page.tsx:39-357` — homepage sections.
- `src/app/(public)/search/page.tsx:14-129` — search states.
- `src/app/not-found.tsx:4-22` — branded 404.
- `src/app/sitemap.ts:6-33`; `src/app/robots.ts:6-14`.

### Components

- `src/components/layout/SiteHeader.tsx:12-75` — desktop nav and header styling.
- `src/components/navigation/MobileNav.tsx:17-122` — mobile behavior.
- `src/components/layout/SiteFooter.tsx:8-56` — footer structure and demo notice.
- `src/components/layout/LanguageSelector.tsx:18-35` — selector and URL behavior.
- `src/components/layout/LocaleEffects.tsx:10-34` — runtime locale attributes.
- `src/components/ui/Container.tsx:3-5`; `Card.tsx:3-15`; `Button.tsx:3-46`; `ActionLink.tsx:4-44`; `Badge.tsx:3-18`; `StatePanel.tsx:3-41`.
- `src/components/content/DemoNotice.tsx:1-13`; `ModulePage.tsx:13-84`; `ModuleGrid.tsx:6-43`; `FaqSection.tsx:4-81`.
- `src/components/search/SearchBox.tsx:1-32`.
- `src/components/motion/Reveal.tsx:5-39`; `TaglineReveal.tsx:5-50`.

### Assets

- `src/app/icon.svg:1-6` — app icon.
- `public/og-image.svg:1-8` — OG image.
- `public/.gitkeep` — empty public placeholder.
- `src/components/layout/Logo.tsx:3-29` — inline logo.
- `src/components/search/SearchBox.tsx:8-18` — inline search icon.

### Tests and docs

- `tests/unit/design-tokens.test.ts:7-52` — enforced palette/fonts/spacing/motion/gradient rules.
- `tests/e2e/home.spec.ts:8-82` — section, locale, mobile overflow/CTA, and nav keyboard assertions.
- `playwright.config.ts:15-30` — desktop/tablet/mobile projects and dev server.
- `docs/design/noor-design-system.md:28-159` — design rules and content constraints.
- `docs/design/landing-page-design.md:154-225,259,301-325,348-394` — source design reference and rules.
- `docs/design/visual-implementation-report.md:7-48` — prior implementation report.
- `docs/content/editorial-policy.md`; `docs/content/source-licensing.md` — content governance context.

### Rendered UI evidence

- Local server: `http://127.0.0.1:3000/` returned HTTP `200`.
- Rendered HTML confirmed `<html lang="en" dir="ltr" data-locale="EN">`, theme color `#075B46`, icon `/icon.svg`, OG/Twitter references `/og-image.svg`.
- Rendered text confirmed homepage hero, module sections, module demo notice, search empty state, login card, and branded 404.
- Headless Chromium at `1440×900` and `390×844` confirmed no horizontal overflow, CTA visibility above fold, nav switching, grid collapse, computed body colors, and computed font-family/loading findings documented above.
