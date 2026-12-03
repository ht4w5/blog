// Posts page with fuzzy filter (nav-posts-search ticket 01): /posts is the
// complete post archive — every post, newest first — beneath a full-content-
// width filter bar (the nav links' plain text with brackets) that fuzzy-
// filters the list instantly as the reader types, over post titles, tags,
// and excerpt text (the old nav search's matching, reused). When nothing
// matches, the list is replaced by a muted `no posts match` line. Without
// JavaScript the page is the plain complete list with no dead filter control.
// Assert only what a visitor observes: visible text, on-screen arrangement
// (bounding boxes), typing outcomes, and accessibility state exposed to
// assistive tech — never CSS property values, markup minutiae, or script
// internals.
import { test, expect, type Page } from '@playwright/test';
import { box, isBelow, LAYOUT_SLACK, DESKTOP, PHONE, postLinks } from './helpers';

// The site's three posts, in the newest-first order the archive shows.
const NGINX_POST = 'Nginx Variable Language Summary';
const MUT_POST = 'Why you need "mut" even when you\'re not modifying the value';
const POOLING_POST = 'Pooling slices in Go without extra allocations';
const HELLO_POST = 'Test';

const heading = (page: Page) => page.getByRole('heading', { level: 1, name: 'Posts' });
const filter = (page: Page) => page.getByRole('textbox', { name: 'Filter posts' });
// The bracketed bar around the input — the control as the reader sees it.
const filterBar = (page: Page) => filter(page).locator('xpath=..');

test('the posts page shows the Posts heading and the complete post list newest first', async ({
  page,
}) => {
  await page.goto('/posts');

  await expect(heading(page)).toBeVisible();

  const links = postLinks(page);
  await expect(links).toHaveCount(4);
  await expect(links.nth(0)).toHaveText(NGINX_POST);
  await expect(links.nth(1)).toHaveText(MUT_POST);
  await expect(links.nth(2)).toHaveText(POOLING_POST);
  await expect(links.nth(3)).toHaveText(HELLO_POST);
});

test('the filter bar spans the content width beneath the heading as bracketed plain text, and the input carries the placeholder and an accessible label', async ({
  page,
}) => {
  for (const viewport of [PHONE, DESKTOP]) {
    await page.setViewportSize(viewport);
    await page.goto('/posts');

    const input = filter(page);
    await expect(input).toBeVisible();
    await expect(input).toHaveAttribute('placeholder', 'filter posts');

    // The nav links' plain-text-with-brackets style: the reader sees
    // rendered bracket glyphs around a text line, not a form-control box.
    const bar = filterBar(page);
    await expect(bar).toContainText('[');
    await expect(bar).toContainText(']');
    const inputBox = await box(input);
    expect(inputBox.height).toBeLessThanOrEqual(1.6 * 14 + LAYOUT_SLACK);

    // Directly beneath the heading and above the list, spanning the full
    // content width the heading and list span.
    const headingBox = await box(heading(page));
    const barBox = await box(bar);
    const listBox = await box(postLinks(page).first());
    expect(isBelow(barBox, headingBox)).toBe(true);
    expect(isBelow(listBox, barBox)).toBe(true);
    expect(Math.abs(barBox.x - headingBox.x)).toBeLessThanOrEqual(LAYOUT_SLACK);
    expect(Math.abs(barBox.width - headingBox.width)).toBeLessThanOrEqual(LAYOUT_SLACK);
  }
});

test('the closing bracket hugs the control\'s text — collapsed at the placeholder, extending with what the reader types', async ({
  page,
}) => {
  await page.goto('/posts');

  const input = filter(page);
  const bar = filterBar(page);
  const closeBracket = bar.getByText(']', { exact: true });

  // Empty: the bar collapses against its placeholder — the input is a text
  // line, not the full bar, with the closing bracket right at its end.
  const barBox = await box(bar);
  const emptyBox = await box(input);
  expect(emptyBox.width).toBeLessThan(barBox.width - 20);
  let bracketBox = await box(closeBracket);
  expect(Math.abs(bracketBox.x - (emptyBox.x + emptyBox.width))).toBeLessThanOrEqual(4);

  // Typing extends the bar with the typed text …
  await input.fill('pooling slices in go without extra allocations');
  const grownBox = await box(input);
  expect(grownBox.width).toBeGreaterThan(emptyBox.width);
  bracketBox = await box(closeBracket);
  expect(Math.abs(bracketBox.x - (grownBox.x + grownBox.width))).toBeLessThanOrEqual(4);

  // … and emptying it collapses it back onto the placeholder.
  await input.fill('');
  const collapsedBox = await box(input);
  expect(Math.abs(collapsedBox.width - emptyBox.width)).toBeLessThanOrEqual(2);
  bracketBox = await box(closeBracket);
  expect(Math.abs(bracketBox.x - (collapsedBox.x + collapsedBox.width))).toBeLessThanOrEqual(4);
});

