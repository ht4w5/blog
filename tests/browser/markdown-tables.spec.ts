// Markdown tables (styling-fixes ticket 02): every table in rendered
// markdown is readable by default — grid-bordered cells, zebra stripes on
// even body rows with the header excluded — and a wide table scrolls
// horizontally inside its own region so the page itself never drifts
// sideways at phone width while every column stays reachable. The tables
// come from the live nginx post (POST_URL, the shared fixture). Assert only
// what a visitor observes: rendered geometry (bounding boxes), reachable
// content, absence of page drift, and accessibility state — never CSS
// property values, markup minutiae, or script internals. The one carve-out
// (tests/README.md, "What to assert") applies to the visual-contract tests:
// computed styles are asserted only relationally — against the site's own
// design tokens, the site's own horizontal-rule stroke, or another element
// — never against literal values.
import { test, expect, type Page, type Locator } from '@playwright/test';
import { box, isWithin, LAYOUT_SLACK, DESKTOP, PHONE, POST_URL } from './helpers';

const tables = (page: Page) => page.getByRole('table');

// The table's own scroll region: the labelled, keyboard-focusable region
// the markdown pipeline wraps around every table — the region a reader
// swipes (or keys) to reach the far columns. The table itself is untouched
// inside it, so table and header roles still locate the content.
const tableRegions = (page: Page) => page.getByRole('region', { name: 'scrollable table' });

// Whether an element overflows its own box at this width — i.e. whether
// the post really presents wide content the scroll contracts apply to.
const scrolls = (el: Locator) =>
  el.evaluate((node) => node.scrollWidth > node.clientWidth);

// How many of the given elements overflow their own box at this width —
// the wide-content count the phone tests share, so "the claim is not
// vacuous" is written once.
const countScrolling = async (elements: Locator[]) => {
  let wide = 0;
  for (const el of elements) {
    if (await scrolls(el)) wide++;
  }
  return wide;
};

// The page itself fits its window width: reading on never slides the whole
// page sideways, whatever wide content is present.
async function expectNoPageDrift(page: Page) {
  const drift = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
  }));
  expect(drift.scrollWidth).toBeLessThanOrEqual(drift.clientWidth);
}

// The reference styles the visual contract is asserted against: the site's
// own design tokens and the site's own horizontal-rule stroke (`hr` in
// global.css), resolved through live probes the way the browser resolves
// the variables and rules themselves. Every comparison below is a relation
// to these — never a literal colour or width.
async function referenceStyles(page: Page) {
  return page.evaluate(() => {
    const resolved = (value: string, prop: 'color' | 'backgroundColor') => {
      const probe = document.createElement('span');
      probe.style[prop] = value;
      document.body.appendChild(probe);
      const out = getComputedStyle(probe)[prop];
      probe.remove();
      return out;
    };
    const root = getComputedStyle(document.documentElement);
    // The stroke a visitor already knows from every section break: the
    // site's horizontal rule.
    const rule = document.createElement('hr');
    document.body.appendChild(rule);
    const hrStroke = getComputedStyle(rule);
    const hrStrokeWidth = hrStroke.borderTopWidth;
    const hrStrokeStyle = hrStroke.borderTopStyle;
    rule.remove();
    return {
      tokenBorder: resolved(root.getPropertyValue('--color-border').trim(), 'color'),
      tokenCodeBg: resolved(root.getPropertyValue('--color-code-bg').trim(), 'backgroundColor'),
      hrStrokeWidth,
      hrStrokeStyle,
    };
  });
}

// The rendered stroke of one cell, side by side.
const cellStroke = (cell: Locator) =>
  cell.evaluate((el) => {
    const cs = getComputedStyle(el);
    return {
      colors: [cs.borderTopColor, cs.borderRightColor, cs.borderBottomColor, cs.borderLeftColor],
      widths: [cs.borderTopWidth, cs.borderRightWidth, cs.borderBottomWidth, cs.borderLeftWidth],
      styles: [cs.borderTopStyle, cs.borderRightStyle, cs.borderBottomStyle, cs.borderLeftStyle],
    };
  });

// The background tints of one row and its cells. A row counts as striped
// when the stripe colour shows on the row or on its cells — where exactly
// the background is carried is not the contract.
const rowTint = async (row: Locator) => {
  const parts = [
    row,
    ...(await row.getByRole('cell').all()),
    ...(await row.getByRole('columnheader').all()),
  ];
  return Promise.all(
    parts.map((part) => part.evaluate((el) => getComputedStyle(el).backgroundColor))
  );
};

