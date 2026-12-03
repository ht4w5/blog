# Spec: Blogroll — a page of links to other people's blogs

**Status:** resolved

## Problem Statement

The site links to the owner's own work through the **site directory**, but there is
nowhere a reader can go to find the other people's blogs the owner reads and wants to
point at. Readers who enjoy this blog have no way to discover the rest of the owner's
reading, and the owner has no home for that list short of writing a blog post about it
that immediately goes stale.

## Solution

A **blogroll**: its own page at `/blogroll`, reachable from a new `[blogroll]` item in
the **site nav**'s bracket bar, listing one **blogroll entry** per blog. Each blogroll
entry shows the blog's avatar beside its name, the name links to the blog, the
destination host is visible next to the name, and a one-line description sits under
them. The page carries only its title and its entries — no preamble. Entries live in a
single collection the maintainer edits directly; the order of that collection is the
display order.

The blogroll stays deliberately separate from the **site directory**: the site
directory lists destinations published under this domain, the blogroll lists other
people's blogs.

## User Stories

1. As a reader, I want a blogroll page reachable from the site nav, so that I can find
   the other people's blogs this site points at.
2. As a reader, I want the nav item to read `[blogroll]` in the existing bracket style,
   so that the bar keeps its tidy uniform look.
3. As a reader, I want `[blogroll]` to sit with the other bracket items in the nav's
   established order — after `[dirs]`, before `[feed]` — so that the bar stays
   predictable as items are added.
4. As a reader, I want the blogroll reachable by its own address, so that I can
   bookmark it or send it to someone.
5. As a reader, I want each blogroll entry's name to be the link text, so that I always
   know what I am clicking.
6. As a reader, I want the blog's avatar shown beside its name, so that I can recognise
   a blog at a glance.
7. As a reader, I want the avatars small, square, and uniformly rounded, so that the
   list reads as one tidy unit instead of a wall of mismatched images.
8. As a reader, I want the destination host shown in muted text next to each name, so
   that I can see where a link goes before it opens.
9. As a reader, I want a one-line description under each name, so that I can tell what
   a blog is about before I visit it.
10. As a reader, I want the blog links to open safely in a new tab, so that I do not
    lose my place on the blogroll while exploring.
11. As a reader, I want an entry with no avatar to render as plain text with no
    placeholder box, so that the list never looks broken or half-loaded.
12. As a screen reader user, I want each avatar to carry the blog's name as its alt
    text, so that images are not opaque noise when I browse non-visually.
13. As a reader on a slow connection, I want avatars to load lazily, so that the page
    itself arrives immediately.
14. As a reader on a narrow phone, I want entries to wrap cleanly rather than overflow,
    so that nothing is cut off at any width.
15. As a reader, I want the page to show only its title and its entries, so that it is
    direct and uncluttered.
16. As a reader, I want the blogroll page to use the same list look as the other list
    pages on the site, so that the site feels like one coherent place.
17. As a reader, I want the entries in the maintainer's deliberate order, so that the
    list reflects curation rather than accident.
18. As a maintainer, I want every blogroll entry in one collection, so that adding a
    blog is a single edit to one place.
19. As a maintainer, I want the collection's order to be the display order, so that
    reordering is a data edit and never a rendering change.
20. As a maintainer, I want a blogroll entry's name, link, and description to be
    required and its avatar optional, so that entries cannot be published half-formed
    while a missing image stays perfectly acceptable.
21. As a maintainer, I want a blogroll entry's link restricted to absolute web
    addresses, so that the blogroll cannot accidentally point inside this site — that
    is the site directory's job.
22. As a maintainer, I want the blogroll kept distinct from the site directory, so that
    other people's blogs and same-domain destinations never get mixed together.
23. As a maintainer, I want avatars to work both from this site's own static assets and
    from remote addresses, so that I can use whatever image a blog offers.
24. As a maintainer, I want the tests to derive their expectations from the entry
    collection, so that adding or reordering blogs stays a data-only change that cannot
    break the build.
25. As a maintainer, I want the blogroll kept out of the site directory, the search
    index, and the feed, so that each of those keeps exactly the job it has today.

## Implementation Decisions

- A new **blogroll entry** data module, shaped like the site directory's data module:
  a typed entry interface plus one exported collection whose array order is the display
  order. Editing the collection is the entire maintenance workflow.
- The entry interface has four fields: a display name, a link, a one-line description,
  and an optional avatar image source. Name, link, and description are required.
