import { getCollection, type CollectionEntry, type CollectionKey } from 'astro:content';
import { defaultLang, formatDate, langs, useT } from './i18n';
import { excerpt } from './markdown';
import { toInstant } from './time.mjs';

export type Kind = CollectionKey;
type Data<K extends Kind> = CollectionEntry<K>['data'];

export interface Item<K extends Kind = Kind> {
  kind: K;
  /** Web address without language prefix or slashes at the start. */
  path: string;
  slug: string;
  lang: string;
  /** False when the text shown is the English original. */
  translated: boolean;
  /** Languages this item is really available in. */
  available: string[];
  file: string;
  data: Data<K>;
  body: string;
  description: string;
}

const required: Record<Kind, string[]> = {
  pages: [], people: [], events: ['date', 'time'], recordings: ['date'], news: ['date'],
};

const toPath = (kind: Kind, slug: string) =>
  kind === 'events' ? `events/${slug}/` : slug === 'home' ? '' : `${slug}/`;

const cache = new Map<string, Promise<Item<any>[]>>();

/** Every item of a type in one language, falling back to English text. */
export function getItems<K extends Kind>(kind: K, lang = defaultLang): Promise<Item<K>[]> {
  const key = `${kind}:${lang}`;
  if (!cache.has(key)) cache.set(key, load(kind, lang));
  return cache.get(key)!;
}

async function load<K extends Kind>(kind: K, lang: string): Promise<Item<K>[]> {
  const entries = await getCollection(kind);
  const others = langs.filter((l) => l !== defaultLang);
  const byId = new Map(entries.map((e) => [e.id, e]));
  const suffix = new RegExp(`\\.(${others.join('|')})$`);
  for (const id of byId.keys()) {
    if (suffix.test(id) && !byId.has(id.replace(suffix, ''))) {
      throw new Error(`content/${kind}/${id}.md is a translation, but ${id.replace(suffix, '')}.md does not exist.`);
    }
  }
  const slugs = new Map<string, string>();
  return entries.filter((e) => !suffix.test(e.id)).map((entry) => {
    const file = `content/${kind}/${entry.id}.md`;
    for (const field of required[kind]) {
      if (!(entry.data as any)[field]) throw new Error(`${file} needs a "${field}:" line.`);
    }
    // A translation with a title but no text counts as not translated yet.
    const translation = (l: string) => {
      const found = byId.get(`${entry.id}.${l}`);
      return found && (found.body?.trim() || !entry.body?.trim()) ? found : undefined;
    };
    const tr = lang === defaultLang ? undefined : translation(lang);
    const given = Object.fromEntries(Object.entries(tr?.data ?? {}).filter(([, v]) => v != null));
    const data = { ...entry.data, ...given } as Data<K>;
    const body = (tr?.body || entry.body || '').trim();
    const slug = entry.id.replace(/^\d{4}-\d{2}-\d{2}-/, '');
    if (slugs.has(slug)) throw new Error(`${file} and ${slugs.get(slug)} would have the same web address. Rename one of them.`);
    slugs.set(slug, file);
    const date = (data as { date?: Date }).date;
    return {
      kind, slug, lang, data, body, file: tr ? file.replace(/md$/, `${lang}.md`) : file,
      path: toPath(kind, slug),
      translated: lang === defaultLang || Boolean(tr),
      available: langs.filter((l) => l === defaultLang || translation(l)),
      description: ('description' in data && data.description) || excerpt(body)
        || [data.title, useT(lang)('site_name'), date && formatDate(date, lang)].filter(Boolean).join(' · '),
    } as Item<K>;
  });
}

export const byNewest = (a: Item<any>, b: Item<any>) => b.data.date.getTime() - a.data.date.getTime();

export const EVENT_TIMEZONE = 'America/Los_Angeles';

export function eventTimes(item: Item<'events'>) {
  const { date, time, end_time, timezone } = item.data;
  const zone = timezone || EVENT_TIMEZONE;
  try {
    const start = toInstant(date, time, zone);
    const end = end_time ? toInstant(date, end_time, zone) : new Date(start.getTime() + 2 * 3600_000);
    if (end <= start) throw new Error('"end_time:" must be later than "time:".');
    return { start, end };
  } catch (e) {
    throw new Error(`${item.file}: ${(e as Error).message}`);
  }
}

export async function getEvents(lang: string) {
  const items = (await getItems('events', lang)).map((item) => ({ ...item, ...eventTimes(item) }));
  const now = Date.now();
  return {
    all: items,
    upcoming: items.filter((e) => e.end.getTime() > now).sort((a, b) => +a.start - +b.start),
    past: items.filter((e) => e.end.getTime() <= now).sort((a, b) => +b.start - +a.start),
  };
}

export async function getPage(slug: string, lang: string) {
  const page = (await getItems('pages', lang)).find((p) => p.slug === slug);
  if (!page) throw new Error(`content/pages/${slug}.md does not exist.`);
  return page;
}

export async function getPeople(lang: string) {
  return (await getItems('people', lang)).sort(
    (a, b) => (a.data.order ?? 1e6) - (b.data.order ?? 1e6) || a.data.title.localeCompare(b.data.title),
  );
}

/** Attributes for text shown in English inside a page of another language. */
export const original = (item: Item<any>) => (item.translated ? {} : { lang: defaultLang, dir: 'ltr' as const });
