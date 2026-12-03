# 01: Extract shared built-HTML test helpers

**What to build:** The escaping and anchor-finding logic the site-directory built-HTML test keeps to itself is hoisted into the shared helper module of the built-HTML test seam, so the site-directory test and the upcoming blogroll test assert through one implementation. Pure prefactor: no rendered output changes, the entire suite stays green.

**Blocked by:** None (can start immediately)

**Status:** resolved

- [x] The escaping helper and the entry-anchor-finding logic live in the built-HTML seam's shared helper module rather than inside a single test file.
- [x] The site-directory test uses the shared helpers and passes unchanged in its assertions.
- [x] The full test suite (`pnpm test`) is green with no site output change.

## Answer

Implemented on `blogroll/01-shared-built-html-helpers` (commits `e33f545` hoist, `b3c4169` test unstick; merged `4f87293`). `escapeHtml` and the entry-anchor finder now live in the built-HTML seam's shared module `tests/html/helpers.mjs`; `tests/html/site-directory.test.mjs` asserts through them with its assertions unchanged (its private copies deleted). The anchor finder is generalized to `findEntryAnchor(html, label, href)` — the site-directory call shape passes the URL as both label and href; the blogroll test passes the display name and link. Full suite green, no site output change.

## Comments

- The suite was already red on the integration base before this ticket: content commits had added a third published post while three tests hardcoded "the site's two posts". Ticket checklist 3 cannot hold without unsticking them, so commit `b3c4169` updates those expectations (test-only). The data-derived expectation style this spec's story 24 wants is the long-term antidote; the post-list tests remain literal and will go stale again on the next content addition — possible follow-up ticket.
- The hoisted `escapeHtml` gained apostrophe escaping (`&#39;`) during ticket 02 to match Astro's serialization — a needed generalization for apostrophe-bearing blogroll text, recorded here for traceability.
