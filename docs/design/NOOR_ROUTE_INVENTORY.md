# Noor route inventory

This inventory is based on the App Router files currently present in `src/app`. It is the route-audit source of truth for the global UI rollout.

## Visual route inventory

| Route | Name / module | Type | Shared layout | Navigation group | Existing function | Desktop | Tablet | Mobile | Destination | Status |
|---|---|---|---|---|---|---|---|---|---|---|
| `/` | Home | Public | `AppFrame` | Home | Homepage, module discovery and value summary | Verified | Verified | Verified | Home | Complete |
| `/quran` | Quran | Public module | `AppFrame` | Quran | Module landing structure | Verified | Verified | Verified | Quran | Complete |
| `/hadith` | Hadith | Public module | `AppFrame` | Hadith | Module landing structure | Verified | Verified | Verified | Hadith | Complete |
| `/teachings` | Teachings | Public module | `AppFrame` | Teachings | Module landing structure | Verified | Verified | Verified | Teachings | Complete |
| `/daily-life` | Daily Life | Public module | `AppFrame` | Daily Life | Module landing structure | Verified | Verified | Verified | Daily Life | Complete |
| `/categories` | Categories | Public discovery | `AppFrame` | Categories | Purpose-led module and tool directory | Verified | Verified | Verified | Categories | Complete |
| `/dua` | Dua | Public module | `AppFrame` | Categories | Module landing structure | Verified | Verified | Verified | Dua | Complete |
| `/concepts` | Concepts | Public module | `AppFrame` | Categories | Module landing structure | Verified | Verified | Verified | Concepts | Complete |
| `/myth-vs-fact` | Myth vs Fact | Public module | `AppFrame` | Categories | Module landing structure | Verified | Verified | Verified | Myth vs Fact | Complete |
| `/prophets` | Prophets | Public module | `AppFrame` | Categories | Module landing structure | Verified | Verified | Verified | Prophets | Complete |
| `/search` | Search | Public tool | `AppFrame` | Categories | Demonstration search and module filters | Verified | Verified | Verified | Search | Complete |
| `/donate` | Support | Public informational | `AppFrame` | Categories | Donation status and safeguards | Verified | Verified | Verified | Support | Complete |
| `/privacy` | Privacy | Public legal | `AppFrame` | None | Policy copy | Verified | Verified | Verified | Privacy | Complete |
| `/terms` | Terms | Public legal | `AppFrame` | None | Terms copy | Verified | Verified | Verified | Terms | Complete |
| `/login` | Login | Auth | Auth layout | None | Credentials form | Verified | Verified | Verified | Login | Complete; intentional sidebar exception |
| `/register` | Register | Auth | Auth layout | None | Registration form | Verified | Verified | Verified | Register | Complete; intentional sidebar exception |
| `/forgot-password` | Password reset | Auth | Auth layout | None | Recovery status | Verified | Verified | Verified | Reset | Complete; intentional sidebar exception |
| `/dashboard` | Dashboard | Protected account | `AppFrame` | Account | Role-aware account shell | Redirect verified | Redirect verified | Redirect verified | Dashboard | Layout complete; authenticated content blocked locally |
| `/admin` | Administration | Protected account | `AppFrame` | Account | Role-protected admin shell | Redirect verified | Redirect verified | Redirect verified | Administration | Layout complete; authenticated content blocked locally |
| `/_not-found` | Not found | Error | Root standalone | None | Recovery links | Verified | Verified | Verified | Recovery | Complete; intentional sidebar exception |

API, metadata, proxy, authentication handler and asset paths are not visual application destinations and are outside this navigation rollout.

## Layout boundaries

- Public routes and protected account routes use `AppFrame` → `AppShell` → one shared `GlobalSidebar` plus one shared mobile drawer.
- Auth routes intentionally use the focused split auth layout and never render the sidebar.
- The global 404 intentionally uses a standalone recovery layout.
- Public and authenticated route groups use `PageLoading` for route-level loading states.

## Categories organization

| Group | Existing modules and tools |
|---|---|
| Sacred sources | Quran, Hadith |
| Learning and character | Teachings, Concepts, Prophets |
| Everyday practice | Daily Life, Dua |
| Clarity and discovery | Myth vs Fact, Search, Support the project |

The primary navigation is exactly: Home, Quran, Hadith, Teachings, Daily Life, Categories. Categories owns the grouped secondary modules and discovery tools. The old `More` disclosure has been removed.

## Verification scope

- Desktop: `1440×1000` and `1024×900`.
- Tablet: `768×1024`.
- Mobile: `390×844`.
- Automated route pass checked HTTP response, single `h1`, horizontal overflow, approved navigation labels, absence of `More`, and expected active state.
- Dashboard and admin were checked as unauthenticated requests; both redirect to `/login`. Authenticated page content still requires a configured Auth.js session and local secret.
