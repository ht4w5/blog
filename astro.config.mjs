import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { unified } from '@astrojs/markdown-remark';
import rehypeSlug from 'rehype-slug';
import rehypeAutolinkHeadings from 'rehype-autolink-headings';

// Styling-fixes ticket 02: wrap every emitted markdown table in a
// horizontal scroll region, the way `pre` already scrolls inside its own
// element. The wrapper is a labelled, keyboard-focusable `region` — a
// scrollable region must stay keyboard-scrollable (user stories 7 and 15)
// and is findable by role in the browser tests — while the table itself is
// untouched so it keeps its semantics for assistive tech (making the table
// element itself the scroll block strips them). A wide table never pushes
// the page sideways or gets clipped by the post-content region's overflow
// suppression. Hand-walked tree: no unist utility is available in this
// pipeline.
function rehypeWrapTables() {
  return (tree) => {
    const wrapTables = (node) => {
      if (!node.children) return;
      node.children.forEach((child, i) => {
        if (child.type === 'element' && child.tagName === 'table') {
          node.children[i] = {
            type: 'element',
            tagName: 'div',
            properties: {
              className: ['table-scroll'],
              role: 'region',
              ariaLabel: 'scrollable table',
              tabIndex: 0,
            },
            children: [child],
          };
        } else {
          wrapTables(child);
        }
      });
    };
    wrapTables(tree);
  };
}

export default defineConfig({
  site: 'https://ht4w5.github.io',
  output: 'static',
  // Test enablement (nav-posts-search ticket 03): fixture builds target a
  // separate output dir so the tests can build the site with generated
  // fixture posts without touching the dist/ the pipeline tests.
  outDir: process.env.ASTRO_OUT_DIR ?? 'dist',
  integrations: [sitemap()],
  markdown: {
    // Solarized syntax themes: stock token colours, unmodified. Both palettes
    // are emitted as --shiki-light… / --shiki-dark… variables with no inline
    // default; global.css resolves them through the same light/dark mechanisms
    // as the site tokens and keeps the --color-code-bg surface instead of the
    // themes' own base3/base03 backgrounds.
    shikiConfig: {
      themes: { light: 'solarized-light', dark: 'solarized-dark' },
      defaultColor: false,
    },
    processor: unified({
      rehypePlugins: [
        rehypeSlug,
        [rehypeAutolinkHeadings, {
          behavior: 'append',
          properties: { className: ['heading-anchor'] },
          content: { type: 'text', value: '#' },
        }],
        rehypeWrapTables,
      ],
    }),
  },
});
