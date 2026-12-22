import { defineCollection } from 'astro:content';
import fs from 'node:fs';
import path from 'node:path';
import type { Loader } from 'astro/loaders';
import { parse } from 'yaml';
import { z } from 'astro/zod';
import { parseVideo } from './lib/youtube.mjs';

// Translations (name.ar.md, name.he.md) carry only the text they translate, so
// everything except the title is optional here. src/lib/content.ts checks that
// the English file has what each type requires.
const files = (folder: string): Loader => ({
  // Not glob(): it renders each file and fails on body images, which here are
  // names inside content/images (src/lib/images.ts).
  name: 'content-files',
  async load({ store, parseData, generateDigest, watcher }) {
    const dir = path.resolve('content', folder);
    const sync = async () => {
      store.clear();
      for (const name of fs.readdirSync(dir).filter((f) => f.endsWith('.md'))) {
        const raw = fs.readFileSync(path.join(dir, name), 'utf8');
        const front = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(raw);
        const id = name.slice(0, -3);
        if (!/^[\p{L}\p{N}][\p{L}\p{N}._-]*$/u.test(id)) {
          throw new Error(`content/${folder}/${name}: use only letters, numbers and hyphens in the file name.`);
        }
        if (!front) throw new Error(`content/${folder}/${name} must start with a block between two lines of three hyphens (---).`);
        const filePath = `content/${folder}/${name}`;
        let fields;
        try {
          fields = parse(front[1]) ?? {};
        } catch (error) {
          throw new Error(`${filePath}: check the quotes and colons in the lines between the hyphens. ${(error as Error).message}`);
        }
        const data = await parseData({ id, data: fields, filePath });
        store.set({ id, data, body: raw.slice(front[0].length), filePath, digest: generateDigest(raw) });
      }
    };
    await sync();
    watcher?.on('all', (_event, file) => { if (file.startsWith(dir)) sync(); });
  },
});

// Checked by hand because Date turns February 30 into March 2.
const day = z.string().nullish().transform((v, ctx) => {
  if (!v) return undefined;
  const [y, m, d] = (/^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(v.trim()) ?? []).slice(1).map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  if (date.getUTCDate() === d && date.getUTCMonth() === m - 1) return date;
  ctx.addIssue({ code: 'custom', message: `"${v}" is not a date. Write it as YYYY-MM-DD, for example 2027-01-31` });
  return z.NEVER;
});
const link = z.preprocess(
  (v) => (v === '' ? null : v),
  z.string().regex(/^https?:\/\/[^\s/]+\.[^\s]+$/, 'Write the full address, starting with https://')
    .refine((v) => !v.includes('PASTE'), 'Replace the example address with the real one').nullish(),
);
const video = link.refine((v) => !v || parseVideo(v), 'This is not the address of a YouTube video');
const title = z.string().transform((v) => v.replace(/\s+/g, ' ').trim())
  .refine((v) => v !== '', 'Write a title');
const text = z.string().nullish();
// File name inside content/images, for example "jane-doe.jpg".
const image = z.string().nullish();
const base = { title, description: text };

export const collections = {
  pages: defineCollection({ loader: files('pages'), schema: z.strictObject({ ...base, image, video }) }),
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
    schema: z.strictObject({ ...base, date: day, video, image }),
  }),
  news: defineCollection({
    loader: files('news'),
    schema: z.strictObject({ ...base, date: day, source: text, link, video, image }),
  }),
  people: defineCollection({
    loader: files('people'),
    schema: z.strictObject({
      title,
      role: text,
      photo: image,
      order: z.number().optional(),
      founding_committee: z.boolean().nullish(),
    }),
  }),
};
