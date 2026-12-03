// Markdown tables (styling-fixes ticket 02): every table in rendered
// markdown is readable by default — grid-bordered cells, zebra stripes on
// even body rows with the header excluded — and a wide table scrolls
// horizontally inside its own region so the page itself never drifts
// sideways at phone width while every column stays reachable. The tables
// come from the live nginx post. Assert only what a visitor observes:
// rendered geometry (bounding boxes), reachable content, absence of page
// drift, and accessibility state — never CSS property values, markup
// minutiae, or script internals. The one carve-out (tests/README.md, "What
// to assert") applies to the visual-contract tests: computed styles are
// asserted only relationally — against the site's own design tokens — never
// against literal values.
import { test, expect, type Page, type Locator } from '@playwright/test';
import { box, isWithin, DESKTOP, PHONE } from './helpers';

const POST_URL = '/blog/nginx-variable-language-summary';

const tables = (page: Page) => page.getByRole('table');

// The table's own scroll region — the wrapper the markdown pipeline puts
// around every table, the region a reader swipes to reach the far columns.
const region = (table: Locator) => table.locator('xpath=..');

// Whether a table's region has room to scroll at this width — i.e. whether
// the post really presents a wide table the contract applies to.
const scrolls = (table: Locator) =>
  region(table).evaluate((el) => el.scrollWidth > el.clientWidth);

// The rendered colours of one table's cells and rows, resolved to the same
// computed-colour form as the site's design tokens so every comparison is
// relational ("matches the site's own token") and never a literal colour.
async function tableColours(table: Locator) {
  return table.evaluate((el) => {
    const resolved = (value: string, prop: 'color' | 'backgroundColor') => {
      const probe = document.createElement('span');
      probe.style[prop] = value;
      document.body.appendChild(probe);
      const out = getComputedStyle(probe)[prop];
      probe.remove();
      return out;
    };
    const root = getComputedStyle(document.documentElement);
    const tokenBorder = resolved(root.getPropertyValue('--color-border').trim(), 'color');
    const tokenCodeBg = resolved(root.getPropertyValue('--color-code-bg').trim(), 'backgroundColor');

    const cells = Array.from(el.querySelectorAll('th, td')).map((cell) => {
      const cs = getComputedStyle(cell);
      return {
        colors: [cs.borderTopColor, cs.borderRightColor, cs.borderBottomColor, cs.borderLeftColor],
        widths: [cs.borderTopWidth, cs.borderRightWidth, cs.borderBottomWidth, cs.borderLeftWidth]
          .map((w) => parseFloat(w)),
      };
    });
    // A row counts as striped when the stripe colour shows on the row or on
    // its cells — where exactly the background is carried is not the
    // contract.
    const tint = (row: Element) =>
      [row, ...Array.from(row.querySelectorAll('th, td'))].map(
        (part) => getComputedStyle(part).backgroundColor
      );
    return {
      tokenBorder,
      tokenCodeBg,
      cells,
      head: Array.from(el.querySelectorAll('thead tr')).map(tint),
      body: Array.from(el.querySelectorAll('tbody tr')).map(tint),
    };
  });
}

// The borders/stripes visual contract for every table on the page: each
// cell bordered on all four sides in the border token, and the code-
// background token striping even body rows only.
async function expectReadableTableColours(page: Page) {
  const all = await tables(page).all();
  expect(all.length).toBeGreaterThan(0);
  for (const table of all) {
    const colours = await tableColours(table);

    for (const cell of colours.cells) {
      // Every cell is bordered on all four sides, and the border is the
      // site's border token — not a literal colour. All four sides match
      // each other, so the grid is even; the exact stroke width is not the
      // contract, its presence is.
      for (const color of cell.colors) expect(color).toBe(colours.tokenBorder);
      expect(new Set(cell.widths).size).toBe(1);
      expect(cell.widths[0]).toBeGreaterThan(0);
    }

    // Zebra stripes cover even body rows only: striped rows carry the
    // code-background token, odd body rows and the header row do not.
    colours.body.forEach((rowTint, i) => {
      expect(rowTint.includes(colours.tokenCodeBg)).toBe(i % 2 === 1);
    });
    for (const headTint of colours.head) {
      expect(headTint.includes(colours.tokenCodeBg)).toBe(false);
    }
  }
}

test.describe('on a phone viewport', () => {
  test.use({ viewport: PHONE, hasTouch: true });

  test('a wide table never makes the page drift sideways at phone width', async ({ page }) => {
    await page.goto(POST_URL);

    // The post really does present a wide table — one whose own region
    // overflows at this width — so the no-drift claim is not vacuous.
    let wide = 0;
    for (const table of await tables(page).all()) {
      if (await scrolls(table)) wide++;
    }
    expect(wide).toBeGreaterThan(0);

    // The page itself fits its window width even with the wide table
    // present: reading on never slides the whole page sideways.
    const drift = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
    }));
    expect(drift.scrollWidth).toBeLessThanOrEqual(drift.clientWidth);
  });

  test('every column of a wide table is reachable by scrolling its own region', async ({ page }) => {
    await page.goto(POST_URL);

    // The tables are located by role — table and header semantics for
    // assistive tech survive the scroll wrapper, so a wrapper that broke
    // table exposure would leave these locators matching nothing.
    const all = await tables(page).all();
    expect(all.length).toBeGreaterThan(0);

    let wide = 0;
    for (const table of all) {
      if (await scrolls(table)) wide++;

      // The reader's gesture for the far columns: scroll the table's own
      // region to its right end.
      await region(table).evaluate((el) => el.scrollTo({ left: el.scrollWidth }));

      // Now the last column header is fully inside the region — every
      // column is reachable, nothing stays clipped.
      const lastHeader = table.getByRole('columnheader').last();
      expect(isWithin(await box(lastHeader), await box(region(table)))).toBe(true);
    }
    expect(wide).toBeGreaterThan(0);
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
