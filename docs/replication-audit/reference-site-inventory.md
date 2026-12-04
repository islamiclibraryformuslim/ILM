# Quran.com Reference Site Inventory

Audit date: 2026-11-28

## Scope

This inventory records what was observed from Quran.com during static web fetches and web searches. It is a structural/reference audit, not a content copy, visual screenshot archive, or interaction test.

Verification levels used in this document:

- **Observed**: directly present in fetched public HTML/text.
- **Described**: stated in official page text but not interactively exercised.
- **Unverified**: not observable from static fetch or not exercised because browser/computer-use tools were unavailable.
- **Search-result excerpt**: returned by web search but not independently fetched in this audit.

No browser viewport testing, screenshot comparison, audio playback, login flow, keyboard testing, or JavaScript interaction testing was performed.

## Global site shell

| Area | Finding | Verification |
|---|---|---|
| Homepage title | `Read, Listen & Study the Noble Quran in English - Quran.com` | Observed |
| Header | Logo, sign-in link, language selector | Observed |
| Language selector | Multiple languages listed; fetched text showed 20 language options | Observed |
| Donation promotion | `Support` / `Donate now` with target `https://quran.org/#donate` | Observed |
| Footer navigation | Home, Quran Radio (`/radio`), Reciters (`/reciters`), About Us, Developers, Product Updates, Feedback, Help, Donate | Observed |
| Signed-in personalization | Account-specific chrome and state | Unverified |

The static homepage text contained repeated header fragments; this is treated as extraction behavior, not evidence of duplicated production UI.

## Homepage and discovery

| URL | Observed structure | Verification |
|---|---|---|
| `https://quran.com/` | Start Reading cards: `My Quran` (`/my-quran`), `Al-Fatihah` (`/al-fatihah`), and a reading-goal sign-in link (`/login?r=%2Freading-goal`) | Observed |
| `https://quran.com/` | Understand the Quran / Quran Learning Plans section with multiple learning-plan cards | Observed |
| `https://quran.com/learning-plans` | Learning-plan catalog with filters and cards | Observed |
| `https://quran.com/explore` | Topic/article exploration page | Observed |
| `https://quran.com/calendar` | Quran in a Year, Hijri/weekly context, weekly verses, study-circle and messaging links | Observed |
| `https://quran.com/duas` | Dua catalog with search and category filters; fetched text showed 101 duas and categories such as Essentials, Prophetic Duas, Worship & Reflection, Family & Community, Forgiveness & Mercy, Guidance & Knowledge, Protection & Hardship, Provision & Gratitude, and Hereafter | Observed |

Card click behavior, filters, progress tracking, and personalized plan state were not exercised.

## Quran reader family

| URL | Observed structure | Verification |
|---|---|---|
| `https://quran.com/1` | Redirected/normalized to named surah path `/al-fatihah` during fetch | Observed |
| `https://quran.com/al-fatihah` | Surah page title around `Surah Al-Fatihah — Full Surah, Read, Listen and Study`; H1 `1. Surah Al-Fatihah`; alternate name `The Opener` | Observed |
| `https://quran.com/al-fatihah` | Controls/labels: `Listen`, `Info`, `Translation`; verse blocks with Arabic text, word-by-word fragments, translation, and links to `Tafsirs`, `Lessons`, and `Reflections` | Observed |
| `https://quran.com/1:1` | Redirected/normalized to `/al-fatihah/1` during fetch | Observed |
| `https://quran.com/al-fatihah/1` | Ayah page with Page/Juz links, word-by-word display, translation, `Continue Reading`, Tafsir content, `View Tafsirs`, and `Read in Context` | Observed |
| `https://quran.com/juz/1` | Juz reading layout with verse blocks | Observed |
| `https://quran.com/page/1` | Mushaf/page-style reading layout with verse blocks | Observed |
| `https://quran.com/al-fatihah/info` | Surah info page with revelation metadata, surah themes/context, and related explanatory sections | Observed |
| `https://quran.com/al-fatihah/1/tafsirs/en-tafisr-ibn-kathir` | Tafsir page with tabs/layers: `Tafsirs`, `Layers`, `Lessons`, `Reflections`, `Answers`, `Qira'at`, `Hadith`; `Aa` control and language/source selectors | Observed |

