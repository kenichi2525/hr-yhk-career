import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';
import { ARTICLE_AUDIENCES, ARTICLE_CATEGORIES } from './config/site';

const articles = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/articles' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    category: z.enum(ARTICLE_CATEGORIES),
    audience: z.enum(ARTICLE_AUDIENCES).default('企業・ヘルステック向け'),
    publishedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    updatedAt: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/)
      .optional(),
    readingMinutes: z.number().int().positive(),
    tags: z.array(z.string()).min(1),
    featured: z.boolean().default(false),
    ogImage: z.string().optional(),
    keyTakeaways: z.array(z.string()).optional(),
    faq: z
      .array(
        z.object({
          question: z.string(),
          answer: z.string(),
        })
      )
      .optional(),
  }),
});

export const collections = { articles };
