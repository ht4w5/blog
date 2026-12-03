# 02: Readable markdown tables

**What to build:** Every table in rendered markdown — posts and the about page alike — is readable by default: full grid borders around every cell, comfortable cell padding, a distinct bold left-aligned header, and zebra stripes on even body rows so dense tables (like the nginx post's five-column parameter table) scan row by row. Wide tables scroll horizontally inside their own container, so at mobile width the page itself never drifts sideways and every column remains reachable. Table semantics survive for screen readers. Both themes look right with no new design tokens. Ships with the markdown-tables browser spec covering mobile no-drift, column reachability, and the borders/stripes visual contract (per ticket 01's carve-out), plus its traceability rows in the test guide.

**Blocked by:** 01 — visual-contract test carve-out

**Status:** resolved

- [x] Every rendered table cell has a collapsed 1px grid border using the existing border token
- [x] Cells have comfortable padding (~0.35rem 0.75rem) and keep the body reading size
- [x] Header cells are bold and left-aligned; zebra stripes cover even body rows only, using the existing code-background token
- [x] A wide table scrolls horizontally within its own container; the page never scrolls horizontally at mobile width; all columns are reachable
- [x] Table semantics for assistive tech are preserved
- [x] Dark mode renders borders and stripes correctly through the existing theme system
- [x] Code blocks and other scrollable post content behave exactly as before
- [x] The markdown-tables browser spec covers no-drift, reachability, and the visual contract, with traceability rows in the test guide

## Answer

Implemented on `styling-fixes/02-readable-markdown-tables` (commit `61cb61b`, merged `95f948c`), with review fixes on `styling-fixes/fix-code-review` (`ac975ef`, merged `aa9a5f8`). An inline `rehypeWrapTables` plugin in `astro.config.mjs` (no new dependency — hand-walked hast tree) wraps every emitted markdown table in a `<div class="table-scroll">` scroll region, so posts and the about page alike get the styling through the global stylesheet's unscoped element selectors: collapsed 1px `var(--color-border)` grid, `0.35rem 0.75rem` padding at body reading size, bold left-aligned `th`, `tbody tr:nth-child(even)` stripes on `var(--color-code-bg)` — zero token/theme edits. `.post-content`'s `overflow-x` rule untouched. The wrapper gained `role="region"` + `aria-label` + `tabindex="0"` in the review pass (keyboard-scrollable region, stories 7/15); the `<table>` element itself is unchanged so semantics survive. `tests/browser/markdown-tables.spec.ts` covers phone no-drift, column reachability, the borders/stripes visual contract (relational per ticket 01 — cell stroke compared to the site's `hr` stroke, colours to the tokens), dark mode, and a code-block regression guard; 5 tests with traceability rows in `tests/README.md`.

## Comments

- Checklist item 2's padding/reading-size has no dedicated test — the spec's Testing Decisions define the visual contract as borders + stripes only; the padding is plain CSS reviewed by eye.
- User story 8 (CJK legibility) is satisfied by setting no table font size — no CJK table fixture exists in the content (content edits out of scope).
- The table's `width: max-content; min-width: 100%` (plus the wrapper's `margin: 1em 0`) were kept despite not being literally in the spec: `max-content` is the machinery that produces the overflow the scroll container exists for, and `min-width: 100%` keeps narrow tables aligned with the content width. Adjudicated in the spec's Comments.
- Gotcha for future pipeline work: Astro caches *rendered* markdown in `node_modules/.astro/data-store.json` and does not invalidate it on `astro.config.mjs` edits — a stale cache silently dropped the wrapper's new attributes mid-review. Clear `node_modules/.astro` (not just `.astro`) after markdown-pipeline changes; possible follow-up: have `pnpm test`'s build step do so.
