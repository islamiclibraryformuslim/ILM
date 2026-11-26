# Noor UI Audit — 2026-11-25

## Scope and reference

Inspected the current working tree, recent commits, route/layout files, shared UI components, global Tailwind tokens, local artwork, and the written design direction. The current redesign is present as uncommitted working-tree changes; the latest commit (`953327c`) is documentation, and the preceding commits concern platform/security foundations. No homepage screenshot or Figma frame is checked into `docs/assets` (that directory contains two logo graphics), so visual comparison uses `docs/design/NOOR_IMMERSIVE_DESIGN_DIRECTION.md` as the approved reference.

The rendered app was inspected in the in-app browser at desktop `1440×900` and mobile `390×844`. Routes checked in the browser include `/`, `/search`, and `/quran`; other route wrappers and layouts were reviewed in source. All local homepage artwork loaded on `/`, Geist was active, and no horizontal overflow was observed at either viewport. The homepage hero, artwork, and five feature cards match the written immersive direction.

## Findings, prioritized

| Priority | Problem | Route/component affected | Root cause | Recommended fix |
|---|---|---|---|---|
| P1 — Major | Mobile navigation is clipped on inner routes and after the homepage header becomes blurred. Opening the menu does set `aria-expanded`, moves focus to Close, and locks body scrolling, but the visible panel is only the 64px header tall; menu links are clipped. | `SiteHeader` / `MobileNav`; reproduced on `/quran` at `390×844` | `MobileNav` renders a `position: fixed; inset: 0` panel inside the fixed header. The header’s `backdrop-filter` (`backdrop-blur-md`) establishes a containing block for fixed descendants, so the panel is positioned and clipped relative to the header. | Render the overlay in a portal attached to `document.body`, preserving the approved blurred header treatment and existing focus/scroll behavior. |
| P1 — Major | Header branding and navigation have poor contrast on non-home routes: the light surface is `rgb(248, 244, 240)`, while the logo wordmark and hamburger icon are white. Desktop primary links use the same light-on-light treatment. | `SiteHeader` and `Logo`; `/search`, `/quran`, and all public routes using `AppFrame` | The non-home branch applies `bg-brand-surface-dark`, whose token value is light ivory (`#f8f4f0`), while `Logo tone="dark"` and `MobileNav tone="dark"` intentionally render light foregrounds. | Give the dark-tone header a forest background and declare its dark brand surface for focus styling. |
| P2 — Moderate | The skip-link text color utility does not apply, leaving its text to inherit the page color against the green focused background and weakening keyboard-focus contrast. | `AppFrame` skip link; all public and authenticated app routes | The class is written as `focus-text-brand-surface`; Tailwind’s variant syntax requires `focus:text-brand-surface`. | Correct the utility variant and verify the focused skip link on the dark header/home surface. |
| P2 — Moderate | The 404 page lacks a main landmark and skip link, unlike the shared app shell. | Root `not-found.tsx`; unmatched routes | The special root-level not-found page renders a bare `Container`, bypassing `AppFrame`'s `main#main-content` and skip link. | Add the same skip-link affordance and a `main#main-content` landmark while preserving the standalone 404 design. |
| P1 — Environment blocker | `/dashboard` and `/admin` remain on the loading skeleton instead of completing their protected-route check in this local run. | `/(app)/dashboard`, `/(app)/admin`; `requireUserWithFreshRoles` | The browser server log reports Auth.js `MissingSecret: Please define a secret`; the running dev server has no `AUTH_SECRET`, so the server component errors before the unauthenticated redirect can render. | Configure a valid local development `AUTH_SECRET` (and required environment values) and restart the dev server; no UI/backend logic change is indicated by this evidence. |

## Notes on unaffected areas and limits

- Homepage desktop/mobile geometry was sound in the inspected sizes: no horizontal overflow, primary action visible on mobile, and all observed local SVG assets loaded.
- Browser route checks covered `/`, all eight module routes, `/search`, `/donate`, `/privacy`, `/terms`, `/login`, `/register`, `/forgot-password`, `/dashboard`, `/admin`, and an unmatched route. The shared module pages use `ModulePage`; public/auth route headings and layouts rendered without horizontal overflow. The dashboard/admin exception is detailed above.
- The redesign moves dashboard/admin pages into `src/app/(app)/...`; route groups do not alter their public URLs. No backend changes are recommended.
- The older `docs/design/NOOR_VISUAL_AUDIT.md` findings about Geist falling back and missing assets describe an earlier state; they are not reproduced in the current tree. The current computed body font is Geist and the current homepage artwork loaded.
- The first pass did not include a route-wide browser sweep; follow-up inspection covered all public/auth screens, all shared module routes, and protected/error routes as listed above.

## Fixes applied and verification

- **P1 mobile menu:** `MobileNav` now renders its open overlay through a portal on `document.body`, so the fixed panel is no longer constrained by the header's backdrop filter. Browser check on `/quran` at `390×844` confirmed a body-level panel spanning the full `844px` viewport, visible links, scroll lock, and focus on the close control; closing returned focus to the trigger.
- **P1 route header:** non-home headers now use the forest surface with `data-brand-surface="dark"`. At desktop `1440×900`, `/quran` computed to forest `rgb(18, 60, 50)` with white logo/navigation foregrounds and no horizontal overflow. The mobile header/menu was also checked at `390×844`.
- **P2 skip link:** corrected the focus text utility. Keyboard Tab on `/quran` showed a visible skip link with white text on primary green and a visible focus ring.
- **P2 404 accessibility:** added the skip link and `main#main-content` to the root not-found page without changing its visual treatment. The unmatched route was confirmed in the browser with its existing heading and return/search links.

### Checks

- `npm run lint` — passed, 0 errors; 13 `<img>` optimization warnings remain for local SVGs.
- `npm run typecheck` — passed after the production build refreshed stale generated route validators that still referenced the former root `/admin` and `/dashboard` page files.
- `npm run test -- --maxWorkers=4` — passed: 16 files passed, 1 skipped; 104 tests passed, 3 skipped. The first parallel run had one unrelated 5-second security-test timeout under worker contention; the reduced-worker rerun passed.
- `npm run build -- --webpack` — passed and generated all 21 pages, including `/admin` and `/dashboard`. The default `npm run build` (Turbopack) panicked while spawning a child process for the Geist CSS module (`node process exited before we could connect`, exit code 0); the Webpack build completed successfully.
- `npm run test:e2e` — attempted against the existing local app but did not start tests. Playwright tried to launch its configured Next dev server while PID 24980 already owned the repo's dev-server lock on port 3000; Next rejected the second dev process. Browser interaction checks above provide rendered verification for the affected states.

## Remaining

The Playwright E2E suite still needs a clean server/worktree so its configured `webServer` can start without the existing dev process lock. The default Turbopack build failure also remains an environment/tooling issue; the Webpack production build passes. No backend or data behavior was changed.

The protected dashboard and admin screens also remain blocked in this local environment by the missing `AUTH_SECRET`; supply valid development configuration and repeat those checks.
