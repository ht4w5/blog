# 01: Document the visual-contract test carve-out

**What to build:** The test guide gains the narrow exception to the "never assert on CSS property values" doctrine that the styling-fixes spec's Testing Decisions require: visual-contract tests may assert computed styles only relationally — against the site's own design tokens (border token, code-background token) or against another element (e.g. a Tag pill vs. a Site nav link) — never against literal values. Include a short example. This makes the change easy for the visual tests that tickets 02 and 03 add, without letting brittle magic numbers back into the suite.

**Blocked by:** None (can start immediately)

**Status:** resolved

- [x] The test guide states the carve-out: relational computed-style assertions are allowed for visual-contract tests, literal values are not
- [x] The carve-out names both permitted relations: against a design token, and against another element
- [x] A short example illustrates a compliant relational assertion (e.g. Tag pill scale matching Site nav link scale)
- [x] The existing "external behaviour only" doctrine remains intact for everything that is not a visual contract

## Answer

Implemented on `styling-fixes/01-visual-contract-test-doctrine` (commit `4017302`, fast-forwarded into `styling-fixes-integration`). `tests/README.md`'s "What to assert" section gains the carve-out paragraph: visual-contract tests may assert computed styles only relationally — against a design token or against another element — never against literal values, with a short compliant example (Tag pill scale matched to Site nav link scale rather than `0.875rem`; table cell border matched to the border token rather than a hex code) and a closing sentence keeping the "external behaviour only" doctrine intact for everything else. The guide names the tokens generically so it survives token renames.
