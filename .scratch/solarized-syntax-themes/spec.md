# Spec: Solarized syntax themes for fenced code blocks

**Status:** ready-for-agent

## Problem Statement

Code blocks in posts are highlighted with the highlighter's default scheme — a permanently dark slab that ignores the site's light/dark theme entirely and shares nothing with the site's design, even though the blog's identity is Solarized-adjacent (the **accent color** is Solarized cyan). A reader flipping the theme toggle sees every surface follow except code. The maintainer wants code blocks in the Solarized palette, following the site's theme, with the stock themes left unmodified — and wants the trade-offs (notably the palette's known contrast weaknesses) recorded rather than accidentally shipped.

## Solution

Fenced code blocks are coloured by the stock Solarized syntax themes: the light variant under the site's light theme, the dark variant under the dark theme, resolved through the same two dark mechanisms as every other theme token (system preference and the explicit toggle), so code and page chrome can never disagree. Token colors ship exactly as the theme authors wrote them — known sub-AA exceptions accepted and recorded as an ADR — while the block surface deliberately keeps the site's code-surface token (the same one that styles inline code chips and table zebra stripes) instead of the themes' own cream/navy backgrounds, so there is exactly one code surface per theme. Inline code chips, code typography, and code-block scrolling are untouched.

## User Stories

1. As a reader in light mode, I want fenced code blocks coloured with the light Solarized palette, so that code feels part of the site's design instead of a dark slab dropped into the page.
2. As a reader in dark mode, I want fenced code blocks coloured with the dark Solarized palette, so that code does not glare at me at night.
3. As a reader whose system prefers dark, I want the dark palette applied automatically, so that the theme switch feels seamless.
4. As a reader who forced light via the theme toggle while my system prefers dark, I want the light palette regardless, so that my explicit choice wins everywhere.
5. As a reader who forced dark via the theme toggle while my system prefers light, I want the dark palette regardless, so that my explicit choice wins everywhere.
6. As a reader, I want code blocks to sit on the same code surface as inline code chips and table stripes, so that the page has one code surface colour per theme, not three.
7. As a reader, I want code tokens in the authentic Solarized colors, so that the site's Solarized identity is coherent down to the code.
8. As a reader, I want inline code chips to look exactly as before, so that prose code references do not change under my feet.
9. As a reader, I want long code lines to keep scrolling inside their own block, so that wide code never pushes the page sideways.
10. As a keyboard reader, I want code blocks to stay keyboard-scrollable, so that I can read wide code without a mouse.
11. As a reader on a phone, I want code blocks to fit and scroll within the content column, so that reading posts on mobile stays comfortable.
12. As a reader who finds some token colors hard to distinguish, I want the sub-AA contrast exception recorded where contributors will find it, so that the situation is a deliberate, revisitable choice rather than neglect.
13. As a maintainer, I want both palettes emitted once at build time, so that no client-side script is needed to switch code colors.
14. As a maintainer, I want code colour resolution to follow the exact same theme mechanisms as the design tokens, so that the two can never disagree.
15. As a maintainer, I want the stock themes unmodified, so that the palette stays recognisably Solarized and comparable with every reference.
16. As a maintainer, I want the change reviewable on the real site before anything closes, so that the visual verdict stays human.
17. As a future contributor, I want the rationale for keeping the site's code surface instead of the themes' backgrounds recorded beside the styles, so that nobody "restores" the cream/navy backgrounds without the contrast facts.
18. As a future contributor, I want the measured contrast costs in front of me when touching code colouring, so that palette work is grounded in numbers.
19. As a future contributor, I want "syntax theme" defined in the project glossary, so that design talk about code colouring uses one unambiguous term.
20. As a future contributor, I want the accepted AA exception recorded as an ADR, so that the deliberate sub-AA token colors are neither "fixed" blindly nor copied without context.
21. As an AFK agent, I want a browser-seam test contract pinning the rendered palette to the stock theme sources, so that regressions in code colouring are caught mechanically.
22. As an AFK agent, I want that contract to cover both site themes and both dark mechanisms, so that any divergence between toggle and system paths fails the build.
23. As a maintainer, I want the existing test suites to stay green, so that the change provably broke nothing.

## Implementation Decisions

- The highlighter emits both stock palettes as per-token CSS variables with no inline default colour; the global stylesheet references the light or dark set through exactly the same two mechanisms as the theme-token blocks (system preference with the forced-light exception, and the forced-dark toggle). Code and chrome share one resolution path by construction.
- The themes are configured in the markdown pipeline configuration as a dual-theme pair (light variant + dark variant) with the inline default colour disabled. The project's custom remark/rehype processor already receives this configuration, so no pipeline code changes are required.
- Stock Solarized token colors ship exactly as authored — no token is patched. The palette's sub-AA tokens are a known, accepted exception (ADR-0001).
- The block surface keeps the code-background design token — which already styles inline code chips and table zebra stripes — instead of the themes' own base3/base03 backgrounds. The swap is same-luminance, costing roughly 0.2:1 contrast per token against either background; the measured values are recorded in the stylesheet comment and ADR-0001. The themes' own background variables are deliberately unreferenced.
- Inline code chips, code typography (mono font family, sizing), horizontal-scroll behaviour, and the code blocks' keyboard-focusable scroll-region treatment are all untouched.
- The project glossary gains a "syntax theme" entry; ADR-0001 records the accepted contrast exception and the background decision together with the rejected alternatives.

## Testing Decisions

- A good test asserts external behavior at the highest seam: what a visitor sees rendered in the browser. Assertions are relational to the site's own design system wherever possible, never implementation-coupled constants — the repo's established visual-contract doctrine.
- One new test file at the existing browser seam, exercising the four theme situations (system light, system dark, forced light, forced dark):
  1. a fenced code block's rendered background resolves to the code-background token, exactly as the tables' zebra stripes do;
  2. representative token spans (plain text, keyword, string, function) render the stock Solarized palette values, with expected values sourced from the installed stock theme packages — the source of truth for "stock, unmodified" — asserted against both palettes as the site theme flips;
  3. forced themes render identically to their system-driven counterparts, guarding the two mechanisms against divergence;
  4. inline code chips keep their existing chip styling.
- No built-HTML tests: the emitted variable markup is CSS mechanism, not visitor-external behavior. The fewer seams the better.
- Prior art: the tables' visual contract (relational token/`hr` comparisons, dark-mode pass, enumeration by role) and the site-nav theme-toggle specs.
- Existing suites run as smoke coverage; the full single-command test run must stay green.

## Out of Scope

- Re-theming the page chrome to full Solarized backgrounds — the site palette is a tested, contrast-verified design and a separate decision.
- Patching or tuning token colors toward WCAG AA — rejected: the result would be Solarized-inspired, drifting from every reference.
- Giving inline code chips syntax colors — meaningless without highlighting inside prose.
- Changing the code-background token value or table zebra striping.
- Any other theme family, per-language or per-post theme overrides, or a Prism-based highlighter.
- Theme-toggle behavior and the `data-theme` mechanism themselves.

## Further Notes

- The implementation landed before this spec (grilled design session, visual review on the real site, then commit) — this spec records the shared understanding for tickets, review, and future contributors.
- Key measured contrast (WCAG, stock themes as authored): solarized-light is sub-AA on its own background for keyword green (2.97:1) and the cyan string color (2.93:1); the code-surface swap costs ~0.2:1 per token in both themes. These numbers belong with ADR-0001 and the stylesheet comment so no future "fix" is made blind.
- The "syntax theme" glossary entry and ADR-0001 ship alongside this spec.
