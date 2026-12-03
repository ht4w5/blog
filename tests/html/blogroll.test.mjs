// Built-HTML tests for the blogroll (dist/blogroll/) and its [blogroll] nav
// item. Assert what a visitor receives — visible text, link destinations and
// semantics, and document order of that content — never CSS values, markup
// minutiae, or script internals. Run via `pnpm test`, which builds first.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadBuiltPage } from './load-page.mjs';
import {
  visibleText,
  escapeHtml,
  decodeEntities,
  attr,
  anchors,
  findEntryAnchor,
  images,
  assertOpensSafelyInNewTab,
} from './helpers.mjs';
import { blogrollEntries } from '../../src/data/blogroll.ts';

// The data file is the maintainer-facing interface for the blogroll:
// expectations derive from it, so data-file edits stay data-only while the
// rendering contract (order, name links, hosts, descriptions) stays under
// test.

// The entry's span of the page: from its start to the next entry (or the
// list's end).
function entrySpan(html, anchorIndex) {
  const start = html.lastIndexOf('<li', anchorIndex);
  const nextEntryStart = html.indexOf('<li', anchorIndex);
  return {
    start,
    end: nextEntryStart === -1 ? html.indexOf('</ul>', anchorIndex) : nextEntryStart,
  };
}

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

test('site nav shows [blogroll] linking to the blogroll on representative pages', async () => {
  const pages = ['index.html', 'about/index.html', 'blog/hello-world/index.html'];

  for (const page of pages) {
    const html = await loadBuiltPage(page);
    const byLabel = (label) => anchors(html).find((a) => visibleText(a.inner) === label);
    const dirs = byLabel('[dirs]');
    const blogroll = byLabel('[blogroll]');
    const feed = byLabel('[feed]');

    assert.ok(blogroll, `${page} should show a [blogroll] link`);
    assert.equal(attr(blogroll.attrs, 'href'), '/blogroll', `${page} should link [blogroll] to /blogroll`);
    assert.ok(dirs && feed, `${page} should show [dirs] and [feed] in the nav`);
    // In place: [blogroll] sits between [dirs] and [feed] in document order.
    assert.ok(
      dirs.index < blogroll.index && blogroll.index < feed.index,
      `${page} should show [blogroll] in place between [dirs] and [feed]`,
    );
  }
});

test("an entry with an avatar shows it beside its name, lazy-loaded, with the blog's name as alt text", async () => {
  const html = await loadBuiltPage('blogroll/index.html');
  const withAvatar = blogrollEntries.filter((entry) => entry.avatar);
  // Both avatar contracts need a live example in the collection to be
  // covered — keep at least one entry with an avatar, or retire this test.
  assert.ok(withAvatar.length > 0, 'the collection holds at least one entry with an avatar');

  for (const entry of withAvatar) {
    const anchor = findEntryAnchor(html, entry.name, entry.link);
    assert.ok(anchor, `entry ${entry.name} should be the link text for ${entry.link}`);
    const avatar = images(html).find((img) => img.src === entry.avatar);
    assert.ok(avatar, `entry ${entry.name} should show its avatar`);

    // The avatar sits beside the name: in the entry's name line, before the
    // name link.
    const { start: entryStart } = entrySpan(html, anchor.index);
    assert.ok(
      entryStart < avatar.index && avatar.index < anchor.index,
      `entry ${entry.name} should show its avatar beside the name`,
    );

    assert.equal(
      decodeEntities(avatar.alt),
      entry.name,
      `the avatar of ${entry.name} carries the blog's name as alt text`,
    );
    assert.equal(attr(avatar.tag, 'loading'), 'lazy', `avatar of ${entry.name} loads lazily`);

    // Square: equal width and height dimensions. Small and uniformly
    // rounded are visual traits — CSS lives outside this seam.
    assert.ok(avatar.width, `the avatar of ${entry.name} carries its dimensions`);
    assert.equal(avatar.width, avatar.height, `the avatar of ${entry.name} is square`);
  }
});

test('an entry without an avatar renders text-only, with no placeholder image', async () => {
  const html = await loadBuiltPage('blogroll/index.html');
  const withoutAvatar = blogrollEntries.filter((entry) => !entry.avatar);
  // Both avatar contracts need a live example in the collection to be
  // covered — keep at least one entry without an avatar, or retire this test.
  assert.ok(withoutAvatar.length > 0, 'the collection holds at least one entry without an avatar');

  const pageImages = images(html);
  for (const entry of withoutAvatar) {
    const anchor = findEntryAnchor(html, entry.name, entry.link);
    assert.ok(anchor, `entry ${entry.name} should be the link text for ${entry.link}`);

    // The entry's span of the page — from its start to the next entry (or the
    // list's end) — holds no image at all: no placeholder box, nothing.
    const { start: entryStart, end: entryEnd } = entrySpan(html, anchor.index);
    const inEntry = pageImages.filter((img) => entryStart < img.index && img.index < entryEnd);
    assert.deepEqual(
      inEntry.map((img) => img.tag),
      [],
      `entry ${entry.name} renders text-only, with no placeholder image`,
    );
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
