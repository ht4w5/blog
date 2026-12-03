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

// The page's one-line tagline, under the title.
const TAGLINE = "Collection of other people's blogs.";

// An avatar leads its entry — large enough to be the entry's lead image,
// not an inline favicon. Dimensions are in px (the width/height attributes).
const MIN_LEAD_AVATAR = 48;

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

test('the blogroll page shows its heading, Blogroll, a one-line tagline under it, and its entries — nothing else', async () => {
  const html = await loadBuiltPage('blogroll/index.html');

  // Exactly one heading on the page: the page title, `Blogroll`.
  const headings = [...html.matchAll(/<h[1-6][^>]*>([^<]*)<\/h[1-6]>/g)].map((m) => m[1].trim());
  assert.deepEqual(headings, ['Blogroll'], 'the page should render exactly one heading, Blogroll');

  // The page's own content is the heading, the one-line tagline under it,
  // and the entries in data-file order, nothing else — the entries
  // contribute their name and description as visible text.
  const main = html.match(/<main[^>]*>([\s\S]*)<\/main>/)?.[1] ?? '';
  const entries = blogrollEntries.map((entry) => `${entry.name} ${entry.description}`);
  const expected = ['Blogroll', TAGLINE, ...entries].join(' ').replace(/\s+/g, ' ').trim();
  assert.equal(visibleText(main), expected);
});

