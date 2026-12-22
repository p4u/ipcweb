# Design and front-end brief

New static site replacing https://ipconfederation.org (WordPress). The client is the Israeli Palestinian
Confederation (IPC), a California nonprofit proposing a shared federal government for Israelis and Palestinians
and preparing its first elections. Readers: Israelis, Palestinians, diaspora, press, academics, politicians.

## Look
- Official and institutional (think of an electoral commission or an intergovernmental body), modern, calm, easy
  to read. Not a campaign, not a startup, not a template.
- Strictly neutral. No palette or motif that reads as one side: no blue-and-white scheme, no green/red/black
  scheme, no flags beyond those already inside the logo. Both peoples always at equal visual weight. Do not use
  photos of holy sites. English "Israeli Palestinian Confederation" is the official name.
- Fully responsive (320 px up), WCAG 2.2 AA, visible focus, keyboard menu, `prefers-reduced-motion`.
- English LTR; Arabic and Hebrew RTL with typefaces that suit each script. Self-host fonts (npm @fontsource
  packages), subset per language, preload only what a page needs. Use CSS logical properties throughout.
- No UI framework, no Tailwind, no client framework. One plain CSS file with tokens, small vanilla JS only.

## Pages (each in every language: English at /, others at /ar/, /he/)
- `/` home: who we are; next upcoming event (or a sign-up prompt when there is none); how it works in a few
  scannable facts taken from the constitution/simulation text (300 parliament members, 55% + 55%, veto of each
  government); video "What is the IPC?" (page `home`, field video); "Who supports the IPC?" playlist
  (settings.video_supporters); latest recordings; elections/strategy progress through the latest recordings;
  "Surviving Peace" documentary; constitution and FAQ entry points; sign-up; donate.
- `/events/` upcoming + past archive grouped by year; `/events/<slug>/` one event
- `/recordings/` all recordings (~145) with client-side search and year filter, usable without JS;
  `/<slug>/` one recording (video first, summary, previous/next)
- `/news/` list and `/<slug>/` one item
- `/constitution/` long legal text: sticky table of contents, linkable sections, print stylesheet
- `/frequently-asked-questions/`: each `## Question` in the Markdown is one question
- `/about-us/`: intro, founder, then ~158 people cards with photo; long bios must be readable without making the
  page endless; founding-committee members are marked; include name search
- `/surviving-peace/`, `/podcast/` (Spotify embed), `/donate/`, `/contact-us/` (Google Form embed),
  `/mission/`, `/simulation-explanation/`, `/volunteers/`, `/fiscal-years/`, `/essay-competition/`,
  `/competition-rules/`, `/simulation-sign-up-thank-you/` (noindex). Any other file added to content/pages must
  work with the generic page layout automatically.
- `/404.html`
The Mailchimp sign-up form (settings.signup_action, fields FIRSTNAME, LASTNAME, EMAIL, honeypot) appears on home,
events, simulations explained and contact. It must work without JS (plain POST, target _blank).

## Events
Editors write one local time. Show it in Jerusalem, London, New York and Los Angeles (plus the reader's own zone
through JS), "Add to calendar" (.ics per event and Google link), and a registration button when `register` is set.
A past event must stop looking upcoming even if the site has not been rebuilt: hide/move it with a small script
from a `data-end` attribute. Whole-calendar feed at `/calendar.ics`.

## Donate
`settings.donate_link` is empty for now: show the card button only when it is set. Always show Zelle, check (payable to
"Israeli Palestinian Confederation", settings.address) and email.

## SEO and AI search
- One `<h1>`, semantic landmarks, server-rendered text everywhere.
- Title, description, canonical, Open Graph, Twitter card, hreflang (only languages in `item.available`, plus
  x-default) on every page. When `translated` is false: show a short "not translated yet" notice, wrap the English
  text in `lang="en" dir="ltr"`, set the canonical to the English page and leave it out of the sitemap.
- JSON-LD graph: NGO organisation (nonprofit, address, sameAs, founder) and WebSite on all pages; BreadcrumbList;
  Event (online, eventStatus, organizer); VideoObject (name, description, thumbnailUrl, uploadDate, embedUrl);
  FAQPage; Article/NewsArticle; Person for the founder; Legislation-like text as WebPage/CreativeWork.
- `/sitemap.xml` with hreflang alternates and lastmod where known, `/robots.txt` (allow all, including AI crawlers, link the
  sitemap), `/llms.txt` (curated index), `/llms-full.txt` (full English text), `/rss.xml` (recordings, news).
- Generated 1200x630 social card or a good static default.
- Light pages: no third-party request before a click, except YouTube thumbnails (lazy) and the embeds on the podcast
  and contact pages. Lighthouse target 95+.

## Code already in place (read it first)
- `src/content.config.ts` schemas, `src/lib/content.ts` (getItems, getEvents, getPage, getPeople; language fallback),
  `src/lib/i18n.ts` (useT, href, absolute, asset, formatDate, dirOf, settings), `src/lib/markdown.ts`
  (renderMarkdown, videoHtml, excerpt), `src/lib/images.ts` (findImage -> use with astro:assets Image/getImage),
  `src/lib/time.mjs`, `src/lib/youtube.mjs`. Extend them when needed; keep them small.
- Every interface string lives in `content/i18n/<lang>.yml` as flat `key: "text"`. You own these three files. Each needs
  `language_name`, `locale` (en-US, ar-PS, he-IL) and `direction`. No interface text hard-coded in components.
  A new language must work by adding one yml file, with no code change.
- Editors only touch `content/`. Do not change its structure or edit the .md files there.

## Commands
Node 24 is required: `export PATH=$HOME/.cache/ipcweb/node/bin:$PATH`. Then `npm run build`, `npm run dev`.
`SITE_BASE=/repo/ npm run build` must also give working links (GitHub project pages).
Playwright with Chromium is in ~/.cache/ipcweb/pw (`node shot.mjs <url> <out.png> [width] [fullpage 1|0]`).
