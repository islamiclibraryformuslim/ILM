# Feature Parity Matrix: ILM vs Quran.com

Audit date: 2026-11-28

## Status key

- **Present**: observed in fetched reference output or confirmed in ILM source/docs.
- **Partial**: shell, schema, policy, or demo exists but not full product behavior.
- **Planned/documented**: intended in ILM docs/catalog but not implemented.
- **Absent**: no evidence of implementation.
- **Unverified**: reference behavior exists or is described but was not interactively exercised.
- **N/A comparison**: not a meaningful parity target for ILM.

Quran.com findings are based on static pages and official text only. No content or source code was copied.

## Matrix

| Area | Quran.com observed/described | ILM current state | Gap | Verification |
|---|---|---|---|---|
| Global logo/header | Logo and sign-in visible on homepage | Layout components exist; no root-level global shell; public/app use `AppFrame`; auth is custom | Decide and implement one global shell policy with intentional auth exception | Observed/verified |
| Primary navigation | Site-wide utility/footer navigation observed; full logged-in primary nav unverified | Desired nav: Home, Quran, Hadith, Teachings, Daily Life, Categories; `More` removed; current render not certified | Implement and verify shared primary navigation across public/app breakpoints | Mixed/unverified |
| Language selector | Homepage selector with 20 languages | Locale resolution from `?lang=` and `x-ilm-locale`; RTL/LTR infrastructure | Full UI translation, selector UX, persistence, and RTL reader behavior | Partial |
| Authentication | Sign-in link observed; personalized state unverified | Registration, credentials login, JWT sessions, RBAC foundation | Guest/account continuity for reading state | Partial |
| Homepage discovery | Start Reading, My Quran, Al-Fatihah, reading goal, learning plans | Static homepage/cards | Transform cards into real reading, goal, and plan entry points | Partial |
| Surah reader | Surah page with Arabic, word-by-word, translation, tafsir/lessons/reflections links | Absent | Build reader route family and data-backed reader components | Absent |
| Ayah page | Ayah permalink with word-by-word, translation, context, tafsir, continue reading | Absent | Build ayah route and study context | Absent |
| Juz reader | `/juz/1` reading layout observed | Absent | Build Juz navigation and reading persistence | Absent |
| Page/Mushaf reader | `/page/1` reading layout observed | Absent | Build page-based mushaf mode | Absent |
| Surah info | `/al-fatihah/info` with revelation/context/themes | Planned content model only | Build verified surah metadata records and info template | Planned/absent |
| Translation reading mode | Official update describes book-style continuous translation mode | No reader | Implement continuous translation mode after licensed sources | Described/absent |
| Translation selector | Selector labels observed; switching unverified | Locale/translation provenance schema only | Add translation source selection with license/attribution | Unverified/planned |
| Word-by-word | Word fragments observed in reader/ayah pages | No data or UI | Model word tokens, morphology/pronunciation, and display controls | Observed/absent |
| Tafsir layers | Tabs/layers: Tafsirs, Layers, Lessons, Reflections, Answers, Qira'at, Hadith; source selector | Separate explanation/scholarly opinion schema only | Add licensed tafsir ingestion, layer UI, and source controls | Observed/planned |
| Audio player | Reader `Listen` label observed; playback unverified | Absent | Add licensed recitation assets/streams, player, ayah highlighting | Unverified/absent |
| Reciters catalog | `/reciters` profiles and links; online listening/download described | Absent | Build reciter catalog and licensed audio metadata | Observed/absent |
| Radio/stations | `/radio` curated stations observed | Absent | Build station curation and player integration | Observed/absent |
| Search page | `/search?q=mercy` title observed; results not in static fetch | Demo search API/UI | Build production search across Quran, translations, tafsir, topics, duas; filters/snippets | Unverified/partial |
| Search result behavior | Ranking/filters/snippets unverified | Demo records only | Define and verify ranking, exact/phrase/fuzzy behavior, and citation display | Unverified |
| Study Mode | Official update describes ayah-centered study tools | Absent | Implement study drawer/panel with word meanings, tafsir, reflections, related verses | Described/absent |
| Bookmarks | Official update describes saving verses to collections | Schema/policy only | Build bookmark API/UI and guest-to-account merge | Described/planned |
| Collections | Official update describes multiple collections, create/remove, smart sorting | Absent | Build collection model/API/UI | Described/absent |
| Reading bookmarks | Web-search excerpt mentions up to three reading bookmarks | Schema for reading progress only | Define ILM-equivalent reading positions and limits | Search-result excerpt/partial |
| Reading history | Web-search excerpt mentions reading history | Schema foundation only | Build history UI/API with privacy controls | Search-result excerpt/planned |
| Preferences | Personalized reading state implied but not observed | `UserPreference` schema only | Persist translation, font, theme, reciter, and layout preferences | Unverified/planned |
| Learning plans | Catalog/filter/cards observed; progress not exercised | Static/module card concepts | Build real plans with authenticated progress | Observed/planned |
| Explore/topics | `/explore` topic/article page observed | Categories and module catalog only | Build topic pages tied to verified references | Observed/partial |
| Calendar | Quran-in-a-Year/Hijri weekly page observed | Absent | Decide whether to adapt as verified content feature | Observed/N/A |
| Quran duas | `/duas` catalog and filters observed | Dua module descriptor/schema only | Build sourced duas with Arabic, transliteration, meaning, reference | Observed/planned |
| Donation/support | Donate links to `https://quran.org/#donate` | Donation notice; payments disabled | Keep disabled until compliant provider and policy are ready | Observed/disabled |
| Developer docs/API | `/developers` describes APIs for text, translations, tafsir, recitations | `/api/v1` foundation; no Quran content APIs | Define ILM content API contracts and licensing-aware responses | Observed/partial |
| Footer utility nav | Home, Radio, Reciters, About, Developers, Product Updates, Feedback, Help, Donate | `SiteFooter` exists in shell context | Decide which utility links are appropriate for ILM | Observed/partial |
| Content provenance | Developer page mentions source rights and corrections; detailed policy not fetched | Strong source/license/editorial policy docs | Implement production ingestion/reviewer workflow, not just policy | Partial |
| Copyright/copying boundary | Reference pages contain protected content | ILM explicitly prohibits scraping/copying | Preserve; use licensed sources only | Verified |
| Responsive behavior | Likely responsive but not tested | Responsive classes exist; not viewport-tested | Run breakpoint matrix after implementation | Unverified |
| Accessibility behavior | Not tested | Design tokens include accessible gold rules; behavior not tested | Run keyboard/screen-reader/contrast checks | Unverified |
| SEO/metadata | Titles observed | Root metadata/OG/Twitter implemented | Add content-level metadata for surah/ayah/pages when routes exist | Partial |

## Highest-priority parity gaps

1. No real Quran reader or ayah/surah/juz/page route family.
2. No licensed Quran content pipeline.
3. No word-by-word, tafsir, translation selector, or audio surfaces.
4. Search is demo-only, not reference-grade.
5. Study/bookmarks/collections/progress are documented or schemed but not usable.
6. Global navigation must be reconciled with `AppFrame` route-group layout and the auth exception.
7. Responsive and accessibility verification are entirely pending.