test('typing filters the list instantly and fuzzily over titles, tags, and excerpts — a typo still finds its post', async ({
  page,
}) => {
  await page.goto('/posts');
  const pooling = page.getByRole('link', { name: POOLING_POST, exact: true });
  const hello = page.getByRole('link', { name: HELLO_POST, exact: true });

  // No submit anywhere: typing alone filters. Each query is a typo of a
  // detail of one post — the matching is fuzzy over all three fields.
  await filter(page).fill('poolng'); // title
  await expect(pooling).toBeVisible();
  await expect(hello).toBeHidden();

  await filter(page).fill('optimizaton'); // tag
  await expect(pooling).toBeVisible();
  await expect(hello).toBeHidden();

  await filter(page).fill('descrition'); // excerpt
  await expect(hello).toBeVisible();
  await expect(pooling).toBeHidden();

  // Clearing the input brings the complete list back.
  await filter(page).fill('');
  await expect(pooling).toBeVisible();
  await expect(hello).toBeVisible();
});

test('every match stays visible — the filter has no result cap', async ({ page }) => {
  await page.goto('/posts');

  // A query every post matches: the whole result set stays in the list.
  await filter(page).fill('o');
  await expect(page.getByRole('link', { name: POOLING_POST, exact: true })).toBeVisible();
  await expect(page.getByRole('link', { name: HELLO_POST, exact: true })).toBeVisible();
});

test('when nothing matches the list is replaced by a single muted no posts match line', async ({
  page,
}) => {
  await page.goto('/posts');

  await filter(page).fill('zzzqqqxyz');
  const emptyLine = page.getByText('no posts match', { exact: true });
  await expect(emptyLine).toBeVisible();
  await expect(emptyLine).toHaveCount(1);
  await expect(page.getByRole('link', { name: POOLING_POST, exact: true })).toBeHidden();
  await expect(page.getByRole('link', { name: HELLO_POST, exact: true })).toBeHidden();

  // A match again replaces the empty line with the list.
  await filter(page).fill('poolng');
  await expect(emptyLine).toBeHidden();
  await expect(page.getByRole('link', { name: POOLING_POST, exact: true })).toBeVisible();
});

test('when the search index and the rendered list disagree, an empty list still shows the no posts match line', async ({
  page,
}) => {
  // The empty line keys off the visible rendered entries, so an index-only
  // match (an entry the index knows but the page never rendered) cannot
  // leave a blank list with no explanation.
  await page.route('**/search-index.json', (route) =>
    route.fulfill({
      json: [
        { slug: 'phantom-post', title: 'Phantom post', tags: [], excerpt: '', date: '2027-01-01' },
      ],
    })
  );
  await page.goto('/posts');

  // The query matches only the unrendered index entry: nothing is visible.
  await filter(page).fill('phantom');
  await expect(page.getByText('no posts match', { exact: true })).toBeVisible();
  await expect(page.getByRole('link', { name: POOLING_POST, exact: true })).toBeHidden();
  await expect(page.getByRole('link', { name: HELLO_POST, exact: true })).toBeHidden();
});

test('the filter has no URL state: navigating away or reloading clears it', async ({ page }) => {
  await page.goto('/posts');
  const pooling = page.getByRole('link', { name: POOLING_POST, exact: true });
  const hello = page.getByRole('link', { name: HELLO_POST, exact: true });

  await filter(page).fill('poolng');
  await expect(pooling).toBeVisible();
  await expect(hello).toBeHidden();
  await page.reload();
  await expect(filter(page)).toHaveValue('');
  await expect(pooling).toBeVisible();
  await expect(hello).toBeVisible();

  await filter(page).fill('poolng');
  await expect(hello).toBeHidden();
  await page.goto('/');
  await page.goto('/posts');
  await expect(filter(page)).toHaveValue('');
  await expect(pooling).toBeVisible();
  await expect(hello).toBeVisible();
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('the complete post list is present and no filter input is visible', async ({ page }) => {
    await page.goto('/posts');

    await expect(heading(page)).toBeVisible();
    await expect(page.getByRole('link', { name: POOLING_POST, exact: true })).toBeVisible();
    await expect(page.getByRole('link', { name: HELLO_POST, exact: true })).toBeVisible();

    // Nothing reveals the hidden filter — and no empty-result line lies
    // about a filter that cannot run.
    await expect(page.getByLabel('Filter posts')).toBeHidden();
    await expect(page.getByText('no posts match', { exact: true })).toBeHidden();
  });
});
