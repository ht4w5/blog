// Tag pill scale parity (styling-fixes ticket 03): a Tag pill renders at
// exactly the Site nav link's scale in every place it appears — post
// metadata, listings, tag pages — so the site's bracketed items share one
// coherent visual language. Assert only what a visitor observes: visible
// elements and rendered appearance — never CSS property values, markup
// minutiae, or script internals — under the test guide's visual-contract
// carve-out: scale parity is asserted relationally (a Tag pill's computed
// font size against a Site nav link's), never against a literal value.
import { test, expect, type Locator, type Page } from '@playwright/test';
import { DESKTOP } from './helpers';

test.use({ viewport: DESKTOP });

// The known tags of the pinned nginx post — hardcoded content in the
// hardcoded-literal expectation style: the regression contract is the
// scale, not the content.
const POST_TAGS = ['[Nginx]', '[Sysadmin]'];

// A bracket link of the Site nav — the parity target. ([posts], not [home]:
// a post's post-nav also carries a literal [home], so only [posts] names a
// link uniquely inside the Site nav.)
const siteNavLink = (page: Page) =>
  page.getByRole('navigation').getByRole('link', { name: '[posts]', exact: true });

// The scale a visitor sees: the element's computed font size. The equality
// of two elements' scales is the contract (the carve-out above); neither
// element's literal size is.
const renderedScale = (item: Locator) => item.evaluate((el) => getComputedStyle(el).fontSize);

const expectSiteNavScale = async (page: Page, pill: Locator) => {
  expect(await renderedScale(pill)).toBe(await renderedScale(siteNavLink(page)));
};

test('a Tag pill in post metadata renders at the same scale as a Site nav link', async ({ page }) => {
  await page.goto('/blog/nginx-variable-language-summary');
  for (const tag of POST_TAGS) {
    const pill = page.getByRole('link', { name: tag, exact: true });
    await expect(pill).toBeVisible();
    await expectSiteNavScale(page, pill);
  }
});

test('Tag pills in listings render at the same scale as a Site nav link', async ({ page }) => {
  for (const url of ['/', '/posts']) {
    await page.goto(url);
    for (const tag of POST_TAGS) {
      const pill = page.getByRole('link', { name: tag, exact: true });
      await expect(pill).toBeVisible();
      await expectSiteNavScale(page, pill);
    }
  }
});

test('Tag pills on tag pages render at the same scale as a Site nav link', async ({ page }) => {
  // The tag's post list …
  await page.goto('/tags/Nginx');
  for (const tag of POST_TAGS) {
    const pill = page.getByRole('link', { name: tag, exact: true });
    await expect(pill).toBeVisible();
    await expectSiteNavScale(page, pill);
  }

  // … and the all-tags index, whose Tag pills each carry a post count.
  await page.goto('/tags');
  const countedPill = page.getByRole('link', { name: /^\[Nginx \(\d+\)\]$/ });
  await expect(countedPill).toBeVisible();
  await expectSiteNavScale(page, countedPill);
});
