# NOOR — Product Visual Asset System

**Status:** Step 3 complete. This document records the product visual inventory, the assets created, and the rules that keep them aligned with `docs/design/NOOR_BRAND_GUIDELINES.md`.

**Source audit:** `docs/design/NOOR_VISUAL_AUDIT.md`. No new logo, palette, marketing asset, or campaign artwork was introduced.

---

## 1. Product visual inventory

The current product has eight real content modules in `src/modules/navigation/catalog.ts`: Quran, Hadith, Teachings, Daily Life, Dua, Concepts, Myth vs Fact, and Prophets. They appear in dedicated routes, the shared module grid, the homepage, search filters, mobile navigation, and the footer.

Existing visuals already cover:

- The canonical brand mark and lockups from Step 2.
- The inline search icon in `src/components/search/SearchBox.tsx`.
- Card borders, badges, numbered topic rows, and the existing button loading indicator.
- Written demo-content and source-integrity notices.

Confirmed gaps with real product value:

1. The eight modules have no visual identifier in cards, module pages, search filters, or mobile navigation.
2. Search has two repeated empty moments — “start with a search term” and “no results” — that currently render as text-only panels.

States reviewed and intentionally left text-only:

- Search invalid query: specific validation copy and the clear action are clearer than art.
- Search results: badges and result cards are sufficient.
- Search loading: not implemented; the existing `StatePanel` skeleton is the correct future solution.
- Login/register errors and short submit waits: text, error surface tokens, and the button indicator are sufficient.
- Registration/login success: no dedicated success screen exists; only a transient status line.
- Onboarding: no guided onboarding flow exists.
- Dashboard/admin: cards are explicitly placeholders; illustrations would falsely imply working features.
- Demo/unavailable notices: art could imply verified or available content.

---

## 2. Asset prioritization

| Priority | Asset | Decision |
|---|---|---|
| P0 | New product asset | None. Step 2 already resolved the P0 brand system. |
| P1 | Eight module/category icons | Created. They improve recognition and scanning across existing module surfaces. |
| P1 | Search-state illustration family: `search` and `no-results` | Created. Both states exist in `/search` and are repeated user moments. |
| P2 | Evidence-chain/source-record diagram | Not created. Current four-step workflow rows are already clear. |
| P2 | 404 motif | Not created. The page is clear and a motif would add decoration without value. |
| P3 | Onboarding, hero art, error/success art, decorative patterns, photography | Not created. No real flow or gap justifies them. |

---

## 3. Illustration and icon system

The system uses one hand-authored SVG language:

- Grid: `24×24` for module icons; `120×80` for compact state illustrations.
- Stroke: `1.75` for module icons; `1.5`/`2` for state illustration structure and focal elements.
- Geometry: rounded corners, open paths, even visual density, no perspective.
- Color: `currentColor` in React, with token classes where a state illustration needs multiple roles.
- Roles: emerald for active/focal elements, line token for supporting structure, accessible gold for a single quiet accent.
- No gradients, shadows, textures, photorealism, mascots, calligraphy-as-art, or religious text inside artwork.
- All icons and illustrations are decorative in the accessibility tree: `aria-hidden="true"` and `focusable="false"`. Adjacent text carries the meaning.

This is a supporting visual language, not a second brand identity. The approved Noor arch and open-book symbol remains the only logo symbol.

---

## 4. Assets created

| Asset | Source | Purpose |
|---|---|---|
| Module icon family | `src/lib/product/module-icons.ts` | Single-source path data for all eight module icons. |
| `ModuleIcon` | `src/components/product/ModuleIcon.tsx` | Reusable, responsive, `currentColor` React SVG. |
| Search state illustrations | `src/components/product/StateIllustration.tsx` | Two variants: `search` and `no-results`. |
| Product asset tests | `tests/unit/product-assets.test.ts` | Verifies family consistency, token-only styling, and integration. |

No standalone exports or raster copies were created because there is no non-app use for these assets. The React SVG components are the authoritative, scalable asset files.

### Module icon meanings

| Slug | Visual cue |
|---|---|
| `quran` | Open book with a clear spine and quiet page marks. |
| `hadith` | Indexed record card with ordered lines. |
| `teachings` | Stacked teaching panels. |
| `daily-life` | Day planner/calendar grid. |
| `dua` | Cupped hands around a quiet vertical accent. |
| `concepts` | Connected foundation nodes. |
| `myth-vs-fact` | Split comparison with a check mark on the fact side. |
| `prophets` | Guided path with a waypoint star. |

