// The filter box — the posts page's (nav-posts-search ticket 01) — on the
// site directory and blogroll pages: a bracketed plain-text input that
// fuzzy-filters that page's entries as the reader types. When nothing
// matches, the list is replaced by a muted empty-result line; without
// JavaScript each page is the plain complete list with no dead filter
// control. Assert only what a visitor observes: visible text, typing
// outcomes, and visibility state — never CSS property values, markup
// minutiae, or script internals.
import { test, expect } from '@playwright/test';
import { directoryEntries } from '../../src/data/site-directory';
import { blogrollEntries } from '../../src/data/blogroll';

interface ListPage {
  /** What the page is called in test names. */
  name: string;
  path: string;
  /** The input's accessible label. */
  label: string;
  placeholder: string;
  /** The empty-result line's text. */
  noMatch: string;
  /** Each entry's link text and the text it filters over. */
  entries: { label: string; text: string }[];
}

// Expectations derive from the entry collections (spec story 24): data edits
// stay data-only while the filtering contract stays under test.
const PAGES: ListPage[] = [
  {
    name: 'site directory',
    path: '/dirs',
    label: 'Filter dirs',
    placeholder: 'filter dirs',
    noMatch: 'no dirs match',
    entries: directoryEntries.map((entry) => ({
      label: entry.href,
      text: `${entry.href} ${entry.description ?? ''}`,
    })),
  },
  {
    name: 'blogroll',
    path: '/blogroll',
    label: 'Filter blogs',
    placeholder: 'filter blogs',
    noMatch: 'no blogs match',
    entries: blogrollEntries.map((entry) => ({
      label: entry.name,
      text: `${entry.name} ${entry.description}`,
    })),
  },
];

const words = (text: string) =>
  text
    .split(/\s+/)
    .map((word) => word.replace(/[^A-Za-z]/g, ''))
    .filter(Boolean);

const entryLink = (page: import('@playwright/test').Page, label: string) =>
  page.getByRole('link', { name: label, exact: true });

/**
 * A one-character typo of a long word in the entry's own text — a query only
 * fuzzy matching can find. Fails loudly if the data no longer carries a
 * suitable word (fix the data or retire the fuzziness sub-case).
 */
function typoQuery(entry: { text: string }): string {
  const word = words(entry.text).find((w) => w.length >= 7);
  if (!word) {
    throw new Error(`no word of 7+ letters in "${entry.text}" to typo — adjust the data or the test`);
  }
  return word.slice(0, Math.floor(word.length / 2)) + word.slice(Math.floor(word.length / 2) + 1);
}

/**
 * A word only the target entry carries — a query that must show the target
 * and hide every other entry. Fails loudly if no word is distinctive.
 */
function uniqueWord(target: { text: string }, others: { text: string }[]): string {
  const word = words(target.text).find(
    (w) => w.length >= 4 && !others.some((other) => other.text.toLowerCase().includes(w.toLowerCase())),
  );
  if (!word) {
    throw new Error(`no distinctive word in "${target.text}" — adjust the data or the test`);
  }
  return word;
}

for (const p of PAGES) {
  test(`the ${p.name} page shows its filter box with the placeholder and an accessible label`, async ({
    page,
  }) => {
    await page.goto(p.path);

    const input = page.getByRole('textbox', { name: p.label });
    await expect(input).toBeVisible();
    await expect(input).toHaveAttribute('placeholder', p.placeholder);

    // The nav links' plain-text-with-brackets style: rendered bracket glyphs
    // around a text line, not a form-control box.
    const bar = input.locator('xpath=..');
    await expect(bar).toContainText('[');
    await expect(bar).toContainText(']');
  });

  test(`typing fuzzily filters the ${p.name} list instantly — a typo still finds its entry`, async ({
    page,
  }) => {
    await page.goto(p.path);
    const input = page.getByRole('textbox', { name: p.label });
    const [target, ...others] = p.entries;

    // A word only the target carries: the target stays, the rest go.
    await input.fill(uniqueWord(target, others));
    await expect(entryLink(page, target.label)).toBeVisible();
    for (const other of others) {
      await expect(entryLink(page, other.label)).toBeHidden();
    }

    // A typo of the same entry still finds it — fuzzy, no submit.
    await input.fill(typoQuery(target));
    await expect(entryLink(page, target.label)).toBeVisible();
    await expect(page.getByText(p.noMatch, { exact: true })).toBeHidden();
  });

  test(`clearing the ${p.name} filter restores the complete list`, async ({ page }) => {
    await page.goto(p.path);
    const input = page.getByRole('textbox', { name: p.label });

    await input.fill(typoQuery(p.entries[0]));
    await input.fill('');
    for (const entry of p.entries) {
      await expect(entryLink(page, entry.label)).toBeVisible();
    }
    await expect(page.getByText(p.noMatch, { exact: true })).toBeHidden();
  });

  test(`when nothing matches, the ${p.name} list is replaced by a single muted empty-result line`, async ({
    page,
  }) => {
    await page.goto(p.path);
    const input = page.getByRole('textbox', { name: p.label });

    await input.fill('zzzqqqxyz');
    const emptyLine = page.getByText(p.noMatch, { exact: true });
    await expect(emptyLine).toBeVisible();
    await expect(emptyLine).toHaveCount(1);
    for (const entry of p.entries) {
      await expect(entryLink(page, entry.label)).toBeHidden();
    }

    // A match again replaces the empty line with the list.
    await input.fill(typoQuery(p.entries[0]));
    await expect(emptyLine).toBeHidden();
    await expect(entryLink(page, p.entries[0].label)).toBeVisible();
  });
}

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  for (const p of PAGES) {
    test(`without JavaScript the ${p.name} page is the plain complete list with no filter control`, async ({
      page,
    }) => {
      await page.goto(p.path);

      for (const entry of p.entries) {
        await expect(entryLink(page, entry.label)).toBeVisible();
      }

      // Nothing reveals the hidden filter — and no empty-result line lies
      // about a filter that cannot run.
      await expect(page.getByRole('textbox', { name: p.label })).toBeHidden();
      await expect(page.getByText(p.noMatch, { exact: true })).toBeHidden();
    });
  }
});