- The link accepts only absolute web addresses. A root-relative path is a type error,
  keeping the blogroll from ever holding same-domain destinations (the site
  directory's domain).
- The avatar source is any address an image element can load — a remote blog
  favicon/avatar, or an image served from this site's static asset directory. No image
  processing, fetching, or validation.
- A new blogroll page rendering the collection in the existing post-list look: each
  entry's heading is the avatar (small, square, rounded, lazy-loaded, alt text = the
  blog's name) followed by the name as the link and the destination host in muted
  text; the description follows on a muted line. An entry without an avatar renders
  text-only, with no placeholder.
- The page heading is `Blogroll` and there is no intro copy whatsoever: title and
  entries, nothing else.
- External links reuse the site's existing external-link policy helper — absolute
  addresses open in a new tab with safe rel attributes. No bespoke link behaviour.
- The site nav's bracket bar gains `[blogroll]` between `[dirs]` and `[feed]`; the
  bracket convention itself is unchanged.
- The blogroll appears nowhere else: not in the site directory, not in the search
  index, not in the feed. The nav item is the only way in, like the other top-level
  pages.
- No relationship or reciprocity information is maintained for any blogroll entry —
  not as a field, not as page copy. The list is just the list.
- The glossary gained the terms **Blogroll** and **Blogroll entry** during design,
  explicitly distinct from **site directory** / **directory entry**. A blogroll entry's
  avatar is deliberately not a **Button** (which is a classic 88×31 link image in the
  button wall).
- No ADR: nothing here is hard to reverse, surprising without context, or the result
  of a real trade-off.

## Testing Decisions

- A good test asserts only what a visitor receives: visible text, link destinations and
  link semantics, image alt text, and document order of that content. Never CSS values,
  markup structure minutiae, or script internals. This is the standard the existing
  test helpers already hold themselves to.
- Modules tested: the built blogroll page (its rendering contract and its data-file
  ordering), and the site nav's bracket set and order.
- Seams: one seam for all new tests — the built-HTML seam, asserting on the HTML the
  build emits. The existing browser seam is touched only where it is already testing
  the nav bracket bar and must learn the new `[blogroll]` item. No new seam is created.
- Prior art: the site-directory built-HTML test is the direct model for the blogroll
  test — it derives its expectations from the entry data module so data edits stay
  data-only while the rendering contract stays under test. The site-nav browser spec is
  the prior art for the bracket-bar assertions.
- Test cases: entries render in collection order with name, link, description, and
  avatar alt text; a missing avatar renders text-only; links carry the shared safe new
  tab attributes; the page has no intro copy; the nav contains `[blogroll]` in place.

## Out of Scope

- Any reciprocity, link-back, or relationship tracking — explicitly not maintained.
- Inclusion in the site directory, the search index, the RSS feed, or any webring.
- Automatic discovery or fetching of favatars, avatars, or blog metadata; link
  checking or dead-link reporting.
- Image processing, resizing, or optimization pipelines.
- Sorting, filtering, searching, or tagging on the blogroll.
- Any admin UI or content-collection-based authoring; the data collection is the
  authoring surface.
- Changes to the button wall, flair badges, or the **Button** concept.

## Further Notes

- The blogroll is a sibling of the site directory, not a variant of it: same-domain
  destinations stay in the site directory, other people's blogs live here. Keeping
  that line sharp is why the entry link type forbids root-relative paths.
- The maintainer experience is intentionally identical to the site directory: one
  data-file edit adds, removes, or reorders a blogroll entry.

## Comments

- Implemented on `blogroll-integration`; tickets 01–03 all resolved. Two-axis code review (Standards + Spec) run against `main`; findings fixed in `e510f40`. Adjudications and suppressions: the ticket-02 checklist's "exactly one heading" was followed over the spec's "each entry's heading" wording — entries are not heading elements (`.blogroll-name` styled anchor mirrors the post-item look); the avatar `loading`/dimension assertions kept despite the markup-minutiae bar because the tickets explicitly checklist lazy-loading and square; the hoisted `escapeHtml` gained apostrophe escaping (needed generalization); a pre-existing stale-expectation repair (`b3c4169`) rides along to keep `pnpm test` green, and the literal post-list test constants it touches remain a drift risk the data-derived style (story 24) should eventually retire.
- Post-review maintainer amendments (applied after close-out): a one-line tagline "Collection of other people's blogs." sits under the page title — revising the no-intro-copy decision — and an entry's avatar is large and sits to the left of the name and the description — revising avatar-beside-name. Tests and traceability rows updated; Covers recorded as post-review maintainer feedback.
- Post-review maintainer amendments (second pass): the destination host text beside
  each name was removed, and an entry without its own avatar now leads with a generated
  initial tile (the name's first letter in white on a name-derived color, inline SVG) instead
  of rendering text-only — revising user stories 8 and 11.
- Post-review maintainer amendments (third pass): the posts page's filter box now sits
  on the blogroll too (and on the site directory) — fuzzy over each entry's name and
  description, no-JS plain list preserved — revising the Out-of-Scope line about
  filtering. The blogroll still stays out of the search index: the filter matches over
  the page's own entries (scripts/list-filter.ts), not /search-index.json. The avatar's
  flex layout needed a [hidden] rule so the filter can really hide an entry.
