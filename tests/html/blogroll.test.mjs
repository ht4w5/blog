// Built-HTML tests for the blogroll (dist/blogroll/) and its [blogroll] nav
// item. Assert what a visitor receives — visible text, link destinations and
// semantics, and document order of that content — never CSS values, markup
// minutiae, or script internals. Run via `pnpm test`, which builds first.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadBuiltPage } from './load-page.mjs';
import { visibleText, escapeHtml, findEntryAnchor, assertOpensSafelyInNewTab } from './helpers.mjs';
import { blogrollEntries } from '../../src/data/blogroll.ts';

// The data file is the maintainer-facing interface for the blogroll:
// expectations derive from it, so data-file edits stay data-only while the
// rendering contract (order, name links, hosts, descriptions) stays under
// test.

test('the blogroll page shows only its heading, Blogroll, and its entries — no intro copy', async () => {
  const html = await loadBuiltPage('blogroll/index.html');

  // Exactly one heading on the page: the page title, `Blogroll`.
  const headings = [...html.matchAll(/<h[1-6][^>]*>([^<]*)<\/h[1-6]>/g)].map((m) => m[1].trim());
  assert.deepEqual(headings, ['Blogroll'], 'the page should render exactly one heading, Blogroll');

  // The page's own content is the heading and the entries in data-file order,
  // nothing else — the entries contribute their name, destination host, and
  // description as visible text.
  const main = html.match(/<main[^>]*>([\s\S]*)<\/main>/)?.[1] ?? '';
  const entries = blogrollEntries.map((entry) =>
    `${entry.name} ${new URL(entry.link).host} ${entry.description}`,
  );
  const expected = ['Blogroll', ...entries].join(' ').replace(/\s+/g, ' ').trim();
  assert.equal(visibleText(main), expected);
});

test('blogroll entries render in data-file order with the name as the link text, the host beside the name, and the description below', async () => {
  const html = await loadBuiltPage('blogroll/index.html');

  // Each entry's name is the link text, pointing at the blog itself.
  const anchors = blogrollEntries.map((entry) => {
    const anchor = findEntryAnchor(html, entry.name, entry.link);
    assert.ok(anchor, `entry ${entry.name} should be the link text for ${entry.link}`);
    return anchor;
  });

  // Data-file order is the display order.
  for (let i = 1; i < anchors.length; i++) {
    assert.ok(
      anchors[i - 1].index < anchors[i].index,
      `entry ${blogrollEntries[i].name} should render after ${blogrollEntries[i - 1].name}`,
    );
  }

  // Per entry: the destination host shows beside the name, the description
  // below — both before the next entry.
  for (let i = 0; i < blogrollEntries.length; i++) {
    const entry = blogrollEntries[i];
    const nameEnd = html.indexOf('</a>', anchors[i].index) + '</a>'.length;
    const nextIndex = i + 1 < anchors.length ? anchors[i + 1].index : html.length;

    const hostPos = html.indexOf(escapeHtml(new URL(entry.link).host), nameEnd);
    assert.ok(
      hostPos !== -1 && hostPos < nextIndex,
      `entry ${entry.name} should show its host beside the name, before the next entry`,
    );
    const descriptionPos = html.indexOf(escapeHtml(entry.description), hostPos);
    assert.ok(
      descriptionPos !== -1 && descriptionPos < nextIndex,
      `entry ${entry.name} should show its description below the host, before the next entry`,
    );
  }
});

test('header nav shows [blogroll] linking to the blogroll on representative pages', async () => {
  const pages = ['index.html', 'about/index.html', 'blog/hello-world/index.html'];

  for (const page of pages) {
    const html = await loadBuiltPage(page);
    assert.match(html, /<a href="\/blogroll">\[blogroll\]<\/a>/, `${page} should link [blogroll] to /blogroll`);
  }
});

test('blogroll links open safely in a new tab', async () => {
  const html = await loadBuiltPage('blogroll/index.html');

  for (const entry of blogrollEntries) {
    const anchor = findEntryAnchor(html, entry.name, entry.link);
    assert.ok(anchor, `entry ${entry.name} should be the link text for ${entry.link}`);
    assertOpensSafelyInNewTab(anchor.attrs, `blogroll entry ${entry.name}`);
  }
});