The icons are conceptual wayfinding cues only. They do not depict or claim verified religious content.

---

## 5. Integration locations

| Asset | Usage location | Reason |
|---|---|---|
| `ModuleIcon` | `src/components/content/ModuleGrid.tsx` | Identifies each module card before its eyebrow. |
| `ModuleIcon` | `src/components/content/ModulePage.tsx` | Confirms the current module beside its badge and title. |
| `ModuleIcon` | `src/app/(public)/search/page.tsx` | Helps scan the module filter pills. |
| `HomeIcon` | `src/components/layout/GlobalNavigation.tsx` | Gives the shared sidebar and mobile drawer one coherent navigation icon family. |
| `StateIllustration variant="search"` | `/search` initial empty panel | Shows that the area is waiting for a query. |
| `StateIllustration variant="no-results"` | `/search` zero-hit panel | Distinguishes no matches from invalid input or failure. |

`StatePanel` accepts an optional `illustration` prop, so error and loading states remain unchanged.

Not integrated: desktop header, footer, homepage section headings, dashboard, admin, auth, and 404. Existing text and controls are sufficient there; adding art would clutter or imply unavailable functionality.

---

## 6. Naming conventions

- Module geometry data: `MODULE_ICON_PATHS`, keyed by the exact `ModuleSlug`.
- Component names: noun-first and purpose-specific — `ModuleIcon`, `StateIllustration`.
- State variants: kebab-case strings — `search`, `no-results`.
- New product assets must reuse an existing `ModuleSlug` or a documented `StateIllustrationVariant`; do not create one-off names per page.

To add a product asset later:

1. Confirm a real UI state or workflow needs it.
2. Add geometry to the closest existing system, not a new visual language.
3. Keep it decorative unless the visual itself carries unique meaning; if it does, provide an accessible label.
4. Add a unit test and verify at mobile and desktop widths.
5. Update this document.

---

## 7. Assets intentionally not created

- No second logo or variation of the approved arch-and-book symbol.
- No social media, advertisement, campaign, or banner assets.
- No onboarding sequence; no onboarding flow exists.
- No success illustration; no meaningful success screen exists.
- No error illustration; validation copy and the error token already communicate the state.
- No loading illustration; the existing skeleton is sufficient if async search is introduced.
- No module illustrations beyond the shared icon family.
- No decorative patterns, photography, hero artwork, or mascots.
- No raster exports of product icons; inline SVG is the only delivery format in use.

---

## 8. Future recommendations

- If async search is introduced, reuse `StatePanel variant="loading"` and its skeleton; do not add new art.
- If a real welcome/preference setup flow is introduced, design it as a separate sequence derived from the same 24px line language and document it here first.
- If the source-first workflow needs more scanning support, consider one restrained evidence-chain diagram using existing bordered-card geometry and token colors.
- If desktop navigation becomes hard to scan, `ModuleIcon` can be added to existing links without changing breakpoints, but only after a measured usability need is confirmed.
- Keep all future product art outside religious claim territory: no Quranic text, Hadith text, authenticity grades, endorsements, statistics, or authority imagery inside artwork.

---

## 9. Verification

Recorded results:

- `npm run check` passed: typecheck, lint, `102 passed | 3 skipped`, and production build.
- Browser rendering at `1440×900` and `390×844`: no page errors and no horizontal overflow.
- Desktop `/quran`: 9 visible module icons in `main`, all non-zero sized, all emerald `rgb(7, 91, 70)`.
- Desktop `/search`: 8 module filter icons; only `search` illustration on the initial state and only `no-results` illustration after a zero-hit query.
- Mobile navigation: 8 visible module icons at `24×24`; decorative attributes present on all 17 rendered product SVGs.
- Search illustration uses only line `rgb(222, 217, 203)`, primary `rgb(7, 91, 70)`, and accessible gold `rgb(122, 91, 31)`.
- Screenshots were captured at desktop and mobile widths for homepage, module page, search state, and mobile navigation.

Verification checklist:

- `npm run typecheck`
- `npm run lint`
- `npm run test`
- `npm run build`
- Browser check at desktop and mobile widths for `/`, `/search`, one module route, and mobile navigation.
- Confirm every module icon is decorative, visible, and does not shift card or pill layout.
- Confirm both search illustrations render only in their intended states.
- Confirm no inline asset introduces a new hex color, gradient, shadow, or competing symbol.
