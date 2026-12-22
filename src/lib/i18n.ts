import fs from 'node:fs';
import path from 'node:path';
import { parse } from 'yaml';

const read = (file: string) => parse(fs.readFileSync(path.resolve('content', file), 'utf8'));

export const settings = read('settings.yml');
const known = {
  text: ['email', 'address', 'founder', 'zelle', 'signup_honeypot', 'spotify_show'],
  link: ['signup_action', 'contact_form', 'video_supporters', 'documentary_buy'],
  optional: ['donate_link', 'social'],
};
for (const key of [...known.text, ...known.link]) {
  if (typeof settings[key] !== 'string' || !settings[key].trim()) throw new Error(`content/settings.yml: "${key}:" is missing or empty.`);
}
for (const key of [...known.link, 'donate_link']) {
  if (settings[key] && !/^https:\/\//.test(settings[key])) throw new Error(`content/settings.yml: "${key}:" must start with https://`);
}
for (const key of Object.keys(settings)) {
  if (!Object.values(known).flat().includes(key)) throw new Error(`content/settings.yml: "${key}:" is not a known setting. Check the spelling.`);
}

export const defaultLang = 'en';
// A language exists as soon as content/i18n/<code>.yml does; English comes first.
export const langs: string[] = fs
  .readdirSync(path.resolve('content/i18n'))
  .filter((f) => f.endsWith('.yml'))
  .map((f) => f.slice(0, -4))
  .sort((a, b) => Number(b === defaultLang) - Number(a === defaultLang) || a.localeCompare(b));

const strings = Object.fromEntries(langs.map((l) => [l, read(`i18n/${l}.yml`)]));

export const dirOf = (lang: string): 'ltr' | 'rtl' => strings[lang].direction ?? 'ltr';
export const nameOf = (lang: string): string => strings[lang].language_name;
export const localeOf = (lang: string): string => strings[lang].locale;
// Palestinian writers use two sets of month names; date_locale picks the one the content files use.
export const dateLocaleOf = (lang: string): string => strings[lang].date_locale ?? localeOf(lang);

/** Interface text. A string missing from a translation falls back to English. */
export function useT(lang: string) {
  return (key: string, vars: Record<string, string | number> = {}): string => {
    const value = strings[lang]?.[key] ?? strings[defaultLang][key];
    if (value === undefined) throw new Error(`Missing text "${key}" in content/i18n/en.yml`);
    return String(value).replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ''));
  };
}

const base = import.meta.env.BASE_URL.replace(/\/$/, '');

/** Site path for a language: href('ar', 'mission/') -> /ar/mission/ */
export const href = (lang: string, to = ''): string =>
  `${base}/${lang === defaultLang ? '' : `${lang}/`}${to.replace(/^\//, '')}`;

/** Public address, always on the production domain. */
export const absolute = (lang: string, to = ''): string =>
  new URL(`${lang === defaultLang ? '' : `${lang}/`}${to.replace(/^\//, '')}`, import.meta.env.SITE).href;

export const asset = (to: string): string => `${base}/${to.replace(/^\//, '')}`;

export function formatDate(date: Date, lang: string, timeZone = 'UTC', opts: Intl.DateTimeFormatOptions = {}) {
  // Western digits everywhere: the Arabic content files are written with them.
  return new Intl.DateTimeFormat(dateLocaleOf(lang), {
    year: 'numeric', month: 'long', day: 'numeric', numberingSystem: 'latn', timeZone, ...opts,
  }).format(date);
}

/** getStaticPaths entries for a route under [...lang]: English has no prefix. */
export const langPaths = () =>
  langs.map((lang) => ({ params: { lang: lang === defaultLang ? undefined : lang }, props: { lang } }));
