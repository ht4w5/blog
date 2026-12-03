# 01: Document the visual-contract test carve-out

**What to build:** The test guide gains the narrow exception to the "never assert on CSS property values" doctrine that the styling-fixes spec's Testing Decisions require: visual-contract tests may assert computed styles only relationally — against the site's own design tokens (border token, code-background token) or against another element (e.g. a Tag pill vs. a Site nav link) — never against literal values. Include a short example. This makes the change easy for the visual tests that tickets 02 and 03 add, without letting brittle magic numbers back into the suite.

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [ ] The test guide states the carve-out: relational computed-style assertions are allowed for visual-contract tests, literal values are not
- [ ] The carve-out names both permitted relations: against a design token, and against another element
- [ ] A short example illustrates a compliant relational assertion (e.g. Tag pill scale matching Site nav link scale)
- [ ] The existing "external behaviour only" doctrine remains intact for everything that is not a visual contract
