# Spec: markdown table styling + Tag pill sizing

**Status:** resolved

## Problem Statement

Markdown tables in posts look ugly: cells are cramped against each other, nothing
separates columns or rows, and dense tables (like the 5-column parameter table in
the nginx post) are hard to scan because consecutive rows blur together. Wide
tables overflow their container and get clipped, hiding content from the reader.

Separately, Tag pills render smaller than every other bracketed item on the site.
Next to the Site nav's bracket links and the rest of the bracket bar they look
cramped and off-scale, making post metadata feel like an afterthought.

## Solution

Tables in rendered markdown become first-class readable content: full grid
borders around every cell, comfortable cell padding, zebra stripes on alternating
body rows so dense tables scan easily, and horizontal scrolling inside the table's
own container so wide tables never disturb the page around them.

Tag pills scale up to exactly match Site nav links, so every bracketed item on the
site shares one consistent scale.

## User Stories

1. As a reader, I want every table cell bordered so that columns and rows are visually distinct and I never lose my place scanning a wide table.
2. As a reader, I want table cells to have comfortable padding so that text does not touch the cell borders and tables are pleasant to read.
3. As a reader, I want alternating row striping so that my eye can follow one row across many columns without drifting to a neighbouring row.
4. As a reader, I want the table header visually distinct from body rows so that I always know which column I am reading.
5. As a reader on a phone, I want a wide table to scroll horizontally within its own region so that I can read all columns without the whole page sliding sideways.
6. As a reader on a phone, I want the page itself to never scroll horizontally when a wide table is present so that I never experience sideways page drift while reading.
7. As a reader, I want every column of a wide table to be reachable by scrolling so that no content is hidden or clipped.
8. As a reader, I want table text at the normal body reading size so that dense tables (including tables with Simplified Chinese content) stay legible.
9. As a reader in dark mode, I want table borders and zebra stripes to look right against the dark background so that tables are as readable at night as in the day.
10. As a reader, I want tables on any rendered markdown page — posts and the about page alike — to look consistent so that the whole site reads as one design.
11. As a reader, I want code blocks and other scrollable content to behave exactly as before so that fixing tables does not disturb anything else in a post.
12. As a reader, I want a Tag pill to be the same size as a Site nav link so that the site's bracketed items form one coherent visual language.
13. As a reader, I want Tag pills in every place they appear — post metadata, listings, tag pages — to share that same scale so that tag presentation is consistent across the site.
14. As a reader, I want Tag pills to keep their tag hue and bracket styling so that they remain recognisable as tags while matching the site's scale.
15. As a screen reader user, I want tables to keep their table semantics so that rows, columns, and headers are still announced correctly after the scrolling fix.
16. As a post author, I want any markdown table I write to be readable by default so that I never need custom markup or styling to get good tables.
17. As a post author, I want wide tables to degrade gracefully on small screens so that I can write tables with as many columns as the content needs.
18. As a site maintainer, I want the table styling to use the existing design tokens so that light and dark themes stay in sync automatically.
19. As a site maintainer, I want automated coverage of the table look-and-feel and the Tag pill scale so that later refactors cannot silently regress them.
20. As a site maintainer, I want the visual-contract test exception documented in the test guide so that future tests stay within the repo's testing doctrine.

## Implementation Decisions

- A small rehype plugin in the markdown pipeline wraps every emitted table in a
  dedicated scroll container. The plugin is inline in the site's build config —
  no new dependency. This mirrors how code blocks already scroll inside their own
  element, and it preserves the table element's semantics for assistive tech
  (the discarded alternative, making the table element itself the scroll block,
  strips table semantics from the accessibility tree).
- The scroll container approach means the post-content region's existing
  `overflow-x` suppression is untouched: the container scrolls internally, so
  nothing around it moves.
- Table styling lives in the global stylesheet as plain element selectors
  alongside the existing markdown typography rules (blockquote, code, pre, rule),
  covering all rendered markdown — posts and the about page — not just posts.
- Borders: full grid, collapsed, 1px solid using the existing border design
  token. Header cells are left-aligned and bold, overriding the browser default
  centre alignment.
- Cell padding is modest (~0.35rem 0.75rem). Table text keeps the body reading
  size; no table-specific font size.
- Zebra stripes: even body rows only, header excluded. The stripe background
  reuses the existing code-background token, which is already theme-proven, so
  dark mode works through the existing three-layer theme system with no new
  tokens and no theme-block additions. No hover states (tables are read, not
  clicked).
- Tag pill sizing: the font size moves from the current small outlier size to
  the nav-link size (0.75rem to 0.875rem) — a one-line change. Only the font
  size changes; the hue colouring, bracket pseudo-elements, and dark-mode
  overrides are untouched.
