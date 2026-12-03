// Built-HTML tests for the site directory (dist/dirs/) and its [dirs] nav
// item. Assert what a visitor receives — link destinations, visible text and
// link semantics — never CSS values, markup minutiae, or script internals.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadBuiltPage } from './load-page.mjs';
import { assertOpensSafelyInNewTab, attr, escapeHtml, findEntryAnchor } from './helpers.mjs';
import { directoryEntries } from '../../src/data/site-directory.ts';

// The data file is the maintainer-facing interface for the site directory:
// expectations derive from it, so data-file edits stay data-only while the
// rendering contract (order, URL labels, descriptions) stays under test.

// The directory labels each entry with its URL: label and href are the same.

test('site directory renders directory entries in data-file order with the URL as label and descriptions', async () => {
  const html = await loadBuiltPage('dirs/index.html');

  const anchors = directoryEntries.map((entry) => {
    const anchor = findEntryAnchor(html, entry.href, entry.href);
    assert.ok(anchor, `entry ${entry.href} should show its URL as the label`);
    return anchor;
  });

  // Data-file order is the display order.
  for (let i = 1; i < anchors.length; i++) {
    assert.ok(
      anchors[i - 1].index < anchors[i].index,
      `entry ${directoryEntries[i].href} should render after ${directoryEntries[i - 1].href}`,
    );
  }

  // Each entry's optional description shows as text right under its label,
  // before the next entry.
  for (let i = 0; i < directoryEntries.length; i++) {
    const entry = directoryEntries[i];
    if (!entry.description) continue;
    const nextIndex = i + 1 < anchors.length ? anchors[i + 1].index : html.length;
    const found = html.indexOf(escapeHtml(entry.description), anchors[i].index);
    assert.ok(
      found !== -1 && found < nextIndex,
      `entry ${entry.href} should show its description before the next entry`,
    );
  }
});

test('root-relative directory entries link in the same tab; absolute-URL entries open in a new tab safely', async () => {
  const html = await loadBuiltPage('dirs/index.html');

  for (const entry of directoryEntries) {
    const anchor = findEntryAnchor(html, entry.href, entry.href);
    assert.ok(anchor, `entry ${entry.href} should show its URL as the label`);

    // Spec rule, applied independently of the page: root-relative paths are
    // same-tab, absolute http(s) URLs open in a new tab with safe rel.
    if (entry.href.startsWith('/')) {
      assert.ok(
        !/\btarget=/.test(anchor.attrs),
        `entry ${entry.href} should link in the same tab`,
      );
    } else {
      assertOpensSafelyInNewTab(anchor.attrs, `entry ${entry.href}`);
    }
  }
});

test('header nav shows [dirs] linking to the site directory on representative pages', async () => {
  const pages = ['index.html', 'about/index.html', 'blog/hello-world/index.html'];

  for (const page of pages) {
    const html = await loadBuiltPage(page);
    assert.match(html, /<a href="\/dirs">\[dirs\]<\/a>/, `${page} should link [dirs] to /dirs`);
  }
});

test('the built site directory ships the filter bar hidden for its script to reveal', async () => {
  const html = await loadBuiltPage('dirs/index.html');

  // The bar wraps the input and carries the brackets; hidden on the bar hides
  // the whole control. Without JavaScript nothing reveals it, so a visitor
  // never sees a dead filter control.
  const barTag = html.match(/<span[^>]*class="filter-bar"[^>]*>/)?.[0];
  assert.ok(barTag, 'the filter bar is rendered on the site directory');
  assert.ok(/(^|\s)hidden(\s|=|>|\/)/.test(barTag), `the filter bar ships hidden: ${barTag}`);

  const inputTag = html.match(/<input[^>]*class="filter-input"[^>]*>/)?.[0];
  assert.ok(inputTag, 'the filter input is rendered inside the bar');
  assert.equal(attr(inputTag, 'placeholder'), 'filter dirs');
  assert.equal(attr(inputTag, 'aria-label'), 'Filter dirs');

  // The empty-result line is pre-rendered but ships hidden — only the script
  // may show it, and only when the filter matches nothing.
  const emptyLineTag = html.match(/<[^>]*class="no-match"[^>]*>/)?.[0];
  assert.ok(emptyLineTag, 'the empty-result line is rendered on the site directory');
  assert.ok(
    /(^|\s)hidden(\s|=|>|\/)/.test(emptyLineTag),
    `the empty-result line ships hidden: ${emptyLineTag}`
  );
  assert.match(html, /no dirs match/);
});