test('blogroll entries render in data-file order with the name as the link text and the description below', async () => {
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

  // Per entry: the description shows below the name — before the next entry.
  for (let i = 0; i < blogrollEntries.length; i++) {
    const entry = blogrollEntries[i];
    const nameEnd = html.indexOf('</a>', anchors[i].index) + '</a>'.length;
    const nextIndex = i + 1 < anchors.length ? anchors[i + 1].index : html.length;

    const descriptionPos = html.indexOf(escapeHtml(entry.description), nameEnd);
    assert.ok(
      descriptionPos !== -1 && descriptionPos < nextIndex,
      `entry ${entry.name} should show its description below the name, before the next entry`,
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

test("an entry with its own avatar image shows it large and lazy-loaded, ahead of its name and description, with the blog's name as alt text", async (t) => {
  const html = await loadBuiltPage('blogroll/index.html');
  const withAvatar = blogrollEntries.filter((entry) => entry.avatar);
  // The collection arms this contract: with no live example there is nothing
  // to see — skipped, not broken (spec story 24 keeps data edits data-only).
  if (withAvatar.length === 0) {
    t.skip('no entry in the collection carries its own avatar right now');
    return;
  }

  for (const entry of withAvatar) {
    const anchor = findEntryAnchor(html, entry.name, entry.link);
    assert.ok(anchor, `entry ${entry.name} should be the link text for ${entry.link}`);
    const avatar = images(html).find((img) => img.src === entry.avatar);
    assert.ok(avatar, `entry ${entry.name} should show its avatar`);

    // The avatar leads the entry: ahead of the name link and of the
    // description.
    const { start: entryStart } = entrySpan(html, anchor.index);
    assert.ok(
      entryStart < avatar.index && avatar.index < anchor.index,
      `entry ${entry.name} should show its avatar ahead of the name`,
    );
    const descriptionPos = html.indexOf(escapeHtml(entry.description), anchor.index);
    assert.ok(
      descriptionPos !== -1 && avatar.index < descriptionPos,
      `entry ${entry.name} should show its avatar ahead of the description`,
    );

    assert.equal(
      decodeEntities(avatar.alt),
      entry.name,
      `the avatar of ${entry.name} carries the blog's name as alt text`,
    );
    assert.equal(attr(avatar.tag, 'loading'), 'lazy', `avatar of ${entry.name} loads lazily`);

    // Large, square: equal width and height dimensions big enough to lead
    // the entry, not an inline favicon. Uniformly rounded is a visual
    // trait — CSS lives outside this seam.
    assert.ok(avatar.width, `the avatar of ${entry.name} carries its dimensions`);
    assert.equal(avatar.width, avatar.height, `the avatar of ${entry.name} is square`);
    assert.ok(
      Number(avatar.width) >= MIN_LEAD_AVATAR,
      `the avatar of ${entry.name} is large (>= ${MIN_LEAD_AVATAR}px)`,
    );
  }
});

test("an entry without an avatar image gets a generated initial avatar: the first letter of its name, with the blog's name as alt text", async (t) => {
  const html = await loadBuiltPage('blogroll/index.html');
  const withoutAvatar = blogrollEntries.filter((entry) => !entry.avatar);
  // The collection arms this contract: with no live example there is nothing
  // to see — skipped, not broken (spec story 24 keeps data edits data-only).
  if (withoutAvatar.length === 0) {
    t.skip('no entry in the collection is without its own avatar right now');
    return;
  }

  const pageImages = images(html);
  for (const entry of withoutAvatar) {
    const anchor = findEntryAnchor(html, entry.name, entry.link);
    assert.ok(anchor, `entry ${entry.name} should be the link text for ${entry.link}`);

    // The entry's span of the page holds exactly one image: the generated
    // initial tile.
    const { start: entryStart, end: entryEnd } = entrySpan(html, anchor.index);
    const inEntry = pageImages.filter((img) => entryStart < img.index && img.index < entryEnd);
    assert.equal(inEntry.length, 1, `entry ${entry.name} shows exactly one image`);
    const [avatar] = inEntry;

    // The image is generated (nothing fetched) and carries the first letter
    // of the blog's name.
    assert.ok(
      avatar.src.startsWith('data:image/svg+xml'),
      `entry ${entry.name} shows a generated image`,
    );
    const firstLetter = [...entry.name.trim()][0].toLocaleUpperCase();
    assert.ok(
      decodeURIComponent(avatar.src).includes(`>${firstLetter}<`),
      `entry ${entry.name} shows its initial, ${firstLetter}, in the generated avatar`,
    );

    assert.equal(
      decodeEntities(avatar.alt),
      entry.name,
      `the generated avatar of ${entry.name} carries the blog's name as alt text`,
    );

    // Lazy-loaded and square, like every entry avatar.
    assert.equal(attr(avatar.tag, 'loading'), 'lazy', `generated avatar of ${entry.name} loads lazily`);
    assert.ok(avatar.width, `the generated avatar of ${entry.name} carries its dimensions`);
    assert.equal(avatar.width, avatar.height, `the generated avatar of ${entry.name} is square`);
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

test('the built blogroll page ships the filter bar hidden for its script to reveal', async () => {
  const html = await loadBuiltPage('blogroll/index.html');

  // The bar wraps the input and carries the brackets; hidden on the bar hides
  // the whole control. Without JavaScript nothing reveals it, so a visitor
  // never sees a dead filter control.
  const barTag = html.match(/<span[^>]*class="filter-bar"[^>]*>/)?.[0];
  assert.ok(barTag, 'the filter bar is rendered on the blogroll page');
  assert.ok(/(^|\s)hidden(\s|=|>|\/)/.test(barTag), `the filter bar ships hidden: ${barTag}`);

  const inputTag = html.match(/<input[^>]*class="filter-input"[^>]*>/)?.[0];
  assert.ok(inputTag, 'the filter input is rendered inside the bar');
  assert.equal(attr(inputTag, 'placeholder'), 'filter blogs');
  assert.equal(attr(inputTag, 'aria-label'), 'Filter blogs');

  // The empty-result line is pre-rendered but ships hidden — only the script
  // may show it, and only when the filter matches nothing.
  const emptyLineTag = html.match(/<[^>]*class="no-match"[^>]*>/)?.[0];
  assert.ok(emptyLineTag, 'the empty-result line is rendered on the blogroll page');
  assert.ok(
    /(^|\s)hidden(\s|=|>|\/)/.test(emptyLineTag),
    `the empty-result line ships hidden: ${emptyLineTag}`
  );
  assert.match(html, /no blogs match/);
});
