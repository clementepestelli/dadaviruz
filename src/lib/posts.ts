import type { CollectionEntry } from 'astro:content';

export type Post = CollectionEntry<'posts'>;

export interface ArchiveMonth {
  year: number;
  month: number;
  label: string;
  count: number;
  href: string;
}

const monthFormatter = new Intl.DateTimeFormat('en-US', {
  month: 'long',
  year: 'numeric',
});

export const formatPostDate = new Intl.DateTimeFormat('it-IT', {
  day: '2-digit',
  month: 'long',
  year: 'numeric',
});

export function postUrl(id: string) {
  return `/posts/${id.replace(/\/index\.md$/, '')}/`;
}

export function sortPosts(posts: Post[]) {
  return [...posts].sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());
}

export function getArchiveMonths(posts: Post[]) {
  const archives = new Map<string, ArchiveMonth>();

  for (const post of posts) {
    const year = post.data.pubDate.getFullYear();
    const month = post.data.pubDate.getMonth() + 1;
    const key = `${year}-${String(month).padStart(2, '0')}`;

    if (!archives.has(key)) {
      archives.set(key, {
        year,
        month,
        label: monthFormatter.format(post.data.pubDate),
        count: 0,
        href: `/archives/${year}/${String(month).padStart(2, '0')}/`,
      });
    }

    archives.get(key)!.count += 1;
  }

  return [...archives.values()].sort((a, b) => b.year - a.year || b.month - a.month);
}

export function getPostExcerpt(post: Post, maxLength = 220) {
  const text = (post.body ?? '')
    .replace(/!\[[^\]]*]\([^)]+\)/g, '')
    .replace(/\[[^\]]+]\([^)]+\)/g, '$1')
    .replace(/[#>*_`~\-\n\r]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (!text) return post.data.description ?? '';
  return text.length > maxLength ? `${text.slice(0, maxLength).trim()}...` : text;
}

export function getFirstImage(post: Post) {
  const match = (post.body ?? '').match(/!\[[^\]]*]\((images\/[^)\s]+)(?:\s+"[^"]*")?\)/);
  if (!match) return null;

  const postDir = post.id.replace(/\/index\.md$/, '');
  return `/content-assets/content/posts/${postDir}/${match[1]}`;
}
