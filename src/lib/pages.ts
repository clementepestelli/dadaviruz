import type { CollectionEntry } from 'astro:content';

export type SitePage = CollectionEntry<'pages'>;

export function pageUrl(id: string) {
  return `/pages/${id.replace(/\/index\.md$/, '')}/`;
}

export function sortPages(pages: SitePage[]) {
  return [...pages].sort((a, b) => a.data.title.localeCompare(b.data.title, 'it'));
}
