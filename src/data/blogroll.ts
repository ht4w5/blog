/** One blog listed in the blogroll. */
export interface BlogrollEntry {
  /** Display name — the entry's link text. */
  name: string;
  /**
   * The blog's absolute web address. Root-relative paths are deliberately not
   * accepted: same-domain destinations belong in the site directory, not the
   * blogroll.
   */
  link: `http://${string}` | `https://${string}`;
  /** One-line description, shown as a muted line under the name. */
  description: string;
  /** Optional avatar image source: any address an image element can load. */
  avatar?: string;
}

/**
 * The blogroll's blogroll entries. The order of this array is the display
 * order on the blogroll page — adding or reordering entries is a data-file
 * edit only.
 */
export const blogrollEntries = [
  {
    name: 'huizm',
    link: 'https://huizm.cn',
    description: "Zeming Hui's homepage and blog.",
  },
  {
    name: 'Julia Evans',
    link: 'https://jvns.ca',
    description: "Julia Evans' blog about systems programming and debugging.",
    avatar: 'https://jvns.ca/favicon.ico',
  },
] satisfies BlogrollEntry[];
