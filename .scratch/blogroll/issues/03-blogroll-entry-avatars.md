# 03: Blogroll entry avatars

**What to build:** A blogroll entry may carry an avatar. When present, it renders beside the entry's name as a small square rounded image, lazy-loaded, with the blog's name as its alt text; it works from a remote address or from an image served by this site. When absent, the entry renders text-only with no placeholder. The **blogroll entry** gains its optional avatar source field (any address an image element can load; no processing or fetching) and the rest of the blogroll contract is untouched — as are the site directory, the search index, and the feed. The avatar is deliberately not a **Button**.

**Blocked by:** 02 — Blogroll page and [blogroll] nav link

**Status:** resolved

- [x] An entry with an avatar renders a small square rounded, lazy-loaded image beside its name, with the blog's name as alt text.
- [x] An entry without an avatar renders text-only, with no placeholder image.
- [x] Both cases are covered by built-HTML tests; `pnpm test` is green.
- [x] The avatar field is optional on the blogroll entry type; existing entries remain valid unchanged.

## Answer

Implemented on `blogroll/03-blogroll-entry-avatars` (commit `45dbde2`, merged `17ec2df`; code-review fixes `e510f40`, merged `55508d4`). The avatar renders beside the entry's name as a plain `<img>` (ButtonWall prior art; no `astro:assets`): the entry's avatar address as `src` (remote or site-served), the blog's name as `alt`, `loading="lazy"`, square 24×24 attributes, `.blogroll-avatar` styling (small, `object-fit: cover`, uniformly rounded). No avatar → text-only, no placeholder. Both cases covered by built-HTML tests derived from the entry collection, each with an explicit existence guard so both contracts stay covered by live data. Site directory, search index, feed, and button wall untouched — the avatar is deliberately not a **Button**.

## Comments

- The optional `avatar` field was declared during ticket 02 (its checklist scopes the field but not its rendering); checklist item 4 here is satisfied by that declaration — existing entries stayed valid unchanged.
- Seed data: `jvns.ca` (with a remote favicon avatar) beside `huizm` (without) so both cases have live examples. Curating, reordering, or pruning entries is a pure data edit; tests won't break.
- No site-served avatar is seeded (no honest one exists yet) — the field accepts one, and adding it is a one-line data edit.
- "Small" and "uniformly rounded" are visual traits outside the built-HTML seam; tests assert the visitor-receivable facts (src, alt, lazy loading, square via equal width/height attributes — ButtonWall precedent).
