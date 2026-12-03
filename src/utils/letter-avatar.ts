// Generated avatars for blogroll entries that don't supply one: a
// contact-app style tile — the name's first letter in white on a
// name-colored background. The color comes from the site's shared
// color-picking algorithm (utils/hue.ts) seeded with the blog's name — the
// same seed-to-hue mapping the tag pills use. Rendered as an inline SVG data
// URI, so the page makes no extra request and there is no image processing
// or fetching. Deliberately not a Button (see GLOSSARY.md).
import { seedHue } from './hue';

const escapeXml = (text: string) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** A data-URI SVG tile carrying the name's first letter. */
export function letterAvatar(name: string): string {
  const trimmed = name.trim();
  const letter = [...(trimmed || '?')][0].toLocaleUpperCase();
  // Deterministic per name, so a blog's tile never changes between builds.
  // The fill applies the hue the way a tag pill of that name renders in
  // light mode — dark enough for the white letter.
  const color = `hsl(${seedHue(trimmed)} 40% 35%)`;
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="54" height="54" viewBox="0 0 96 96">` +
    `<rect width="96" height="96" fill="${color}"/>` +
    `<text x="48" y="48" fill="#fff" font-family="Georgia, 'Times New Roman', serif" font-size="48"` +
    ` font-weight="500" text-anchor="middle" dominant-baseline="central">` +
    `${escapeXml(letter)}</text></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}
