// Tag pill scale parity (styling-fixes ticket 03): a Tag pill renders at
// exactly the Site nav link's scale in every place it appears — post
// metadata, listings, tag pages — so the site's bracketed items share one
// coherent visual language. Assert only what a visitor observes: visible
// elements and rendered appearance — never CSS property values, markup
// minutiae, or script internals — under the test guide's visual-contract
// carve-out: scale parity is asserted relationally (a Tag pill's computed
// font size against a Site nav link's), never against a literal value.
import { test, expect, type Locator, type Page } from '@playwright/test';
import { DESKTOP, POST_URL, POST_TAGS } from './helpers';

test.use({ viewport: DESKTOP });

// A bracket link of the Site nav — the parity target. ([posts], not [home]:
// a post's post-nav also carries a literal [home], so only [posts] names a
// link uniquely inside the Site nav.)
const siteNavLink = (page: Page) =>
  page.getByRole('navigation').getByRole('link', { name: '[posts]', exact: true });

// The scale a visitor sees: the element's computed font size. The equality
// of two elements' scales is the contract (the carve-out above); neither
// element's literal size is.
const renderedScale = (item: Locator) => item.evaluate((el) => getComputedStyle(el).fontSize);

// Every listed Tag pill is visible and renders at the Site nav link's
// scale — the one parity check each surface shares.
const expectPillsAtNavScale = async (page: Page, pillNames: (string | RegExp)[]) => {
  for (const name of pillNames) {
    const pill = page.getByRole('link', { name, exact: true });
    await expect(pill).toBeVisible();
    expect(await renderedScale(pill)).toBe(await renderedScale(siteNavLink(page)));
  }
};

test('a Tag pill in post metadata renders at the same scale as a Site nav link', async ({ page }) => {
  await page.goto(POST_URL);
  await expectPillsAtNavScale(page, POST_TAGS);
});

test('Tag pills in listings render at the same scale as a Site nav link', async ({ page }) => {
  for (const url of ['/', '/posts']) {
    await page.goto(url);
    await expectPillsAtNavScale(page, POST_TAGS);
  }
});

test('Tag pills on tag pages render at the same scale as a Site nav link', async ({ page }) => {
  // The tag's post list …
  await page.goto('/tags/Nginx');
  await expectPillsAtNavScale(page, POST_TAGS);

  // … and the all-tags index, whose Tag pills each carry a post count.
  await page.goto('/tags');
  await expectPillsAtNavScale(page, [/^\[Nginx \(\d+\)\]$/]);
});
