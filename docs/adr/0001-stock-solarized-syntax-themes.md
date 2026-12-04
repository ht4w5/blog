# Stock Solarized syntax themes on the site's code surface

Fenced code blocks are highlighted with the stock Solarized light and dark themes, token colors exactly as authored, following the site's light/dark theme through the same mechanisms as the design tokens. We deliberately keep the site's code-background token as the block surface instead of the themes' own base3/base03 backgrounds: it is a same-luminance swap costing ~0.2:1 contrast per token, and it keeps the page at exactly one code surface per theme — the one that already styles inline code chips and table zebra stripes. The palette's sub-AA token colors are shipped as-is on purpose.

## Considered Options

- **Themes' own backgrounds (base3 `#fdf6e3` / base03 `#002b36`)**: rejected after seeing it rendered — a third background per theme that reads as a slab in the page, and the token colors barely benefit (~0.2:1).
- **Patching token colors toward WCAG AA**: rejected — the result is Solarized-inspired, not Solarized, and drifts from every reference. Measured worst offenders as authored: light green 2.97:1, light cyan 2.93:1 on base3; dark orange/violet/red ~3.2–3.4:1 on base03.
- **Other theme families (github, one, catppuccin, vitesse)**: rejected — loses hue coherence with the Solarized-cyan accent color.
- **Re-theming the whole site to Solarized**: out of scope — the site palette is a tested, contrast-verified design; that would be a separate decision.

## Consequences

Anyone revisiting code-token contrast must treat it as a palette-level question (patch = abandon stock Solarized), not as a per-token bug fix. The browser test contract sources expected token colors from the installed stock theme packages, so swapping or patching the palette fails the suite by design.
