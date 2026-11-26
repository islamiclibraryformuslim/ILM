# Noor global UI rollout tracker

Last updated: 2026-11-25

## Route completion tracker

| Route | Module | Global navigation | Destination | Active state | Categories access | Desktop | Tablet | Mobile | Accessibility | UI redesign | Tests | Notes |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `/` | Home | Verified | Verified | Verified | Verified | Verified | Verified | Verified | Verified | Complete | Pass | Homepage benchmark retained inside global sidebar shell |
| `/quran` | Quran | Verified | Verified | Verified | Verified | Verified | Verified | Verified | Verified | Complete | Pass | Shared module page |
| `/hadith` | Hadith | Verified | Verified | Verified | Verified | Verified | Verified | Verified | Verified | Complete | Pass | Shared module page |
| `/teachings` | Teachings | Verified | Verified | Verified | Verified | Verified | Verified | Verified | Verified | Complete | Pass | Shared module page |
| `/daily-life` | Daily Life | Verified | Verified | Verified | Verified | Verified | Verified | Verified | Verified | Complete | Pass | Shared module page |
| `/categories` | Categories | Verified | Verified | Verified | Verified | Verified | Verified | Verified | Verified | Complete | Pass | Purpose-led directory of real modules and tools |
| `/dua` | Dua | Verified | Verified | Verified | Verified | Verified | Verified | Verified | Verified | Complete | Pass | Categories-owned route |
| `/concepts` | Concepts | Verified | Verified | Verified | Verified | Verified | Verified | Verified | Verified | Complete | Pass | Categories-owned route |
| `/myth-vs-fact` | Myth vs Fact | Verified | Verified | Verified | Verified | Verified | Verified | Verified | Verified | Complete | Pass | Categories-owned route |
| `/prophets` | Prophets | Verified | Verified | Verified | Verified | Verified | Verified | Verified | Verified | Complete | Pass | Categories-owned route |
| `/search` | Search | Verified | Verified | Verified | Verified | Verified | Verified | Verified | Verified | Complete | Pass | Categories-owned tool |
| `/donate` | Support | Verified | Verified | Verified | Verified | Verified | Verified | Verified | Verified | Complete | Pass | Categories-owned tool |
| `/privacy` | Privacy | Verified | Verified | N/A | Verified | Verified | Verified | Verified | Verified | Complete | Pass | Legal reading layout |
| `/terms` | Terms | Verified | Verified | N/A | Verified | Verified | Verified | Verified | Verified | Complete | Pass | Legal reading layout |
| `/login` | Login | Exempt | Verified | N/A | N/A | Verified | Verified | Verified | Verified | Complete | Pass | Intentional auth-layout exception |
| `/register` | Register | Exempt | Verified | N/A | N/A | Verified | Verified | Verified | Verified | Complete | Pass | Intentional auth-layout exception |
| `/forgot-password` | Reset | Exempt | Verified | N/A | N/A | Verified | Verified | Verified | Verified | Complete | Pass | Intentional auth-layout exception |
| `/dashboard` | Dashboard | Verified | Redirect verified | N/A | Verified | Redirect verified | Redirect verified | Redirect verified | Verified | Complete | Pass | Authenticated content requires Auth.js session/secret |
| `/admin` | Administration | Verified | Redirect verified | N/A | Verified | Redirect verified | Redirect verified | Redirect verified | Verified | Complete | Pass | Authenticated content requires Auth.js session/secret |
| `/_not-found` | Not found | Exempt | Verified | N/A | N/A | Verified | Verified | Verified | Verified | Complete | Pass | Intentional standalone recovery layout |

## Navigation model

- Primary navigation: Home, Quran, Hadith, Teachings, Daily Life, Categories.
- `More` is removed from the application.
- Desktop uses one persistent forest sidebar with brand, primary navigation, search, language selection, account links and registration action.
- Tablet and mobile use the same navigation model through one drawer with the same labels and active-state logic.
- Active states use exact route ownership plus nested-path matching, not generic substring matching.
- Categories owns `/categories`, `/dua`, `/concepts`, `/myth-vs-fact`, `/prophets`, `/search` and `/donate`.

## Design system rollout

- Shared shell: `AppFrame` → `AppShell` → `GlobalSidebar` / `MobileGlobalNavigation`.
- Shared page system: `PageHero`, `Breadcrumbs`, `ReadingPanel`, `SectionHeading`, `Card`, `Badge`, `StatePanel`, `FormField`, `FormMessage`, `ActionLink`.
- Public modules share `ModulePage` and `ModuleGrid`.
- Auth forms share the new field and message primitives.
- Public and protected route groups use `PageLoading`.
- Local SVG artwork remains the only imagery source.

## Verification

- `npm run typecheck`: pass.
- `npm run lint`: 0 errors; 14 `<img>` advisory warnings.
- `npm run test`: 104 passed, 3 skipped.
- `npm run test:e2e`: 21 passed.
- `npm run build`: pass with 22 static pages generated.
- Automated browser audit: all 19 visual routes plus the global 404 passed at desktop `1440×1000`, tablet `768×1024` and mobile `390×844` for response, single `h1`, horizontal overflow, approved navigation labels, absence of `More`, and active-state expectations.
- Additional width audit at `1024×900` and `1280×900`: no horizontal overflow.
- Protected routes redirect to `/login` without a session. Authenticated dashboard/admin content was not visually exercised.

## Known limits

- `<img>` lint warnings remain for decorative local SVGs and homepage artwork.
- Next.js development tooling emits CSP console noise for inline styles; the production build succeeds, but the browser audit was run against the development server.
- Authenticated dashboard/admin rendering requires a local Auth.js secret and session.
