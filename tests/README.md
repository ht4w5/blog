# Tests

Two test seams cover the site. Run everything with a single command from the
repo root (works on a clean checkout — it builds the site first):

```sh
pnpm test
```

`pnpm test` builds the site, runs the built-HTML tests, installs the
Chromium binary for Playwright when it is not cached yet (idempotent — fast
once cached under `~/.cache/ms-playwright`), and runs the browser tests. It
does not install OS-level browser dependencies (that takes sudo); if
Chromium fails to launch on a fresh machine, run
`pnpm exec playwright install-deps chromium` once.

## The two seams

### 1. Built HTML — `tests/html/`

Node's built-in test runner (`node --test`) asserting on the HTML that
`pnpm build` emits into `dist/`. Fast, no browser.

- Helper: `tests/html/load-page.mjs` exports `loadBuiltPage('index.html')`,
  which returns the built page's HTML as a string.
- Add a `*.test.mjs` file in `tests/html/`, load a built page, and assert on
  the HTML a visitor receives.

```js
import { loadBuiltPage } from './load-page.mjs';

const html = await loadBuiltPage('index.html');
assert.match(html, /<title>Home - ht4w5<\/title>/);
```

### 2. Browser — `tests/browser/`

Playwright (`@playwright/test`) running against the real site in Chromium.
`playwright.config.ts` manages the server lifecycle: Playwright starts
`astro preview` on port 4322 before the tests and tears it down afterwards.

- Add a `*.spec.ts` file in `tests/browser/`, navigate with `page.goto('/')`
  (paths are relative to the preview server), and assert what a visitor sees
  or does.

```ts
await page.goto('/');
await expect(page.getByRole('link', { name: 'ht4w5', exact: true })).toBeVisible();
```

Prefer role-based locators (`getByRole`, `getByLabel`, …) over CSS selectors.

### Fixture builds and the shared static server

