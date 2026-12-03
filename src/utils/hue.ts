/**
 * The site's color-picking algorithm: a deterministic hue for a seed string.
 * Shared by the tag pills (seeded with the tag) and the blogroll's generated
 * initial avatars (seeded with the blog's name), so the same seed always
 * lands on the same hue across the site.
 */
export function seedHue(seed: string): number {
  let hash = 5381;
  for (let i = 0; i < seed.length; i++) {
    hash = ((hash << 5) + hash) + seed.charCodeAt(i);
  }
  return Math.abs(hash) % 360;
}
