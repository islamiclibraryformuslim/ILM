# Noor global UI audit

## Findings

1. The prior shared header had two information architectures: homepage links were anchor-led (`Explore`, `Learn`, `Tools`, `About`), while interior routes used module links plus a `More` disclosure. This made the primary structure route-dependent.
2. `More` concealed four real modules without a dedicated discovery destination. No Categories route existed.
3. The fixed top header forced every content page to reserve top padding and did not create a stable desktop navigation frame.
4. Mobile navigation was structurally separate from desktop navigation and previously suffered a backdrop-filter containing-block bug. That bug was fixed in the preceding audit, but its information architecture still reflected the old module list.
5. Auth routes use an intentionally separate centered form layout. Dashboard and admin are protected routes using the shared app shell; their local visual verification is blocked by the running development environment lacking `AUTH_SECRET`.
6. The public routes use shared module and UI components. Their visual hierarchy is already broadly aligned with the Noor palette; the main consistency gap is shell-level navigation and discovery.

## Prioritized rollout

| Priority | Change | Scope |
|---|---|---|
| P1 | One shared desktop sidebar and mobile drawer with the six approved destinations | Public and authenticated app layouts through `AppFrame` |
| P1 | Dedicated Categories page for actual secondary modules and existing tools | `/categories` |
| P1 | Route-aware active states and removal of `More` | Shared navigation |
| P2 | Replace fixed-header content offset with sidebar-aware main area | `AppFrame` |
| P2 | Route-by-route visual and responsive verification | All visual routes |

## Architecture plan

- Keep `AppFrame` as the global boundary for public and authenticated application routes.
- Replace the desktop header with a persistent, static-width forest sidebar. On mobile, retain the existing drawer interaction but source it from the same navigation model.
- Use exact route ownership rules for active states: each primary route owns its exact module path; Categories owns `/categories` and the grouped secondary modules. This avoids generic substring matching.
- Add `/categories` as a server route with a grouped, link-only discovery surface.
- Leave auth pages and the standalone 404 intentionally outside the sidebar. They retain their focused form/recovery layouts.

## Resolution status

Implemented and verified:

- One shared `GlobalSidebar` and one shared `MobileGlobalNavigation` are rendered by `AppShell` for every public and protected application route.
- Primary navigation is exactly Home, Quran, Hadith, Teachings, Daily Life, Categories; `More` has been removed.
- Categories is a real `/categories` route linking only to existing modules and tools, grouped by purpose.
- Active states use exact route ownership and nested-path matching. Categories owns the secondary modules plus Search and Support.
- The public and authenticated route groups both use `AppFrame`; auth pages and the 404 remain intentional exceptions.
- Route-level loading states use `PageLoading` in both application route groups.
- The full route audit, responsive checks and final status are tracked in `NOOR_ROUTE_INVENTORY.md` and `NOOR_GLOBAL_UI_ROLLOUT.md`.