Some behaviour only shows on a build with more posts than the live content
set holds (the homepage's 10-cap, the removed `/page/N` route). The browser
seam covers it with a fixture build: `tests/browser/fixture-site.ts`
generates fixture posts with known titles, dates, and tags into the content
collection, builds the site with them to `dist-fixture/` (`ASTRO_OUT_DIR` in
`astro.config.mjs`), serves that output via `tests/static-server.ts`, and
removes the fixture posts again when the run ends — even on failure. The
same static server (clean URLs, `404.html` fallback like astro preview)
serves the standard `dist/` for built-HTML page-request tests.

## What to assert

External behaviour only: rendered HTML, visible text and titles, link
destinations, and observable interactions (clicks, navigation). Never assert
on CSS property values, markup structure minutiae, or script internals.

One carve-out, for visual-contract tests (the styling-fixes spec's table and
Tag pill contracts): computed styles may be asserted only relationally —
against the site's own design tokens (border token, code-background token) or
against another element — never against literal values. Assert that a Tag
pill's font size equals the Site nav link's font size, not that it is
`0.875rem`; assert that a table cell's border matches the border token, not a
hex code. The relation is the contract; the literal is not. Everything that
is not a visual contract stays under the doctrine above: no CSS property
values.

## Expectation styles (built-HTML seam)

Two expectation styles are in use, deliberately:

- **Derived from the data file** — see `site-directory.test.mjs` and
  `button-wall.test.mjs`. Import the typed data module (e.g.
  `src/data/site-directory.ts`) and derive the expectations from it. Use this
  when the rendering contract is "editing the data file is data-only": the
  page must track the data file's destinations, descriptions, and order, so a
  data edit must not require a test edit.
  Importing the TS data modules relies on Node's built-in TypeScript type
  stripping (Node ≥ 23.6; Node 22.18+ also enables it by default).
- **Hardcoded literals** — see `footer.test.mjs`. Write the expected labels
  and destinations into the test. Use this when the expectation guards a
  regression contract and must not move with the data file: the CC BY-NC-SA
  badge that stays in the footer must stay valid even if the footer or a
  data file is edited by mistake.

## Browser-seam scope

The site-directory-button-wall spec's Testing Decisions describe the browser
seam as covering "exactly one thing" (the search-result click fix). The ticket
checklists and user stories require more observable browser coverage: ticket
02's right-half clicks and unchanged open/close behaviour, and user story 30's
tap; later specs extend it further. Those browser tests stay; the tables below
record which ticket checklist item or user story each browser test covers, so
the extension is deliberate and traceable. One row per test, with the test's
literal name as it appears in its spec file.

Rows for the site-directory-button-wall spec:

| Test | Covers |
| --- | --- |
| `homepage.spec.ts` — homepage shows the site title and its first post can be opened | ticket 01 (the browser seam itself) |

Rows for the mobile-nav-toc spec (the Covers column names the spec slug to
keep the ticket numbers unambiguous):

| Test | Covers |
| --- | --- |
| `table-of-contents.spec.ts` — the table of contents is the right-side rail with entries visible on load | mobile-nav-toc ticket 03 checklist item 6; user stories 16, 17 |
| `table-of-contents.spec.ts` — the table of contents stays the sticky right rail beside the article | mobile-nav-toc ticket 02 checklist item 5; user story 16 |
| `table-of-contents.spec.ts` — the active entry is scrolled into view in the rail while reading on | mobile-nav-toc ticket 02 checklist item 5; user story 15 |
| `table-of-contents.spec.ts` — the table of contents sits directly under the post title/date/tags and above the article body | mobile-nav-toc ticket 03 checklist item 1; user story 10 |
| `table-of-contents.spec.ts` — tapping an entry jumps to its section and marks it as current in the visible copy | mobile-nav-toc ticket 03 checklist item 3; user stories 13, 20 |
| `table-of-contents.spec.ts` — exactly one table of contents is exposed to assistive tech at a time | mobile-nav-toc ticket 03 checklist item 5; user story 19 |
| `table-of-contents.spec.ts` — jumping to a section marks that entry as the current one | mobile-nav-toc ticket 02 checklist item 3; user stories 15, 20 |
| `table-of-contents.spec.ts` — the marked entry updates as the reader scrolls | mobile-nav-toc ticket 02 checklist item 3; user stories 15, 20 |
| `layout-stability.spec.ts` — the page loads without content shifting under the reader | mobile-nav-toc user story 23 |

The disclosure-pinning table-of-contents tests (folding the list, toggling via
Enter/Space, re-opening a collapsed rail, per-copy disclosure state) were
deleted when nav-posts-search ticket 02 removed the disclosure; their
replacements are listed below.

Rows for the nav-posts-search spec (the Covers column names the spec slug to
keep the ticket numbers unambiguous). Table-of-contents tests kept from the
mobile-nav-toc spec are listed again with their nav-posts-search coverage:

| Test | Covers |
| --- | --- |
| `posts-page.spec.ts` — the posts page shows the Posts heading and the complete post list newest first | nav-posts-search ticket 01 checklist item 1 |
| `posts-page.spec.ts` — the filter bar spans the content width beneath the heading as bracketed plain text, and the input carries the placeholder and an accessible label | nav-posts-search ticket 01 checklist items 1, 5 |
| `posts-page.spec.ts` — the closing bracket hugs the control's text — collapsed at the placeholder, extending with what the reader types | post-review maintainer feedback (filter bar bracket placement) |
| `posts-page.spec.ts` — typing filters the list instantly and fuzzily over titles, tags, and excerpts — a typo still finds its post | nav-posts-search ticket 01 checklist item 2 |
| `posts-page.spec.ts` — every match stays visible — the filter has no result cap | nav-posts-search ticket 01 checklist item 3 |
| `posts-page.spec.ts` — when nothing matches the list is replaced by a single muted no posts match line | nav-posts-search ticket 01 checklist item 4 |
| `posts-page.spec.ts` — when the search index and the rendered list disagree, an empty list still shows the no posts match line | nav-posts-search ticket 01 checklist item 4 |
| `posts-page.spec.ts` — the filter has no URL state: navigating away or reloading clears it | nav-posts-search ticket 01 checklist item 6 |
| `posts-page.spec.ts` — the complete post list is present and no filter input is visible | nav-posts-search ticket 01 checklist item 7 |
| `table-of-contents.spec.ts` — the Contents label is plain static text and the entries are always visible | nav-posts-search ticket 02 checklist items 2–3; user stories 2, 5 |
| `table-of-contents.spec.ts` — the table of contents is the right-side rail with entries visible on load | nav-posts-search ticket 02 checklist item 6; user story 4 |
| `table-of-contents.spec.ts` — the table of contents stays the sticky right rail beside the article | nav-posts-search ticket 02 checklist item 6; user story 4 |
| `table-of-contents.spec.ts` — the active entry is scrolled into view in the rail while reading on | nav-posts-search ticket 02 checklist item 4; user story 6 |
| `table-of-contents.spec.ts` — the table of contents sits directly under the post title/date/tags and above the article body | nav-posts-search ticket 02 checklist item 2; user story 3 |
| `table-of-contents.spec.ts` — the table of contents above the article shows its entries fully expanded on load | nav-posts-search ticket 02 checklist item 2; user stories 2, 3 |
| `table-of-contents.spec.ts` — tapping an entry jumps to its section and marks it as current in the visible copy | nav-posts-search ticket 02 checklist item 4; user story 6 |
| `table-of-contents.spec.ts` — the entry and label line boxes are consistent with 14px and 16px text at the component's 1.8 line spacing | nav-posts-search ticket 02 checklist item 1; user story 1 |
| `table-of-contents.spec.ts` — the entries are visible and usable without script | nav-posts-search ticket 02 checklist items 2–3; user stories 2, 3 |
| `table-of-contents.spec.ts` — exactly one table of contents is exposed to assistive tech at a time | nav-posts-search ticket 02 checklist item 5; user story 27 |
| `table-of-contents.spec.ts` — jumping to a section marks that entry as the current one | nav-posts-search ticket 02 checklist item 4; user story 6 |
| `table-of-contents.spec.ts` — the marked entry updates as the reader scrolls | nav-posts-search ticket 02 checklist item 4; user story 6 |
| `table-of-contents.spec.ts` — each copy stays expanded and tracks the current section as the reader moves between viewports | nav-posts-search ticket 02 checklist items 2, 4; user stories 2, 6 |
| `homepage-recent.spec.ts` — the homepage lists at most the 10 most recent posts, newest first | nav-posts-search ticket 03 checklist item 1 |
| `homepage-recent.spec.ts` — the [all posts] link follows the post list and opens the complete list | nav-posts-search ticket 03 checklist item 2 |
| `homepage-fixtures.spec.ts` — the homepage shows exactly the 10 most recent posts, newest first | nav-posts-search ticket 03 checklist item 1 |
| `homepage-fixtures.spec.ts` — a request for a page-2 URL returns the site 404 page | nav-posts-search ticket 03 checklist item 3 |
| `homepage-fixtures.spec.ts` — the [all posts] link opens the complete list, including the capped posts | nav-posts-search ticket 03 checklist items 1–2 |
| `homepage-fixtures.spec.ts` — tag pages still paginate: a tag with more than 20 posts keeps its page 2 | nav-posts-search ticket 03 checklist item 4 |
| `site-nav.spec.ts` — the bracket links are home, posts, about, tags, dirs, blogroll, feed, then the theme toggle | nav-posts-search ticket 04 checklist item 1 |
| `site-nav.spec.ts` — the theme toggle label mirrors the mode through the cycle and the state persists | nav-posts-search ticket 04 checklist item 2 |
| `site-nav.spec.ts` — the theme toggle sits level with the bracket links | post-review maintainer feedback (toggle alignment) |
| `site-nav.spec.ts` — the site nav stays on one line on desktop: site title left, bracket group right | nav-posts-search ticket 04 checklist item 3 |
| `site-nav.spec.ts` — the site nav stacks into two rows at every phone width: site title, then the bracket links | nav-posts-search ticket 04 checklist item 4 |
| `site-nav.spec.ts` — the bracket nav links wrap rather than overflow on the narrowest phones | nav-posts-search ticket 04 checklist item 4 |
| `site-nav.spec.ts` — no search input or results dropdown is present in the nav at any viewport | nav-posts-search ticket 04 checklist item 5 |
| `site-nav.spec.ts` — the nav links and theme toggle are reachable in reading order and operable with the keyboard | nav-posts-search user story 26 |

Rows for the blogroll spec (the Covers column names the spec slug to keep the
ticket numbers unambiguous):

| Test | Covers |
| --- | --- |
| `blogroll.test.mjs` — the blogroll page shows its heading, Blogroll, a one-line tagline under it, and its entries — nothing else | post-review maintainer feedback (tagline under the title) |
| `blogroll.test.mjs` — blogroll entries render in data-file order with the name as the link text and the description below | blogroll ticket 02 checklist item 3 (destination host removed post-review) |
| `blogroll.test.mjs` — site nav shows [blogroll] linking to the blogroll on representative pages | blogroll ticket 02 checklist item 1 |
| `blogroll.test.mjs` — an entry with its own avatar image shows it large and lazy-loaded, ahead of its name and description, with the blog's name as alt text | post-review maintainer feedback (large leading avatar) |
| `blogroll.test.mjs` — an entry without an avatar image gets a generated initial avatar: the first letter of its name, with the blog's name as alt text | post-review maintainer feedback (generated initial avatars) |
| `blogroll.test.mjs` — blogroll links open safely in a new tab | blogroll ticket 02 checklist item 3 |

Rows for the list-filter amendment (the posts page's filter box on the site
directory and blogroll):

| Test | Covers |
| --- | --- |
| `list-filter.spec.ts` — the site directory page shows its filter box with the placeholder and an accessible label | post-review maintainer feedback (filter box on the list pages) |
| `list-filter.spec.ts` — the blogroll page shows its filter box with the placeholder and an accessible label | post-review maintainer feedback (filter box on the list pages) |
| `list-filter.spec.ts` — typing fuzzily filters the site directory list instantly — a typo still finds its entry | post-review maintainer feedback (filter box on the list pages) |
| `list-filter.spec.ts` — typing fuzzily filters the blogroll list instantly — a typo still finds its entry | post-review maintainer feedback (filter box on the list pages) |
| `list-filter.spec.ts` — clearing the site directory filter restores the complete list | post-review maintainer feedback (filter box on the list pages) |
| `list-filter.spec.ts` — clearing the blogroll filter restores the complete list | post-review maintainer feedback (filter box on the list pages) |
| `list-filter.spec.ts` — when nothing matches, the site directory list is replaced by a single muted empty-result line | post-review maintainer feedback (filter box on the list pages) |
| `list-filter.spec.ts` — when nothing matches, the blogroll list is replaced by a single muted empty-result line | post-review maintainer feedback (filter box on the list pages) |
| `list-filter.spec.ts` — without JavaScript the site directory page is the plain complete list with no filter control | post-review maintainer feedback (filter box on the list pages) |
| `list-filter.spec.ts` — without JavaScript the blogroll page is the plain complete list with no filter control | post-review maintainer feedback (filter box on the list pages) |
| `site-directory.test.mjs` — the built site directory ships the filter bar hidden for its script to reveal | post-review maintainer feedback (filter box on the list pages) |
| `blogroll.test.mjs` — the built blogroll page ships the filter bar hidden for its script to reveal | post-review maintainer feedback (filter box on the list pages) |

Rows for the full-width layout change (direct maintainer request, no spec):

| Test | Covers |
| --- | --- |
| `full-width-layout.spec.ts` — page bodies stretch to the whole window — their width tracks the window as it grows | maintainer request (remove the width limit on all page bodies) |
| `full-width-layout.spec.ts` — the nav bar stretches to the whole window — the title-to-bracket span tracks the window as it grows | maintainer request (remove the width limit on the nav bar — title, nav links) |

Rows for the gutter-and-favicon amendment (direct maintainer request):

| Test | Covers |
| --- | --- |
| `full-width-layout.spec.ts` — the side gutter matches the gap between the nav bar and the page title | maintainer request (side gutters as wide as the nav-to-title gap) |
| `site-nav.spec.ts` — the site favicon sits before the nav title | maintainer request (the site favicon before the nav title) |
Rows for the styling-fixes spec's markdown tables (the Covers column names
the spec slug to keep the ticket numbers unambiguous):

