# 03: Blogroll entry avatars

**What to build:** A blogroll entry may carry an avatar. When present, it renders beside the entry's name as a small square rounded image, lazy-loaded, with the blog's name as its alt text; it works from a remote address or from an image served by this site. When absent, the entry renders text-only with no placeholder. The **blogroll entry** gains its optional avatar source field (any address an image element can load; no processing or fetching) and the rest of the blogroll contract is untouched — as are the site directory, the search index, and the feed. The avatar is deliberately not a **Button**.

**Blocked by:** 02 — Blogroll page and [blogroll] nav link

**Status:** ready-for-agent

- [ ] An entry with an avatar renders a small square rounded, lazy-loaded image beside its name, with the blog's name as alt text.
- [ ] An entry without an avatar renders text-only, with no placeholder image.
- [ ] Both cases are covered by built-HTML tests; `pnpm test` is green.
- [ ] The avatar field is optional on the blogroll entry type; existing entries remain valid unchanged.
