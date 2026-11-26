# NOOR Application — Complete Inventory (as of inventory date)

## Root Layouts
1. src/app/layout.tsx — Root App Router layout
2. src/app/(auth)/layout.tsx — Authenticated session layout
3. src/app/(public)/layout.tsx — Public (unauthenticated) layout
4. src/app/(app)/layout.tsx — App interior layout
5. src/components/layout/Logo.tsx — Logo component
6. src/components/layout/SiteHeader.tsx — Header component
7. src/components/layout/SiteFooter.tsx — Footer component
8. src/components/layout/LanguageSelector.tsx — Locale selector
9. src/components/layout/MobileNav.tsx — Mobile navigation
10. src/components/content/ModuleGrid.tsx — Module grid display
11. src/components/content/ModulePage.tsx — Module page shell

## Public (Unauthenticated) Routes — /(public)
12. src/app/(public)/page.tsx — Homepage / main entrance
13. src/app/(public)/search/page.tsx — Search page
14. src/app/(public)/quran/page.tsx — Quran module
15. src/app/(public)/hadith/page.tsx — Hadith module
16. src/app/(public)/teachings/page.tsx — Teachings module
17. src/app/(public)/concepts/page.tsx — Concepts module
18. src/app/(public)/myth-vs-fact/page.tsx — Myth vs Fact module
19. src/app/(public)/prophets/page.tsx — Prophets module
20. src/app/(public)/daily-life/page.tsx — Daily Life module
21. src/app/(public)/dua/page.tsx — Dua module
22. src/app/(public)/privacy/page.tsx — Privacy page
23. src/app/(public)/terms/page.tsx — Terms page
24. src/app/(public)/donate/page.tsx — Donate page (payments disabled)

## Authenticated (App Interior) Routes — /(app)
25. src/app/(app)/dashboard/page.tsx — Dashboard with admin link
26. src/app/(app)/admin/page.tsx — Admin protected page

## Authentication Routes — /auth
27. src/app/(auth)/login/page.tsx — Login page
28. src/app/(auth)/register/page.tsx — Registration page
29. src/app/(auth)/forgot-password/page.tsx — Forgot password page
30. src/app/api/auth/[...nextauth]/route.ts — NextAuth API routes

## API Routes — /api/v1
31. src/app/api/v1/health/route.ts — Health check endpoint
32. src/app/api/v1/search/route.ts — Search API endpoint
33. src/app/api/v1/auth/register/route.ts — Registration API
34. src/app/api/v1/auth/[...nextauth]/route.ts — Auth.js credentials API
35. src/app/api/v1/corrections/route.ts — Corrections API

## Components (reusable UI)
36. src/components/content/DemoNotice.tsx — Demo status disclaimer
37. src/components/content/FaqSection.tsx — FAQ section with JSON-LD
38. src/components/ui/Buttons — Button, Badge, Card, SectionHeading, StatePanel, ActionLink
39. src/components/ui/StatePanel.tsx — State panel component
40. src/components/layout/ — Logo, Header, Footer, LanguageSelector, MobileNav

## Module Pages (actual content pages)
41. src/app/(public)/page.tsx — Main homepage (approved design benchmark)
42. src/app/(public)/quran/page.tsx — Quran module page
43. src/app/(public)/hadith/page.tsx — Hadith page
44. src/app/(public)/teachings/page.tsx — Teachings page
44. src/app/(public)/concepts/page.tsx — Concepts page
45. src/app/(public)/myth-vs-fact/page.tsx — Myth vs Fact page
46. src/app/(public)/prophets/page.tsx — Prophets page
46. src/app/(public)/daily-life/page.tsx — Daily Life page
46. src/app/(public)/dua/page.tsx — Dua page
46. src/app/(public)/search/page.tsx — Search results page
46. src/app/(public)/teachings/page.tsx — Teachings page

## Empty/Loading/Error States
51. src/app/(app)/loading.tsx — Loading state
52. src/app/(public)/loading.tsx — Public loading state
53. src/app/not-found.tsx — 404 page

## Design System Artifacts
53. docs/design/NOOR_BRAND_GUIDELINES.md — Brand guidelines (rewritten)
54. docs/design/NOOR_VISUAL_AUDIT.md — Visual audit (Step 1, historical)
55. docs/design/NOOR_PRODUCT_ASSETS.md — Product assets doc
55. docs/phase-1.2-progress.md — Phase 1.2 progress records
56. docs/phase-1.1-audit-report.md — Phase 1.1 audit
57. docs/full-project-status-audit.md — Full project audit
58. docs/implementation-report.md — Implementation report (just reconciled)
59. docs/implementation-roadmap.md — Roadmap document
60. docs/deployment/deployment-guide.md — Deployment guide