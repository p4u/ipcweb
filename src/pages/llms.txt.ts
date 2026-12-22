import { getEvents, getItems, getPage } from '../lib/content';
import { latest, NOINDEX } from '../lib/feeds';
import { absolute, defaultLang, langs, nameOf, settings } from '../lib/i18n';

const line = (i: { data: { title: string }; path: string; description: string }) =>
  `- [${i.data.title}](${absolute(defaultLang, i.path)}): ${i.description}`;

export async function GET() {
  const home = await getPage('home', defaultLang);
  const pages = (await getItems('pages', defaultLang)).filter((p) => p.slug !== 'home' && !NOINDEX.includes(p.slug));
  const key = ['constitution', 'frequently-asked-questions', 'mission', 'simulation-explanation', 'about-us'];
  const { upcoming } = await getEvents(defaultLang);
  const recordings = await latest('recordings');
  const text = [
    `# ${home.data.title}`,
    `> ${home.description}`,
    `The Israeli Palestinian Confederation (IPC) is a California 501(c)(3) nonprofit. Its constitution proposes a parliament of 300 members for Israel, the West Bank and Gaza; a law passes when 55% of the Israeli members and 55% of the Palestinian members vote for it, and the Israeli and the Palestinian governments may each veto it. The site is published in ${langs.map(nameOf).join(', ')}; English is the original. Contact: ${settings.email}.`,
    `## Core documents\n${key.map((k) => pages.find((p) => p.slug === k)).filter(Boolean).map((p) => line(p!)).join('\n')}`,
    upcoming.length ? `## Upcoming events\n${upcoming.map((e) => `- [${e.data.title}](${absolute(defaultLang, e.path)}): ${e.start.toISOString()}. ${e.description}`).join('\n')}` : '',
    `## Recordings of simulations and meetings\n- [All ${recordings.length} recordings](${absolute(defaultLang, 'recordings/')})\n${recordings.slice(0, 12).map(line).join('\n')}`,
    `## News\n${(await latest('news')).map(line).join('\n')}`,
    `## Optional\n${pages.filter((p) => !key.includes(p.slug)).map(line).join('\n')}\n- [Full text of the site](${absolute(defaultLang, 'llms-full.txt')}): every English page, recording summary and biography in one file`,
  ].filter(Boolean).join('\n\n');
  return new Response(text + '\n', { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
