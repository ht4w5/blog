# 03: Tag pill scale parity with Site nav

**What to build:** A Tag pill renders at exactly the Site nav link scale in every place it appears — post metadata, listings, tag pages — so the site's bracketed items share one coherent visual language. The Tag pill keeps its hue, bracket styling, and dark-mode appearance; only its size changes. Ships with the tag-pills browser spec asserting scale parity relationally (Tag pill vs. Site nav link, per ticket 01's carve-out) and its traceability rows in the test guide.

**Blocked by:** 01 — visual-contract test carve-out

**Status:** ready-for-agent

- [ ] Tag pills render at the nav-link size (0.875rem) everywhere they appear
- [ ] Hue, bracket pseudo-elements, and dark-mode colouring are unchanged
- [ ] The tag-pills browser spec asserts relational scale parity with Site nav links
- [ ] Traceability rows are added to the test guide
