# 03: Tag pill scale parity with Site nav

**What to build:** A Tag pill renders at exactly the Site nav link scale in every place it appears — post metadata, listings, tag pages — so the site's bracketed items share one coherent visual language. The Tag pill keeps its hue, bracket styling, and dark-mode appearance; only its size changes. Ships with the tag-pills browser spec asserting scale parity relationally (Tag pill vs. Site nav link, per ticket 01's carve-out) and its traceability rows in the test guide.

**Blocked by:** 01 — visual-contract test carve-out

**Status:** resolved

- [x] Tag pills render at the nav-link size (0.875rem) everywhere they appear
- [x] Hue, bracket pseudo-elements, and dark-mode colouring are unchanged
- [x] The tag-pills browser spec asserts relational scale parity with Site nav links
- [x] Traceability rows are added to the test guide

## Answer

Implemented on `styling-fixes/03-tag-pill-scale-parity` (commit `3e976c0`, merged `a9c02a4`). The one-line change: `.tag-pill` font size `0.75rem` → `0.875rem` in `src/styles/global.css`, matching `.nav-links a`; hue, bracket pseudo-elements, padding, border radius, dark-mode overrides, and other bracket links untouched (the diff is exactly one line). `tests/browser/tag-pills.spec.ts` asserts relational scale parity (Tag pill computed font size vs. a Site nav link's, per ticket 01's carve-out — no literal values) in post metadata, listings, and tag pages; 3 tests with traceability rows in `tests/README.md`.

## Comments

- Checklist item 2 is covered by scope rather than tests — the spec's Testing Decisions assert relational parity only, and the one-line diff is the evidence.
- Locator note: the post page's `.post-nav` is a second `<nav>` carrying a literal `[home]` link, so the parity target is the Site nav's `[posts]` bracket link; Tag pill accessible names include their bracket pseudo-elements (`[Nginx]`), so all locators are role-based.
- The shared nginx-post fixture (`POST_URL`, `POST_TAGS`) was hoisted to `tests/browser/helpers.ts` in the review fix pass so the two styling-fixes specs stay in step.
