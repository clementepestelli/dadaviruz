import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const posts = defineCollection({
  loader: glob({ pattern: '**/index.md', base: './content/posts' }),
  schema: z
    .object({
      title: z.string().default('Senza titolo'),
      description: z.string().optional(),
      date: z.coerce.date().optional(),
      pubDate: z.coerce.date().optional(),
      updatedDate: z.coerce.date().optional(),
      author: z.string().optional(),
      categories: z.array(z.string()).default([]),
      cover: z.string().optional(),
      draft: z.boolean().default(false),
    })
    .transform((data) => ({
      ...data,
      pubDate: data.pubDate ?? data.date ?? new Date(0),
    })),
});

const pages = defineCollection({
  loader: glob({ pattern: '**/index.md', base: './content/pages' }),
  schema: z
    .object({
      title: z.string().default('Senza titolo'),
      description: z.string().optional(),
      date: z.coerce.date().optional(),
      pubDate: z.coerce.date().optional(),
      updatedDate: z.coerce.date().optional(),
      draft: z.boolean().default(false),
    })
    .transform((data) => ({
      ...data,
      pubDate: data.pubDate ?? data.date ?? new Date(0),
    })),
});

export const collections = { posts, pages };
