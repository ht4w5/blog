# 02: Readable markdown tables

**What to build:** Every table in rendered markdown — posts and the about page alike — is readable by default: full grid borders around every cell, comfortable cell padding, a distinct bold left-aligned header, and zebra stripes on even body rows so dense tables (like the nginx post's five-column parameter table) scan row by row. Wide tables scroll horizontally inside their own container, so at mobile width the page itself never drifts sideways and every column remains reachable. Table semantics survive for screen readers. Both themes look right with no new design tokens. Ships with the markdown-tables browser spec covering mobile no-drift, column reachability, and the borders/stripes visual contract (per ticket 01's carve-out), plus its traceability rows in the test guide.

**Blocked by:** 01 — visual-contract test carve-out

**Status:** ready-for-agent

- [ ] Every rendered table cell has a collapsed 1px grid border using the existing border token
- [ ] Cells have comfortable padding (~0.35rem 0.75rem) and keep the body reading size
- [ ] Header cells are bold and left-aligned; zebra stripes cover even body rows only, using the existing code-background token
- [ ] A wide table scrolls horizontally within its own container; the page never scrolls horizontally at mobile width; all columns are reachable
- [ ] Table semantics for assistive tech are preserved
- [ ] Dark mode renders borders and stripes correctly through the existing theme system
- [ ] Code blocks and other scrollable post content behave exactly as before
- [ ] The markdown-tables browser spec covers no-drift, reachability, and the visual contract, with traceability rows in the test guide
