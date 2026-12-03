// Shared helpers for the built-HTML test seam. Everything here works with
// what a visitor receives — rendered text, link destinations, link semantics,
// image alt text, and document order of that content — never CSS property
// values or markup structure minutiae. Run via `pnpm test`, which builds
// first.
import assert from 'node:assert/strict';

/** The footer copyright line. */
export const COPYRIGHT = /© \d{4} ht4w5/;

/** The value of an attribute in a rendered tag, or null. */
export function attr(tag, name) {
  return tag.match(new RegExp(`(?:^|\\s)${name}="([^"]*)"`))?.[1] ?? null;
}

/** Escape text for matching against the rendered HTML source, following
 * the build's escaping (apostrophes become entities too). */
export function escapeHtml(text) {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function decodeEntities(text) {
  return text
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#34;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, '&');
}

/**
 * Drop subtrees the markup hides with the `hidden` attribute: a visitor
 * never sees them even though the markup carries them.
 */
function stripHidden(html) {
  const VOID = new Set([
    'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input',
    'link', 'meta', 'param', 'source', 'track', 'wbr',
  ]);
  const tagRe = /<(\/?)([a-zA-Z][a-zA-Z0-9]*)((?:"[^"]*"|'[^']*'|[^>"'])*)>/g;
  let out = '';
  let cursor = 0;
  let hiddenDepth = 0;
  const stack = [];
  for (const m of html.matchAll(tagRe)) {
    // Keep text and tags of visible subtrees; drop whole hidden subtrees.
    if (hiddenDepth === 0) out += html.slice(cursor, m.index + m[0].length);
    cursor = m.index + m[0].length;
    const [, closing, tag, attrs] = m;
    const hidden = /(^|\s)hidden(\s|=|$|\/)/.test(attrs);
    if (closing) {
      const open = stack.pop();
      if (open?.hidden) hiddenDepth--;
    } else {
      stack.push({ hidden });
      if (hidden) hiddenDepth++;
      if (VOID.has(tag.toLowerCase()) || m[0].endsWith('/>')) {
        const open = stack.pop();
        if (open?.hidden) hiddenDepth--;
      }
    }
  }
  if (hiddenDepth === 0) out += html.slice(cursor);
  return out;
}

/**
 * The text a visitor sees: markup, comments, script/style contents, and
 * markup-hidden (`hidden` attribute) subtrees removed, entities decoded,
 * whitespace collapsed and trimmed. Use it to find or count visible text in
 * document order.
 */
export function visibleText(html) {
  return decodeEntities(
    stripHidden(
      html
        .replace(/<!--[\s\S]*?-->/g, ' ')
        .replace(/<script\b[\s\S]*?<\/script>/gi, ' ')
        .replace(/<style\b[\s\S]*?<\/style>/gi, ' ')
    ).replace(/<[^>]*>/g, ' ')
  )
    .replace(/\s+/g, ' ')
    .trim();
}

/** Every anchor's attributes and inner content, each bounded by its own link. */
export function anchors(html) {
  return [...html.matchAll(/<a\s([^>]*)>((?:(?!<\/a>)[\s\S])*?)<\/a>/g)].map((m) => ({
    attrs: m[1],
    inner: m[2],
    index: m.index,
  }));
}

/** Every anchor's destination with its document position. */
export function links(html) {
  return anchors(html).map((a) => ({
    href: attr(a.attrs, 'href'),
    index: a.index,
  }));
}

/**
 * Find an entry's link in the built HTML: the anchor whose visible text is
 * exactly `label` and whose href is `href`. The site directory labels its
 * entries with the URL itself (label and href are the same); a list with
 * display-name labels passes the name as `label`. Returns the anchor's
 * document position and attributes, or null when there is no such anchor.
 */
export function findEntryAnchor(html, label, href) {
  for (const match of html.matchAll(/<a\s([^>]*)>([^<]*)<\/a>/g)) {
    const [, attrs, text] = match;
    if (
      text.trim() === escapeHtml(label) &&
      attrs.includes(`href="${escapeHtml(href)}"`)
    ) {
      return { index: match.index, attrs };
    }
  }
  return null;
}

/** Every element id on the page. */
export function ids(html) {
  return new Set([...html.matchAll(/id="([^"]*)"/g)].map((m) => m[1]));
}

/** Every image's alt text and dimensions with its document position. */
export function images(html) {
  return [...html.matchAll(/<img\s[^>]*>/g)].map((m) => ({
    tag: m[0],
    index: m.index,
    src: attr(m[0], 'src'),
    alt: attr(m[0], 'alt'),
    width: attr(m[0], 'width'),
    height: attr(m[0], 'height'),
  }));
}

/** Assert a destination opens safely in a new tab (external-link semantics). */
export function assertOpensSafelyInNewTab(anchorTag, label) {
  assert.equal(
    attr(anchorTag, 'target'),
    '_blank',
    `${label} opens in a new tab: ${anchorTag}`
  );
  const rel = (attr(anchorTag, 'rel') ?? '').split(/\s+/);
  assert.ok(rel.includes('noopener'), `${label} is noopener: ${anchorTag}`);
  assert.ok(rel.includes('noreferrer'), `${label} is noreferrer: ${anchorTag}`);
}
