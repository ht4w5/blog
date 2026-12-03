# 01: Extract shared built-HTML test helpers

**What to build:** The escaping and anchor-finding logic the site-directory built-HTML test keeps to itself is hoisted into the shared helper module of the built-HTML test seam, so the site-directory test and the upcoming blogroll test assert through one implementation. Pure prefactor: no rendered output changes, the entire suite stays green.

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [ ] The escaping helper and the entry-anchor-finding logic live in the built-HTML seam's shared helper module rather than inside a single test file.
- [ ] The site-directory test uses the shared helpers and passes unchanged in its assertions.
- [ ] The full test suite (`pnpm test`) is green with no site output change.
