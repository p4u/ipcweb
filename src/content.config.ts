import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Translations (name.ar.md, name.he.md) carry only the text they translate, so
// everything except the title is optional here. src/lib/content.ts checks that
// the English file has what each type requires.
const files = (folder: string) =>
  glob({
    base: `./content/${folder}`,
    pattern: '**/*.md',
    generateId: ({ entry }) => entry.replace(/\.md$/, ''),
  });

const day = z.coerce.date({ message: 'Write the date as YYYY-MM-DD, for example 2027-01-31' }).optional();
const link = z.preprocess(
  (v) => (v === '' ? null : v),
  z.url({ message: 'Write the full address, starting with https://' }).nullish(),
);
const text = z.string().nullish();
// File name inside content/images, for example "jane-doe.jpg".
const image = z.string().nullish();
const base = { title: z.string(), description: text };

export const collections = {
  pages: defineCollection({ loader: files('pages'), schema: z.strictObject({ ...base, image, video: link }) }),
  events: defineCollection({
    loader: files('events'),
    schema: z.strictObject({
      ...base,
      date: day,
      time: text,
      end_time: text,
      timezone: text,
      register: link,
      image,
      cancelled: z.boolean().nullish(),
    }),
  }),
  recordings: defineCollection({
    loader: files('recordings'),
    schema: z.strictObject({ ...base, date: day, video: link, image }),
  }),
  news: defineCollection({
    loader: files('news'),
    schema: z.strictObject({ ...base, date: day, source: text, link, video: link, image }),
  }),
  people: defineCollection({
    loader: files('people'),
    schema: z.strictObject({
      title: z.string(),
      role: text,
      photo: image,
      order: z.number().optional(),
      founding_committee: z.boolean().nullish(),
    }),
  }),
};