Arabic text and tafsir content were not copied into this audit. Actual recitation playback, font-size behavior, selector behavior, translation switching, and tab switching were not exercised.

## Search

| URL | Observed structure | Verification |
|---|---|---|
| `https://quran.com/search?q=mercy` | Page title `Search for 'mercy' - Quran.com` | Observed |
| `https://quran.com/search?q=mercy` | Result cards, filters, Arabic/translation matching, and result interactions | Unverified |

Search result markup was not present in the static fetch. Any ranking, filter, snippet, or keyboard behavior is unverified.

## Audio, reciters, and radio

| URL | Observed structure | Verification |
|---|---|---|
| `https://quran.com/reciters` | Reciter catalog with profiles such as AbdulBaset AbdulSamad Mujawwad/Murattal and links to individual reciter pages | Observed |
| `https://quran.com/reciters` | Page text states users can browse, listen online, and download MP3 | Described |
| `https://quran.com/radio` | Curated stations including Popular Recitations, Yaseen, Al-Waqiah, Al-Mulk, Surah Al-Kahf, Juz Amma, and reciter stations | Observed |
| Audio player behavior | Playback, download, buffering, offsets, and ayah highlighting | Unverified |

## Study and personalization

| Source | Finding | Verification |
|---|---|---|
| `https://quran.com/product-updates/new-study-mode-on-quran-com` | Official update page describes Study Mode opened from the ayah number; ayah navigation, word meanings, pronunciation, tafsir/reflections/related verses, bookmark/copy/share/continue, guest and logged-in use, desktop and mobile | Described |
| `https://quran.com/product-updates/save-verses-to-collections-organize-your-quran-study` | Official update page describes saving verses to collections, creating collections, removing saved verses, and smart sorting | Described |
| `https://quran.com/product-updates/new-translation-reading-mode-read-like-a-book` | Official update page describes continuous book-style translation reading and 100+ translations | Described |
| Web-search excerpts | New look (2026-10-06), notifications (2026-09-16), up to three reading bookmarks (2026-09-14), tajweed improvements (2026-09-13), reading history (2026-09-01) | Search-result excerpt |

Collection management, reading history, notification UI, tajweed rendering, and bookmark limits were not interactively verified.

## Developer and licensing surface

| URL | Observed structure | Verification |
|---|---|---|
| `https://quran.com/developers` | Official APIs described for Quran text, translations, tafsir, and recitations | Observed |
| `https://quran.com/developers` | Page text mentions scholarly verified content, corrections/feedback, respect for source rights, and `https://api-docs.quran.foundation/` | Observed |
| API terms | Rate limits, attribution requirements, redistribution permissions, and response contracts | Unverified |

The presence of APIs does not establish permission to copy or redistribute content. No content was downloaded into the repository.

## Structural patterns worth adapting

- A reading-first layout with persistent surah/page/juz context.
- Multiple reading modes: Arabic/word-by-word, translation, tafsir/study, surah info.
- Clear secondary navigation around the reader rather than hiding reader tools in a generic overflow menu.
- Dedicated discovery surfaces for reciters, radio, learning plans, topics, calendar, and duas.
- Footer utility navigation for support/developer/product links.
- Study affordances organized around the ayah: meanings, tafsir, reflections, related verses, bookmark/copy/share/context.
- Explicit source/rights language on developer-facing documentation.

## Structural patterns not to copy

- Do not copy Quran.com source code, visual assets, branding, or UI text verbatim.
- Do not copy Quranic text, translations, tafsir, recitations, or metadata from scraped pages.
- Do not assume publicly visible content is licensed for ILM redistribution.
- Do not claim feature behavior that was only described in product-update text or search snippets.
