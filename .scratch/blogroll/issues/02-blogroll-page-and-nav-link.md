# 02: Blogroll page and [blogroll] nav link

**What to build:** A reader sees `[blogroll]` in the site nav's bracket bar, between `[dirs]` and `[feed]`, and follows it to the blogroll page at `/blogroll`. The page shows only its heading, `Blogroll`, and its blogroll entries in the collection order — no intro copy. Each entry is a **blogroll entry**: its name is the link text (opening safely in a new tab via the site's shared external-link policy), the destination host appears in muted text beside the name, and the one-line description sits on a muted line below. Entries live in one data module whose array order is the display order; adding or reordering a blog is a data-file edit only. A blogroll entry's fields are name, link, description (all required) and an optional avatar (not part of this ticket); the link type accepts only absolute web addresses, keeping the blogroll distinct from the **site directory**. No reciprocity or relationship information is maintained.

**Blocked by:** 01 — Extract shared built-HTML test helpers

**Status:** resolved

- [x] The site nav bracket bar reads `[home] [posts] [about] [tags] [dirs] [blogroll] [feed]` with the theme toggle last; the browser nav spec asserts the new item and passes.
- [x] `/blogroll` renders exactly one heading, `Blogroll`, and no intro copy.
- [x] Every blogroll entry renders in collection order with its name as the link text, its href as the link destination (safe new tab semantics), its destination host in muted text, and its description as visible text below.
- [x] The blogroll entry type requires name, link, and description and rejects root-relative links.
- [x] Built-HTML tests derive their expectations from the entry data module (like the site-directory test's prior art), so data edits stay data-only; `pnpm test` is green.

## Answer

Implemented on `blogroll/02-blogroll-page-and-nav-link` (commit `c2c51ba`, merged `b3927b1`; code-review fixes `e510f40`, merged `55508d4`). `[blogroll]` sits in the bracket bar between `[dirs]` and `[feed]` (`BaseLayout.astro`), asserted at both seams. `/blogroll` renders the heading `Blogroll` and entries only. Entries come from `src/data/blogroll.ts` (array order = display order): name as link text through the shared `externalLinkAttrs` safe-new-tab policy, destination host in muted text beside the name, description on a muted line below, in the post-list look. The `BlogrollEntry` type requires name/link/description with the link typed `` `http://${string}` | `https://${string}` `` so root-relative paths are compile-time errors. Built-HTML tests derive expectations from the data module. GLOSSARY's **Site nav** bracket list updated.

## Comments

- Spec/ticket divergence adjudicated: the spec says "each entry's heading is the avatar … followed by the name as the link", while this ticket's checklist says "exactly one heading, `Blogroll`". Followed the checklist — entries are not heading elements (`.blogroll-name` is a styled anchor mirroring the post-item heading look), so the page has exactly one heading. If the spec's "heading" meant the entry's top line loosely, nothing is lost; if it meant an `h2` per entry, this needs a follow-up.
- The escaping helper gained apostrophe escaping here (`&#39;`, matching Astro's serialization) so data with apostrophes can match rendered HTML.
- Type-level checklist item is declaration-only: the repo has no typecheck script, and the spec's Testing Decisions scope tests to the page and nav.
