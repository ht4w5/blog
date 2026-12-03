// Full-width layout contract: page bodies and the nav bar (title, nav links)
// stretch to the whole window — no width limit anywhere. Asserted purely
// relationally: each measured span is compared across two window widths, never
// against a CSS value. A reintroduced width cap pins the span while the window
// grows, so the tracked delta collapses and the spec reddens.
import { test, expect, type Page } from '@playwright/test';
import { DESKTOP, LAYOUT_SLACK, box } from './helpers';

/** Both widths stay clear of the phone-nav and post-layout breakpoints. */
const NARROW = 1100;
const WIDE = 1600;

const POST_URL = '/blog/nginx-variable-language-summary';

/** The window growth the spans must track, one-for-one. */
const GROWTH = WIDE - NARROW;

/** A span measured at both window widths, on the already-loaded page. */
const spanAt = async (page: Page, span: () => Promise<number>) => {
  await page.setViewportSize({ width: NARROW, height: DESKTOP.height });
  const narrow = await span();
  await page.setViewportSize({ width: WIDE, height: DESKTOP.height });
  const wide = await span();
  return { narrow, wide };
};

const tracksTheWindow = (narrow: number, wide: number) =>
  Math.abs(wide - narrow - GROWTH) <= LAYOUT_SLACK;

test('page bodies stretch to the whole window — their width tracks the window as it grows', async ({
  page,
}) => {
  for (const [path, body] of [
    ['/', () => page.getByRole('main')],
    ['/about', () => page.getByRole('main')],
    [POST_URL, () => page.getByRole('article')],
  ] as const) {
    await page.goto(path);
    const { narrow, wide } = await spanAt(page, async () => (await box(body())).width);
    expect(
      tracksTheWindow(narrow, wide),
      `${path}: body span ${narrow}px→${wide}px does not track the window (${GROWTH}px growth)`,
    ).toBe(true);
  }
});

test('the nav bar stretches to the whole window — the title-to-bracket span tracks the window as it grows', async ({
  page,
}) => {
  await page.goto('/');
  const span = async () => {
    const title = await box(page.getByRole('link', { name: 'ht4w5', exact: true }));
    const toggle = await box(page.getByRole('button', { name: /Change theme/ }));
    return toggle.x + toggle.width - title.x;
  };
  const { narrow, wide } = await spanAt(page, span);
  expect(
    tracksTheWindow(narrow, wide),
    `nav bar span ${narrow}px→${wide}px does not track the window (${GROWTH}px growth)`,
  ).toBe(true);
});

test('the side gutter matches the gap between the nav bar and the page title', async ({ page }) => {
  for (const path of ['/posts', '/about', '/tags', '/blogroll']) {
    await page.goto(path);
    const nav = await box(page.getByRole('navigation').first());
    const title = await box(page.getByRole('heading', { level: 1 }));
    const gutter = title.x;
    const gap = title.y - (nav.y + nav.height);
    expect(
      Math.abs(gutter - gap),
      `${path}: side gutter ${gutter}px does not match the nav-to-title gap ${gap}px`,
    ).toBeLessThanOrEqual(LAYOUT_SLACK);
  }
});
