import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { courses } from './data/courses';
import { goCourses } from './data/go';
import { rustCourses } from './data/rust';

const lesson = {
  title: z.string(),
  description: z.string(),
  order: z.number().int().positive(),
  checkpoint: z.string(),
  minutes: z.number().int().positive(),
  keywords: z.array(z.string()),
  sources: z.array(z.object({ label: z.string(), url: z.url() })),
};

const schema = z.object({
  course: z.enum(courses.map(({ id }) => id)).default('taskboard'),
  ...lesson,
});

const rustSchema = z.object({
  course: z.enum(rustCourses.map(({ id }) => id)),
  ...lesson,
});

const goSchema = z.object({ course: z.enum(goCourses.map(({ id }) => id)), ...lesson });

export const collections = {
  goGuides: defineCollection({ loader: glob({ base: './src/guides/go/en', pattern: '*.md' }), schema: goSchema }),
  goGuidesZh: defineCollection({ loader: glob({ base: './src/guides/go/zh', pattern: '*.md' }), schema: goSchema }),
  guides: defineCollection({ loader: glob({ base: './src/guides/en', pattern: '*.md' }), schema }),
  guidesZh: defineCollection({ loader: glob({ base: './src/guides', pattern: '*.md' }), schema }),
  rustGuides: defineCollection({ loader: glob({ base: './src/guides/rust/en', pattern: '*.md' }), schema: rustSchema }),
  rustGuidesZh: defineCollection({ loader: glob({ base: './src/guides/rust/zh', pattern: '*.md' }), schema: rustSchema }),
};
