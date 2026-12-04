# Phase 0.5 Reference Verification

Audit date: 2026-11-28

## Scope

This document closes the reference-verification gaps that could be closed without a browser. It verifies the original Quran.com structural audit against official public pages, API documentation, developer terms, and read-only repository evidence.

This is not a browser inspection, visual comparison, or interaction test. No Quran.com content, code, assets, audio, fonts, or branding was copied into the repository.

Verification levels:

- **Observed**: directly present in fetched public page text or repository source.
- **Described**: stated in official page text but not interactively exercised.
- **Search-result excerpt**: returned by web search from an official source but not independently rendered in this audit.
- **Inferred**: reasonable planning interpretation, not proof of production behavior.
- **Unverified**: not observable with available tooling or not exercised.

## Tooling and evidence limits

- Available tooling: read-only repository inspection, `webfetch`, and `websearch`.
- Unavailable tooling: browser automation/computer use, authenticated sessions, screenshot capture, viewport rendering, audio playback, and JavaScript interaction testing.
- Prior static fetch output was reused where already captured; no browser rendering was added.
- No screenshots were captured.
- No viewport matrix was recorded.
- No login, personalization, bookmark, history, notification, translation-switch, tafsir-tab, search-result, reciter-playback, or mobile-panel interaction was exercised.
- Any statement below that says “Observed” means observed in static fetched text or source code only.

## Official reference pages re-checked

| Source | Result | Verification |
|---|---|---|
| `https://quran.com/developers` | Official APIs are described for Quran text, translations, tafsir, recitations, bookmarks, notes, reflections, reading history, streaks, and collections; links to API docs, dev console, and apps are present | Observed |
| `https://api-docs.quran.foundation/` | API documentation target is active and formalizes developer terms, FAQ, connected apps, API reference, and content-sync guidance | Observed |
| `https://api-docs.quran.foundation/legal/developer-terms` | Fetched last updated `2026-11-20`; defines QF Content and Derived Materials and imposes use/redistribution restrictions | Observed |
| `https://api-docs.quran.foundation/docs/tutorials/faq` | APIs are free; no fixed rate limits are currently stated; HTTP `429` and `Retry-After` must be honored; pre-live content is limited; user APIs require Quran ID | Observed |
| `https://api-docs.quran.foundation/docs/connected-apps` | Connected Apps / Quran App Store / Quran ID / AI requirements and review responsibilities are documented; version `1.1`, effective `2026-10-28` | Observed |
| `https://api-docs.quran.foundation/docs/api-reference` | API families include Content APIs, Search APIs, User APIs, OAuth2 APIs, and pre-live User APIs | Observed |
| `https://api-docs.quran.foundation/docs/tutorials/content-sync/full-copies-and-recovery/` | Full-copy resources are documented for mushafs, canonical text, translations, word-by-word data, transliterations, tafsirs, recitations, chapter recitations, and articles | Observed |

## Reference shell and discovery verification

| Area | Finding | Verification |
|---|---|---|
| Homepage title | `Read, Listen & Study the Noble Quran in English - Quran.com` was previously captured | Observed from prior static fetch |
| Header | Logo, sign-in link, and language selector were previously captured | Observed from prior static fetch |
| Homepage cards | Start Reading, My Quran, Al-Fatihah, and reading-goal sign-in link were previously captured | Observed from prior static fetch |
| Learning plans | `https://quran.com/learning-plans` was previously captured as a catalog/filter/card surface | Observed from prior static fetch |
| Explore/topics | `https://quran.com/explore` was previously captured as a topic/article page | Observed from prior static fetch |
| Calendar | `https://quran.com/calendar` was previously captured with Quran-in-a-Year/Hijri context | Observed from prior static fetch |
| Duas | `https://quran.com/duas` was previously captured as a dua catalog with search/category filters | Observed from prior static fetch |
| Signed-in state | Account-specific chrome and personalized state were not available | Unverified |
| Card/filter behavior | Clicking, filtering, saving, and progress tracking were not exercised | Unverified |

The prior static text contained repeated header fragments. This remains treated as extraction behavior, not evidence of duplicated production UI.

## Quran reader family verification

