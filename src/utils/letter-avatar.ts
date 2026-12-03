// Generated avatars for blogroll entries that don't supply one: a
// contact-app style tile — the name's first letter in white on a
// name-derived color. Rendered as an inline SVG data URI, so the page makes
// no extra request and there is no image processing or fetching. Deliberately
// not a Button (see GLOSSARY.md).

const TILE_COLORS = [
  '#4f86c6',
  '#c65b4f',
  '#5ba36b',
  '#8a63b8',
  '#c6934f',
  '#4fa3a5',
  '#c64f8a',
  '#6b7f4f',
];

const escapeXml = (text: string) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** A data-URI SVG tile carrying the name's first letter. */
export function letterAvatar(name: string): string {
  const trimmed = name.trim();
  const letter = [...(trimmed || '?')][0].toLocaleUpperCase();
  // Deterministic per name, so a blog's tile never changes between builds.
  const hash = [...trimmed].reduce((h, ch) => (h * 31 + (ch.codePointAt(0) ?? 0)) >>> 0, 0);
  const color = TILE_COLORS[hash % TILE_COLORS.length];
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="54" height="54" viewBox="0 0 96 96">` +
    `<rect width="96" height="96" fill="${color}"/>` +
    `<text x="48" y="48" fill="#fff" font-family="Georgia, 'Times New Roman', serif" font-size="48"` +
    ` font-weight="500" text-anchor="middle" dominant-baseline="central">` +
    `${escapeXml(letter)}</text></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}