// The borders/stripes visual contract for every table on the page: each
// cell bordered on all four sides with the site's horizontal-rule stroke in
// the border token, and the code-background token striping even body rows
// only.
async function expectReadableTableColours(page: Page) {
  const refs = await referenceStyles(page);
  const all = await tables(page).all();
  expect(all.length).toBeGreaterThan(0);
  for (const table of all) {
    // Cells are enumerated by role — column headers and body cells as
    // assistive tech sees them — so the contract also guards the table's
    // semantics.
    const cells = [
      ...(await table.getByRole('columnheader').all()),
      ...(await table.getByRole('cell').all()),
    ];
    for (const cell of await Promise.all(cells.map(cellStroke))) {
      // Every cell is bordered on all four sides with the same stroke as
      // the site's horizontal rule: the border token's colour, the hr
      // rule's weight and style. All four sides match each other, so the
      // grid is even; every value is a relation to the site's own design
      // system, never a literal.
      for (const color of cell.colors) expect(color).toBe(refs.tokenBorder);
      expect(new Set(cell.widths).size).toBe(1);
      for (const width of cell.widths) expect(width).toBe(refs.hrStrokeWidth);
      for (const style of cell.styles) expect(style).toBe(refs.hrStrokeStyle);
    }

    // Zebra stripes cover even body rows only: rows without column headers
    // are body rows; striped ones carry the code-background token, odd body
    // rows and the header row do not.
    const headRows: Locator[] = [];
    const bodyRows: Locator[] = [];
    for (const row of await table.getByRole('row').all()) {
      ((await row.getByRole('columnheader').count()) > 0 ? headRows : bodyRows).push(row);
    }
    for (const [i, row] of bodyRows.entries()) {
      expect((await rowTint(row)).includes(refs.tokenCodeBg)).toBe(i % 2 === 1);
    }
    for (const row of headRows) {
      expect((await rowTint(row)).includes(refs.tokenCodeBg)).toBe(false);
    }
  }
}

test.describe('on a phone viewport', () => {
  test.use({ viewport: PHONE, hasTouch: true });

  test('a wide table never makes the page drift sideways at phone width', async ({ page }) => {
    await page.goto(POST_URL);

    // The post really does present a wide table — one whose own region
    // overflows at this width — so the no-drift claim is not vacuous.
    expect(await countScrolling(await tableRegions(page).all())).toBeGreaterThan(0);

    // The page itself fits its window width even with the wide table
    // present: reading on never slides the whole page sideways.
    await expectNoPageDrift(page);
  });

  test('every column of a wide table is reachable by scrolling its own region', async ({ page }) => {
    await page.goto(POST_URL);

    // The tables are located by role — table and header semantics for
    // assistive tech survive the scroll wrapper, so a wrapper that broke
    // table exposure would leave these locators matching nothing.
    const regions = await tableRegions(page).all();
    expect(regions.length).toBeGreaterThan(0);
    expect(await countScrolling(regions)).toBeGreaterThan(0);

    for (const region of regions) {
      // The region is also the reader's keyboard tab stop into the far
      // columns — a scrollable region stays keyboard-scrollable.
      await region.focus();
      await expect(region).toBeFocused();

      // The reader's gesture for the far columns: scroll the table's own
      // region to its right end.
      await region.evaluate((el) => el.scrollTo({ left: el.scrollWidth }));

      // Now the last column header is fully inside the region — every
      // column is reachable, nothing stays clipped.
      const lastHeader = region.getByRole('table').getByRole('columnheader').last();
      expect(isWithin(await box(lastHeader), await box(region))).toBe(true);
    }
  });

  test('a wide code block keeps scrolling inside its own element and the page never drifts', async ({
    page,
  }) => {
    await page.goto(POST_URL);

    // Ticket 02's guard for the rest of the post: code blocks and other
    // scrollable content behave exactly as before. `pre` has no ARIA role,
    // so the block a reader swipes is located by its semantic element.
    const blocks = await page.locator('pre').all();
    expect(blocks.length).toBeGreaterThan(0);
    expect(await countScrolling(blocks)).toBeGreaterThan(0);

    for (const block of blocks) {
      // The reader's gesture for the far end of a long line: scroll the
      // code block's own element to its right end …
      await block.evaluate((el) => el.scrollTo({ left: el.scrollWidth }));

      // … and the end of the code sits inside the block's own box — the
      // block scrolls within itself, nothing stays clipped.
      const codeBox = await box(block.getByRole('code'));
      const blockBox = await box(block);
      expect(codeBox.x + codeBox.width).toBeLessThanOrEqual(blockBox.x + blockBox.width + LAYOUT_SLACK);
    }

    // The page itself still fits its window width.
    await expectNoPageDrift(page);
  });
});

test.describe('the visual contract', () => {
  test.use({ viewport: DESKTOP });

  test("table cells carry grid borders and zebra stripes tied to the site's own design tokens", async ({
    page,
  }) => {
    await page.goto(POST_URL);
    await expectReadableTableColours(page);
  });

  test('the table borders and zebra stripes hold in dark mode too', async ({ page }) => {
    await page.goto(POST_URL);

    // The theme toggle cycles system → dark → light; one press reaches dark.
    await page.getByRole('button', { name: /theme/i }).click();
    await expect(page.getByRole('button', { name: 'Change theme (currently dark)' })).toBeVisible();

    // The same relational contract holds against the dark tokens: borders
    // and stripes track the theme system, never a hard-coded colour.
    await expectReadableTableColours(page);
  });
});
