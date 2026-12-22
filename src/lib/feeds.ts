import { byNewest, getItems } from './content';
import { defaultLang, langs } from './i18n';

export const NOINDEX = ['simulation-sign-up-thank-you'];
const LISTS = ['events/', 'recordings/', 'news/'];

export interface Entry { path: string; langs: string[]; lastmod?: Date }

/** Every public address with the languages it is really written in. */
export async function siteEntries(): Promise<Entry[]> {
  const out: Entry[] = LISTS.map((path) => ({ path, langs }));
  for (const kind of ['pages', 'recordings', 'news', 'events'] as const) {
    for (const item of await getItems(kind, defaultLang)) {
      if (NOINDEX.includes(item.slug)) continue;
      const date = (item.data as { date?: Date }).date;
      out.push({ path: item.path, langs: item.available, lastmod: kind === 'events' ? undefined : date });
    }
  }
  return out;
}

export async function latest(kind: 'recordings' | 'news', lang = defaultLang) {
  return (await getItems(kind, lang)).sort(byNewest);
}