| URL/pattern | Finding | Verification |
|---|---|---|
| `https://quran.com/1` | Previously normalized/redirected toward a named surah path | Observed from prior static fetch |
| `https://quran.com/al-fatihah` | Surah page title, H1, alternate name, `Listen`, `Info`, `Translation`, verse blocks, and tafsir/lessons/reflections links were captured | Observed from prior static fetch |
| `https://quran.com/1:1` | Previously normalized/redirected to `/al-fatihah/1` | Observed from prior static fetch |
| `https://quran.com/al-fatihah/1` | Ayah page with Page/Juz links, word-by-word display, translation, `Continue Reading`, tafsir content, `View Tafsirs`, and `Read in Context` was captured | Observed from prior static fetch |
| `https://quran.com/juz/1` | Juz reading layout was captured | Observed from prior static fetch |
| `https://quran.com/page/1` | Mushaf/page-style reading layout was captured | Observed from prior static fetch |
| `https://quran.com/al-fatihah/info` | Surah information page with revelation metadata and explanatory sections was captured | Observed from prior static fetch |
| `https://quran.com/al-fatihah/1/tafsirs/en-tafisr-ibn-kathir` | Tafsir page with tabs/layers, `Aa` control, and language/source selectors was captured | Observed from prior static fetch |
| Translation switching | Selector labels were captured; behavior was not exercised | Unverified |
| Audio playback | Playback, offsets, download, and ayah highlighting were not exercised | Unverified |
| Tajweed rendering | Rendered output and controls were not exercised | Unverified |
| Study Mode behavior | Described by official product-update pages but not interactively exercised | Described |

Arabic text, translation text, tafsir text, and audio files were not copied into this repository.

## Search verification

| Area | Finding | Verification |
|---|---|---|
| `https://quran.com/search?q=mercy` | Page title was previously captured | Observed from prior static fetch |
| Result cards, filters, snippets, and matching | Not present in the static output; no browser interaction was available | Unverified |
| Ranking and exact/fuzzy behavior | No evidence gathered | Unverified |
| Keyboard/search-as-you-type behavior | No evidence gathered | Unverified |

No search behavior should be treated as a verified requirement beyond the existence of a search route/title.

## Audio, reciters, and radio verification

| Area | Finding | Verification |
|---|---|---|
| `https://quran.com/reciters` | Reciter profiles and links were previously captured | Observed from prior static fetch |
| `https://quran.com/reciters` | Online listening and MP3 download were described by page text | Described |
| `https://quran.com/radio` | Curated stations were previously captured | Observed from prior static fetch |
| Playback/download/buffering | Not exercised | Unverified |
| Ayah highlighting from timestamps | Not exercised; rights and accuracy remain unresolved | Unverified |

No audio rights are established by the presence of public player labels or official API docs.

## Personalization verification

| Area | Finding | Verification |
|---|---|---|
| Study Mode | Official update text describes ayah navigation, word meanings, pronunciation, tafsir/reflections/related verses, bookmark/copy/share/continue, guest and logged-in use, desktop and mobile | Described |
| Collections | Official update text describes saving verses, collection creation, removal, and smart sorting | Described |
| Translation reading mode | Official update text describes continuous book-style reading and 100+ translations | Described |
| Reading history/bookmarks/notifications | Web-search excerpts mention recent product updates | Search-result excerpt |
| Actual account behavior | Not exercised; no login or private account access was used | Unverified |

Personalized behavior must remain out of scope until it can be inspected in an approved browser/auth environment.

## Developer terms verification

| Topic | Finding | Verification |
|---|---|---|
| API cost | Developer FAQ states APIs are free | Observed |
| Rate limits | FAQ states no fixed rate limits currently; HTTP `429`/`Retry-After` must be honored with backoff/jitter | Observed |
| Pre-live content | FAQ states pre-live Content API covers Al-Fatihah and Al-Baqarah only | Observed |
| Read-only content APIs | Content APIs are read-only; User APIs require Quran ID | Observed |
| QF Content | Developer Terms define Quran text, translations, metadata, audio, reflections, and other API content as QF Content | Observed |
| Derived Materials | Terms define excerpts, compilations, indexes, embeddings, annotations, summaries, transformed media, and AI-generated outputs that reproduce/reconstruct QF Content as Derived Materials | Observed |
| Redistribution | Web-search excerpt from official FAQ states raw API/QF content may not be sold, sublicensed, or redistributed as a dataset, data feed, API, or content package | Search-result excerpt |
| Ads and clips | Web-search excerpt states ads are allowed with conditions and user verse images/cards/short clips are allowed with credit | Search-result excerpt |
| Audio hosts | Web-search excerpt states named audio hosts are covered by Developer Terms | Search-result excerpt |
| Full copies | Official content-sync docs list bulk resources and note which resources do or do not include mushaf pages or font/image files | Observed |

API access is not redistribution permission. No production API key, download, or bulk content ingestion was attempted.

## ILM repository evidence reconciliation

