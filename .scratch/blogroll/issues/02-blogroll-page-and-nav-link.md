# 02: Blogroll page and [blogroll] nav link

**What to build:** A reader sees `[blogroll]` in the site nav's bracket bar, between `[dirs]` and `[feed]`, and follows it to the blogroll page at `/blogroll`. The page shows only its heading, `Blogroll`, and its blogroll entries in the collection order — no intro copy. Each entry is a **blogroll entry**: its name is the link text (opening safely in a new tab via the site's shared external-link policy), the destination host appears in muted text beside the name, and the one-line description sits on a muted line below. Entries live in one data module whose array order is the display order; adding or reordering a blog is a data-file edit only. A blogroll entry's fields are name, link, description (all required) and an optional avatar (not part of this ticket); the link type accepts only absolute web addresses, keeping the blogroll distinct from the **site directory**. No reciprocity or relationship information is maintained.

**Blocked by:** 01 — Extract shared built-HTML test helpers

**Status:** ready-for-agent

- [ ] The site nav bracket bar reads `[home] [posts] [about] [tags] [dirs] [blogroll] [feed]` with the theme toggle last; the browser nav spec asserts the new item and passes.
- [ ] `/blogroll` renders exactly one heading, `Blogroll`, and no intro copy.
- [ ] Every blogroll entry renders in collection order with its name as the link text, its href as the link destination (safe new tab semantics), its destination host in muted text, and its description as visible text below.
- [ ] The blogroll entry type requires name, link, and description and rejects root-relative links.
- [ ] Built-HTML tests derive their expectations from the entry data module (like the site-directory test's prior art), so data edits stay data-only; `pnpm test` is green.
