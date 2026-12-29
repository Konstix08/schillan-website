# schillan-website

Static website for schillan. Plain HTML, no framework — optimized for SEO, load
time and AI crawling.

## Structure

Every page is published in **seven languages** — English (`en`), German (`de`),
Spanish (`es`), French (`fr`), Japanese (`ja`), Italian (`it`) and Portuguese
(`pt`) — each on its own URL, with proper multilingual SEO (`hreflang` +
per-language `canonical`). English lives at the bare path; every other language
sits under `/<lang>/`:

| Page | English | Other languages |
| --- | --- | --- |
| Homepage | `/` | `/de/`, `/es/`, `/fr/`, `/ja/`, `/it/`, `/pt/` |
| CNDWN landing | `/cndwn/` | `/cndwn/de/`, … `/cndwn/pt/` |
| CNDWN privacy policy | `/cndwn/privacy/` | `/cndwn/de/privacy/`, … `/cndwn/pt/privacy/` |
| Guide (widgets, Live Activities, sync) | `/cndwn/how-to-add-countdown-widget/` | `/cndwn/de/how-to-add-countdown-widget/`, … |
| App comparison | `/cndwn/countdown-app-comparison/` | `/cndwn/de/countdown-app-comparison/`, … |
| Countdown overview | `/cndwn/countdowns/` | `/cndwn/de/countdowns/`, … |
| Days calculator | `/cndwn/days-calculator/` | `/cndwn/de/tage-rechner/`, … (`CALC_PATH`) |
| What's new | `/cndwn/whats-new/` | `/cndwn/de/whats-new/`, … |

The authoritative list of languages, page types and URLs is `LANGS` + the
`*Path` maps at the top of `tools/build-i18n.mjs`.

### Few pages, on purpose

Every page has to be useful to someone who didn't come from a search engine.
The site used to have a page per holiday and per use case, about 200 of them
near-copies of each other, which is what Google's
[spam policies](https://developers.google.com/search/docs/essentials/spam-policies)
call doorway and scaled content abuse. Add to an existing page before creating
a new one, and don't generate pages from a list.

Pages whose content moved are instant redirects (`<meta http-equiv="refresh">`,
which Google treats as permanent). The build writes them from `redirects` in
`tools/build-i18n.mjs`; they are not in the sitemap.

### Countdown overview

`tools/countdown-pages.mjs` renders the overview, the days calculator and the
embeddable widget from `tools/countdowns-data.mjs`, which holds the occasions
per language with their date rules and translations. The HTML states the exact
dates; the day count runs live in the browser via the hand-written
`/cndwn/js/countdown.js`. Each occasion has its own flat color in `COLORS` (the
build fails if a new occasion has none). Rebuild after an occasion has passed so
its next date moves on to the following year.

The widget (`/cndwn/embed/?c=<lang>/<slug>`, `noindex`) is kept for sites that
already use it, but the site no longer offers embed code: keyword-rich links in
distributed widgets are listed as link spam in the same policies.

`/cndwn/share/` is a standalone (hand-edited, not generated) page: it takes a
`?data=…` query param from a share link (the countdown as URL-encoded JSON),
shows a live preview of it (countdown, count-up, progress ring or bar, in the
countdown's color, in the visitor's language), forwards it to the app via the
`cndwn://share?data=…` custom URL scheme, and offers the App Store badge for
anyone who doesn't have the app yet. It replaces the old `cndwn-share.schillan.com`
subdomain — share links should now point to `https://schillan.com/cndwn/share/?data=…`.
It's `noindex` and not listed in the sitemap since it has no content of its own.

- `css/site.css` — the one hand-written stylesheet for every page, including
  TerraGuessr and the share page. The build links it with a content hash, so run
  `node tools/build-i18n.mjs` after changing it.
- `fonts/` — self-hosted Schibsted Grotesk (SIL Open Font License).
- `cndwn/img/` — shared assets (app icon, official App Store badges, cropped
  device screenshots), referenced with root-absolute `/cndwn/img/…` paths.
- `img/` — homepage-only assets (favicon/wordmark), referenced with
  root-absolute `/img/…` paths.
- `robots.txt`, `sitemap.xml`, `llms.txt` — crawler and AI-assistant discovery
  files, served from the site root. The sitemap lists every language URL with
  `hreflang` alternates.

## Editing content (i18n build)

All of the pages above are **generated** — do not hand-edit them. Edit the
multilingual templates and regenerate:

1. Edit the template in `tools/templates/` (`home.html`, `landing.html`,
   `privacy.html`, the guide or the comparison). Each translatable piece is one
   sibling element per language, in `LANGS` order: `<span lang="en">…</span>`,
   `<span lang="de">…</span>`, `<span lang="es">…</span>`, `<span lang="fr">…</span>`,
   `<span lang="ja">…</span>`, `<span lang="it">…</span>`, `<span lang="pt">…</span>`.
   Page-level metadata (title, description, Open Graph, breadcrumb and HowTo
   JSON-LD) is not in the template — it lives in the `META` table in
   `tools/build-i18n.mjs` and needs an entry per language.
2. Regenerate all pages:

   ```sh
   npm install cheerio      # once
   node tools/build-i18n.mjs
   ```

### What's new (versions and articles)

`tools/whats-new-data.mjs` holds every CNDWN version: its App Store date and,
for recent ones, an article in all seven languages. The build turns it into
`/cndwn/whats-new/` (one page per language with every article, an Atom feed), the
"What's new" rows on the landing page, `softwareVersion` in the landing page's
structured data and the "What's new in CNDWN" section of `llms.txt`. That
section is generated, so don't edit it by hand.

A version that isn't out yet has `released: null` and is shown as "coming soon"
everywhere. When it appears in the App Store, set `released` to that date and
`updated` to today, then rebuild.

The App Store rating shown on the site (`{{RATING}}`, `{{RATING_COUNT}}`,
`{{RATING_DATE}}` in the templates) is the worldwide total from `APP_RATING` in
`tools/build-i18n.mjs`. Refresh it with `node tools/app-store-rating.mjs`, paste
the printed line into `tools/build-i18n.mjs`, update the numbers in `llms.txt`
and rebuild.

The generator strips each page down to a single language, sets `<html lang>`,
localizes the `<title>`/description/Open Graph/JSON-LD, wires up per-language
`canonical` + `hreflang`, and turns the language switcher into crawlable links.
The templates carry `noindex` and live under `/tools/` (disallowed in
`robots.txt`) so only the generated pages are indexed.

## Local preview

Serve the folder (root-absolute paths need an HTTP server, not `file://`):

```sh
python3 -m http.server 8000
# then visit http://localhost:8000/  (or /de/, /pt/, /cndwn/, /cndwn/de/, /cndwn/pt/privacy/, …)
```
