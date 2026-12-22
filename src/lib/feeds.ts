import { execFileSync } from 'node:child_process';
import { byNewest, getItems } from './content';
import { defaultLang, langs } from './i18n';

export const NOINDEX = ['simulation-sign-up-thank-you'];
const LISTS = ['events/', 'recordings/', 'news/'];

// Day of the last commit of each content file.
const edited = new Map<string, Date>();
try {
  let day = '';
  for (const line of execFileSync('git', ['log', '--format=@%cs', '--name-only', '--', 'content'], { encoding: 'utf8', maxBuffer: 1e9 }).split('\n')) {
    if (line.startsWith('@')) day = line.slice(1);
    else if (line && !edited.has(line)) edited.set(line, new Date(day));
  }
} catch { /* Built outside git: the item's own date is used. */ }

export interface Entry { path: string; langs: string[]; lastmod?: Date }

/** Every public address with the languages it is really written in. */
export async function siteEntries(): Promise<Entry[]> {
  const out: Entry[] = LISTS.map((path) => ({ path, langs }));
  for (const kind of ['pages', 'recordings', 'news', 'events'] as const) {
    for (const item of await getItems(kind, defaultLang)) {
      if (NOINDEX.includes(item.slug)) continue;
      const date = (item.data as { date?: Date }).date;
      const days = item.available
        .map((l) => edited.get(l === defaultLang ? item.file : item.file.replace(/md$/, `${l}.md`)))
        .filter((d) => d !== undefined);
      out.push({ path: item.path, langs: item.available, lastmod: days.length ? new Date(Math.max(...days.map(Number))) : date });
    }
  }
  return out;
}

export async function latest(kind: 'recordings' | 'news', lang = defaultLang) {
  return (await getItems(kind, lang)).sort(byNewest);
}