| Test | Covers |
| --- | --- |
| `markdown-tables.spec.ts` — a wide table never makes the page drift sideways at phone width | styling-fixes ticket 02 checklist item 4; user stories 5, 6 |
| `markdown-tables.spec.ts` — every column of a wide table is reachable by scrolling its own region | styling-fixes ticket 02 checklist items 4, 5 (semantics guarded by the role-based table and header locators); user stories 5, 7, 15 |
| `markdown-tables.spec.ts` — a wide code block keeps scrolling inside its own element and the page never drifts | styling-fixes ticket 02 checklist item 7; user story 11 |
| `markdown-tables.spec.ts` — table cells carry grid borders and zebra stripes tied to the site's own design tokens | styling-fixes ticket 02 checklist items 1, 3; user stories 1, 3 |
| `markdown-tables.spec.ts` — the table borders and zebra stripes hold in dark mode too | styling-fixes ticket 02 checklist item 6; user story 9 |

Rows for the styling-fixes spec's tag pills (the Covers column names the
spec slug to keep the ticket numbers unambiguous):

| Test | Covers |
| --- | --- |
| `tag-pills.spec.ts` — a Tag pill in post metadata renders at the same scale as a Site nav link | styling-fixes ticket 03 checklist items 1, 3; user stories 12, 13 |
| `tag-pills.spec.ts` — Tag pills in listings render at the same scale as a Site nav link | styling-fixes ticket 03 checklist items 1, 3; user story 13 |
| `tag-pills.spec.ts` — Tag pills on tag pages render at the same scale as a Site nav link | styling-fixes ticket 03 checklist items 1, 3; user story 13 |