- Both changes are trivially reversible CSS/config tweaks; the wrapper-vs-
  display trade-off and the token reuse are the only real trade-offs, so no ADR
  passes the hard-to-reverse test.
- The term **Tag pill** is recorded in the glossary (already done).

## Testing Decisions

- A good test asserts what a visitor sees and does — rendered appearance,
  reachable content, absence of page-level drift — never markup structure
  minutiae or script internals. Role-based locators where interactions are
  involved.
- One seam only: the browser seam (Playwright against the real preview server).
  The built-HTML seam gains nothing here; one seam beats two.
- Two new browser specs:
  - A markdown-tables spec, using the live nginx post's real tables
    (hardcoded-literal expectation style: the regression contract is "rendered
    tables stay readable", not the post's content). It asserts: at mobile width
    a wide table never makes the page scroll horizontally; every column is
    reachable by scrolling the table's container; and the visual contract —
    bordered cells, zebra stripes on even body rows with the header excluded.
  - A tag-pills spec asserting a Tag pill renders at the same scale as a Site nav
    link — a relational assertion, so it cannot rot when the site's type scale
    changes.
- Doctrine carve-out (to be documented in the test guide): visual-contract tests
  may assert computed styles only relationally — against the site's own design
  tokens (border token, code-background token) or against another element (Tag
  pill vs. Site nav link) — never against literal values. This keeps the "no CSS
  property values" doctrine's spirit (no brittle magic numbers) while guarding
  the borders/stripes contract. Screenshot snapshots were considered and
  rejected as heavyweight machinery for a personal blog.
- Prior art: the existing browser specs for the table-of-contents rail and the
  site nav (role-based navigation, viewport manipulation, sticky/scroll
  assertions).
- One traceability row per test in the test guide's per-spec tables.

## Out of Scope

- Tables outside rendered markdown (there are none).
- New design tokens, hover effects, table captions, responsive column hiding, or
  vertical stacking of tables on narrow screens.
- Any change to Tag pill hue, bracket pseudo-elements, padding, border radius, or
  to the styling of other bracket links — the decision is font-size parity with
  Site nav links only, not a pill redesign.
- Screenshot or visual-regression test machinery.
- Content edits to the about page or the nginx post.
- Theme toggle or theme-system changes.

## Further Notes

- Known interplay to respect during implementation: the post-content region sets
  `overflow-x: hidden`, which would clip a wide table before any scroll container
  could engage. The container-level scrolling resolves this without touching the
  region's overflow rule; if implementation instead relaxes that rule, the
  code-block and CJK-overflow behaviour it protects must be re-verified.
- The dark-mode theme system is three layers (root tokens, system-preference
  layer, explicit-theme layer). Using existing tokens keeps both dark layers
  free of edits.
- Only one content file currently contains tables (the nginx post, six tables,
  one with five columns), so post-edit content is a stable, minimal test source.

## Comments

- Implemented on `styling-fixes-integration`; tickets 01–03 all resolved. Two-axis code review (Standards + Spec) run against `main`; all findings fixed in `ac975ef` (merged `aa9a5f8`). Adjudications and suppressions: `table { width: max-content; min-width: 100% }` and the `.table-scroll` margin kept despite not being literally in the spec — `max-content` is the machinery that produces the overflow the scroll container exists for and `min-width: 100%` keeps narrow tables at content width; the review's scope-creep flags on both are overruled on that basis. The wrapper gained `role="region"` + `aria-label` + `tabindex="0"` in the fix pass — a scrollable region must be keyboard-scrollable (stories 7/15) and it let the tests drop structural `xpath=..` navigation for role-based locators; the `<table>` itself is untouched. The border-stroke contract is relational against the site's `hr` stroke (same rule, same token) instead of the initial `> 0` literal — the review's worst finding on both axes. The review's duplication findings were deduped into shared helpers/fixtures (`POST_URL`/`POST_TAGS` in `tests/browser/helpers.ts`). A code-block no-drift regression guard was added inside the existing markdown-tables spec (beyond the "two new browser specs" plan, same seam and file) to give checklist item 7 automated teeth; screenshot machinery remains out. User story 8 (CJK legibility) rests on "no table font size" — no CJK table fixture exists and content edits stay out of scope.
- Follow-up (from the fix-pass merge): Astro caches rendered markdown in `node_modules/.astro/data-store.json` and does not invalidate it on `astro.config.mjs` edits — a stale cache silently dropped the wrapper's new attributes mid-review. `pnpm test`'s build step should clear `node_modules/.astro` after markdown-pipeline config changes, or the test guide should warn about it.
