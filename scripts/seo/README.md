# Build, SEO and QA scripts

The pages are committed as static HTML: each one is a shell (analytics, fonts,
metadata) with a prerendered snapshot of the React page inside `#root`, so
crawlers and no-JS visitors get the full copy. On /contact/ React takes over
on load (its form); every other page stays static (see Static pages).
Netlify runs no compile step; it only assembles `public/` (see Publish).

## Where the copy comes from
`content/canonical-copy.md` is the approved "Canonical Website Copy & Metadata"
document and the only source of page wording, header and footer labels, SEO
titles and meta descriptions. It is kept in the repository but never published.
`npm run copy` (`scripts/copy/extract-canonical.py`) turns it into
`site-copy.jsx` (the canonical pages) and `site-nav.jsx` (header and footer wording,
loaded on every page including the tools). Both are generated: edit the
document, not them.

## Articles
Long-form articles live at their own URLs (`/work-anxiety/`) but sit on the
blog: `/blog/` lists them first under Featured (newest first), their
breadcrumb is Home › Writing and the header marks Writing as their section.
Each one's editorial brief is `content/articles/<slug>.md` (Part 2 is the
article, word for word; Part 3 gives the TOC anchor IDs, author block and
CTA); `scripts/articles/articles.js` holds what the brief leaves open (the
release date, the approved image, how its link placeholders resolve).
`npm run articles` (`scripts/articles/extract-articles.js`) turns them into
`article-<slug>.jsx` (the page's data) and `site-articles.jsx` (the listing);
`site-pages.jsx` draws them (`renderArticlePage`). `npm run articles:check`
proves each published page against its brief, block by block, and lists any
`[INTERNAL LINK NEEDED]` placeholder still unresolved as a PUBLICATION
BLOCKER (kept out of the page, but to be resolved before release).

To add one: save the brief as `content/articles/<slug>.md`, add an entry to
`scripts/articles/articles.js`, then the full pipeline from `npm run articles`
(with `npm run pages`, and `node scripts/seo/og.js <slug>` for its share card).

What a brief can ask for, beyond prose, lists and the FAQ: a curated TOC (the
first table under "Table of contents"; a later table gives the ids of the H2s
it leaves out), in-page links to its own sections (`#id`, checked against its
headings), `tel:` numbers, one or several tables (articles.js `table` or
`tables`: caption, narrow-screen mode, row headers), and a CTA that is either
one paragraph and its button or a longer sequence of paragraphs, one primary
button and quieter text links ("Primary button: `…`; destination `…`").
check-articles.js proves each against the brief.

A research article (`/men-in-therapy/`) can also carry figures: a line
`![alt](figure:id "caption")` in Part 2, drawn as articles.js `figures` says; a
table drawn as a chart from its own cells (`chart`); a list of statement cards
(`stats`); and attributed quotations (`voices`). A quotation is either from a
study, and ends with its reference number, or invented, and ends with the words
"· Invented voice". The extractor and check-articles.js fail on one that is
neither. `site-research.js` keeps the contents in reach on such a page.

The four essays the canonical copy features on /blog/ are back the same way, at
their original `/blog/<slug>/` URLs: `node scripts/articles/from-archive.js
<slug>` turns the archived page into its source (word for word; only the old
site's conversion debris is repaired), its articles.js entry names the
Featured entry it makes real (`listing`), and its netlify.toml rule and
routes.js row go. Any other archived essay can come back the same way. A
Featured entry with no published essay is left off /blog/, never shown dead.

An article that substantively replaces an earlier one at another URL (the
guide `/high-functioning-burnout/` replaces the essay
`/blog/high-functioning-burnout-pandemic/`) lists the former URLs in its
articles.js `replaces`: it keeps the first publication date, adds the date of
its update, and each former URL, including the essay's frozen copy under
`/archive/` (a `force = true` rule, since that file exists), is one 301
straight to it (netlify.toml and routes.js; check-articles.js proves it).

## When to re-run
- The canonical document changed: replace `content/canonical-copy.md`, then
  the full pipeline from `npm run copy`.
- An article brief or `scripts/articles/articles.js` changed: the full
  pipeline from `npm run articles`.
- A `.jsx` file changed (`site-chrome`, `site-pages`, `site-header`, `site-undisguised`,
  `lead-capture`, `clarity-*`): the full pipeline from `npm run build`.
- A photograph was added or its widths changed (`PHOTOS` in `site-pages.jsx`):
  `npm run images` first (see Photographs), then the full pipeline
  from `npm run build`.
- A page title or H1 changed: also regenerate the Open Graph images and llms.txt.
- `netlify.toml` or `scripts/seo/routes.js` changed: `npm run qa:routes`.

## One-time setup
    npm ci                                            # babel + react UMD builds
    python3 -m http.server 8099 &                     # prerender reads the repo from here
    # Playwright with Chromium must be available (prerender.js, og.js)

## Run — in this order
    npm run copy                      # content/canonical-copy.md → site-copy.jsx, site-nav.jsx
    npm run articles                  # content/articles/*.md → article-<slug>.jsx, site-articles.jsx
    npm run pages                     # page shells (only when a page is added or the shell changes)
    npm run seo:meta                  # titles, descriptions, canonicals, OG, JSON-LD
    npm run build                     # JSX → JS (before stamping: stamps hash the built files)
    node scripts/seo/prerender.js     # static snapshot into every page's #root
    npm run seo:stamp                 # every <script src> ?v= → the file's content hash
    npm run seo:sitemap               # sitemap.xml (lastmod from git history)
    npm run seo:check                 # gate: builds public/, then checks it (fails on errors)
    npm run qa:routes                 # every canonical and legacy URL, one hop, 404s, internals
    python3 scripts/copy/check-copy.py   # every sentence of the document is on its page, in order
    npm run articles:check            # every article against its brief; lists publication blockers

    npm run seo:og                    # Open Graph images, only when a page title/H1 changed
    node scripts/seo/og.js <og key>   # only the named pages' images (a new article's)
    npm run seo:llms                  # llms.txt, when a page is added or a description changed

`scripts/gen-site-pages.js` (`npm run pages`) rewrites every shell and empties
its `#root`, so run the whole list after it.

## Static pages
A page whose content never changes once it is drawn ships without React: every
canonical page but /contact/, and every article (`LIVE` in
`scripts/gen-site-pages.js`). Its shell loads only `site-header.js` (async),
which gives the prerendered header the menus `SiteHeader` has in React and
keeps the footer's year current; `prerender.js` draws the page with React from
the same recipe (`RECIPES`) a live page runs in the browser. Re-rendering an
identical page in the browser cost a phone most of a second: the bundles had
to arrive and run before the first paint, and the render was most of the
main-thread work. A page that needs React in the browser (a form, a tool)
goes in `LIVE`.

A static page can still carry a small plain script of its own
(`PAGE_SCRIPTS` in `scripts/gen-site-pages.js`, loaded async like
`site-header.js`). /undisguised/ (the thinking behind my work) loads `site-undisguised.js`
(from `site-undisguised.jsx`): the map follows the reader's scroll and the
blocks below the fold rise into place. Its snapshot is complete without it.

## The thinking behind my work (/undisguised/)
"The thinking behind my work" at /undisguised/ is page 26 of the canonical
copy. It is a point of view, not a separate brand: it keeps its URL and
anchors, and the site links to it informationally — the "How I work" link,
the feature that closes the homepage's "If you want to read first", the
Resources menu and the footer's Practice column. (The homepage ribbon and the
footer signature were retired; `**Signature:**` under Footer copy would bring
the signature back.) Any link to it from a section's links is set as the
quiet `UdLink`, under the section's actions, never as a button: Book a free
chat stays the one primary action. The contextual links into its four
movements (`/undisguised/#see-clearly` …) are `CONTEXT_LINKS` in
`site-pages.jsx`, at most one per page; `seo:check` proves each phrase and
that every `#anchor` link on the site lands on an existing id. The
document's labelled lines `**Eyebrow:**`, `**Question:**` and `**Note:**`
are described in `scripts/copy/extract-canonical.py`.

Google Analytics: the shells queue `gtag` calls inline and load gtag.js, the
heaviest script a page loads, on the reader's first scroll, tap, click or key
press, or 5 seconds after load, so it never competes with the page. Visits
that end within 5 seconds without any interaction are not counted.

## Photographs
`PHOTOS` in `site-pages.jsx` lists every photograph the pages show and the
widths it is offered at; the components draw them with `srcset`/`sizes`, so a
phone downloads a width near the one it shows. `npm run images` cuts
those widths (`img/<name>-<width>.webp`), grey like the CSS filter draws them
(the filter's grayscale then changes nothing, and grey files are lighter), and
cut to the part the page shows where `crop` says so. It needs sharp, which is
not a project dependency: `npm install --no-save sharp`. It writes only files
that do not exist yet (`/img/*` is cached immutably): rename a changed
original rather than overwriting it.

## Fonts
The three typefaces are self-hosted from `fonts/` (the exact WOFF2 subsets
Google Fonts serves, same unicode ranges). `scripts/fonts.js` lists them and
builds the `<head>` block: three preloads and the inline `@font-face` rules. The
page shells get it from `gen-site-pages.js`; the hand-made pages (the two
tools, `/ask-me-anything/el`, `404.html`) from `node scripts/sync-fonts.js`,
which only needs re-running when `scripts/fonts.js` changes. File names carry
the upstream version because `/fonts/*` is cached immutably.

## Publish
`netlify.toml` sets `[build] command = "node scripts/build-public.js"` and
`publish = "public"`. The script copies an allowlist — the pages in
`site-meta.js`, the few extra served pages, the bundles, root files, `img/` and
`archive/` — into `public/` and fails if any published page links to a local
file that is not there. Nothing else in the repository (scripts, docs, JSX
sources, `node_modules`) can be requested. A new page or asset must be added to
`site-meta.js` or to the lists in `build-public.js` before it can ship.

## Stamping
**Never skip `seo:stamp`.** `netlify.toml` serves `/*.js` with
`max-age=31536000, immutable`, so the URL is the only cache key a browser has.
The site's CSS lives inside those bundles, which means a bundle that ships under
a URL a visitor already has produces a page that renders correctly from the
prerendered HTML and then reverts to the old design the moment React mounts.
`seo:check` fails if any page is stamped with anything but the current hash.