| Topic | Finding | Evidence |
|---|---|---|
| Shared public/app shell | `AppFrame` provides skip link, `AppShell`, and `SiteFooter` | `src/components/layout/AppFrame.tsx:5-17` |
| Sidebar and mobile nav | `AppShell` renders `GlobalSidebar` and `MobileGlobalNavigation`; mobile panel handles Escape and focus return | `src/components/layout/AppShell.tsx:7-59` |
| Approved primary nav | Home, Quran, Hadith, Teachings, Daily Life, Categories are implemented; `More` is absent from the nav config | `src/components/layout/GlobalNavigation.tsx:11-23` |
| Active route handling | `isNavigationActive` supports exact/prefix matching; Categories owns several secondary paths | `src/components/layout/GlobalNavigation.tsx:25-27` |
| E2E source evidence | Tests assert primary nav destinations, no `More`, active route, and mobile button/keyboard behavior | `tests/e2e/home.spec.ts:16-24`, `tests/e2e/home.spec.ts:66-83`, `tests/e2e/home.spec.ts:85-100` |
| Auth shell exception | Auth routes use a custom split-screen layout rather than `AppFrame` | Previously verified in `src/app/(auth)/layout.tsx` |
| Quran route | `/quran` currently renders `ModulePage` with generic metadata only | `src/app/(public)/quran/page.tsx:5-12` |
| Module descriptor | Quran descriptor describes future surah/ayah navigation, source text, provenance, bookmarks, and progress as topics only | `src/modules/navigation/catalog.ts:25-33` |
| Demo notice | Page explicitly states no Quranic verses, Hadith, translations, or authenticity grades have been added | `src/components/content/DemoNotice.tsx:15-18` |
| Provider boundary exceptions | Some API routes use Prisma directly despite documented layering rules | Previously verified in `src/app/api/v1/auth/register/route.ts`, `src/app/api/v1/corrections/route.ts` |
| Publishing repository | Publishing repository is interface-only in current code | Previously verified in `src/server/repositories/content.repository.ts:15-23` |

## Corrections to the Phase 0 audit

1. `docs/replication-audit/ilm-current-state.md` and `docs/replication-audit/feature-parity-matrix.md` describe the primary navigation as an approved direction that was not certified as rendered. Source code and E2E specs do confirm the implemented destinations and absence of `More`; the audit workstream still did not run a browser, so behavior remains source/E2E-evidenced rather than runtime-certified.
2. `docs/replication-audit/implementation-roadmap.md` places the Admin CMS/reviewer workflow at Phase 8, after reader/search/personalization phases. This is too late for ILM’s content governance model. A publication/reviewer workflow and source approval must precede content ingestion or any real reader UI.
3. `docs/replication-audit/data-sourcing-and-licensing.md` says API terms, rate limits, attribution, and redistribution were unverified. The official developer terms, FAQ, connected-apps page, API reference, and content-sync docs were fetched in Phase 0.5, so those sections are now partially verified. Redistribution approval for ILM remains unresolved.
4. `docs/replication-audit/reference-site-inventory.md` correctly limits reference observations to static fetch. Phase 0.5 confirms that no browser-based expansion of that inventory was possible.
5. `docs/replication-audit/implementation-roadmap.md` treats navigation as Phase 1 and data as Phase 2. That sequencing is acceptable for shell work only if it does not create fabricated content; it must not be read as authorization to build a content-bearing reader before source approval.

## Confirmed structural patterns worth adapting

- Reading-first `/quran` entry point with explicit secondary navigation.
- Stable context around surah, juz, page, and ayah references.
- Separate Arabic, translation, tafsir, word, and study layers.
- Named source/edition attribution at the point of display.
- Ayah-centered actions that preserve reference context.
- Guest-safe reading with account-only personalization.
- Clear developer/source-rights documentation.
- Explicit auth shell exception rather than accidental layout drift.

## Patterns explicitly not verified or not to copy

- No visual pixel-matching or copied component structure.
- No copied Quran.com UI text, images, CSS, JS, fonts, audio, or branding.
- No copied Quranic text, translations, tafsir, or metadata from scraped pages.
- No claim that product-update descriptions or search excerpts prove live behavior.
- No claim that a public API permits redistribution.
- No claim that schema presence equals implemented feature behavior.

## Conclusion

Reference verification is stronger for static structure and official developer terms than in Phase 0, but it remains incomplete for interactive behavior. The gaps are material: no browser evidence, no authenticated inspection, no viewport/screenshot evidence, and no audio/behavior verification. These gaps do not block shell/data-contract planning, but they do block any claim that a Quran.com-like reader behavior has been verified.

The safe adaptation target is ILM-owned structure and governance, not Quran.com content or visual cloning. Any Phase 1 proposal must keep religious content out until source/license/reviewer records are approved.
