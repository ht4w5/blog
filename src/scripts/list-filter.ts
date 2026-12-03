// The list-filter widget behind the posts page's filter box
// (nav-posts-search ticket 01), shared by the site directory and blogroll
// pages: a bracketed plain-text input that filters the rendered list as the
// reader types. The bar ships hidden and is revealed here as the script's
// first act, so a visitor without JavaScript gets the plain complete list
// and no dead filter control. Matching is injected — each page decides what
// an entry matches over. Filtering is instant on input with no submit, no
// result cap, and no URL state.
import type Fuse from 'fuse.js';

export interface FilterableEntry {
  el: HTMLElement;
  /** Stable identity a search result is keyed by. */
  id: string;
}

export interface ListFilterOptions {
  bar: HTMLElement;
  input: HTMLInputElement;
  list: HTMLElement;
  noMatch: HTMLElement;
  entries: FilterableEntry[];
  /** Resolves the ids of the entries a query matches. */
  search: (query: string) => Promise<Set<string>>;
}

export function setupListFilter({
  bar,
  input,
  list,
  noMatch,
  entries,
  search,
}: ListFilterOptions): void {
  bar.removeAttribute('hidden');

  // The bar hugs its text: the closing bracket sits against the placeholder
  // when the input is empty and extends along with what the reader types. A
  // hidden mirror of the bar's own font measures the text; the bar only
  // exists with script, so script-sizing it is safe.
  const measure = document.createElement('span');
  measure.setAttribute('aria-hidden', 'true');
  measure.style.cssText = 'position:absolute;visibility:hidden;white-space:pre';
  bar.append(measure);

  function sizeInput(): void {
    measure.textContent = input.value || input.placeholder;
    input.style.width = `${Math.ceil(measure.getBoundingClientRect().width) + 2}px`;
  }
  sizeInput();
  // Webfonts: the first measurement can fall back to other metrics, so
  // re-measure once the real font is in.
  void document.fonts?.ready.then(sizeInput);

  function showAll(): void {
    for (const { el } of entries) el.removeAttribute('hidden');
    list.removeAttribute('hidden');
    noMatch.setAttribute('hidden', '');
  }

  function applyFilter(matches: Set<string>): void {
    // The empty-result line keys off the visible rendered entries, not the
    // match set: an index-only match (an entry the index knows but this list
    // never rendered) must not leave a blank list with no explanation.
    let visibleCount = 0;
    for (const { el, id } of entries) {
      const show = matches.has(id);
      el.toggleAttribute('hidden', !show);
      if (show) visibleCount++;
    }
    if (visibleCount === 0) {
      // The list is replaced by the muted empty-result line.
      list.setAttribute('hidden', '');
      noMatch.removeAttribute('hidden');
      return;
    }
    list.removeAttribute('hidden');
    noMatch.setAttribute('hidden', '');
  }

  input.addEventListener('input', () => {
    sizeInput();
    const query = input.value.trim();
    if (!query) {
      showAll();
      return;
    }
    void search(query)
      .then((matches) => {
        // Drop stale work: a newer input event owns the list now.
        if (input.value.trim() !== query) return;
        applyFilter(matches);
      })
      .catch((e) => {
        console.error('List filter search failed:', e);
      });
  });
}

/**
 * Fuzzy matching over entry fields — the posts filter's matching shape
 * (fuse.js at threshold 0.3), over whatever fields a page filters on.
 */
export function fuzzySearcher<T extends { id: string }>(
  items: T[],
  keys: (keyof T & string)[],
): (query: string) => Promise<Set<string>> {
  const ready: Promise<Fuse<T>> = (async () => {
    // Dynamically import Fuse.js, as the nav search did, to keep the bundle lean.
    const FuseCtor = (await import('fuse.js')).default;
    return new FuseCtor(items, { keys, threshold: 0.3 });
  })();
  return async (query: string) => {
    const fuse = await ready;
    return new Set(fuse.search(query).map(({ item }) => item.id));
  };
}
