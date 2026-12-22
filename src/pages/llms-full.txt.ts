import { getEvents, getItems, getPeople } from '../lib/content';
import { latest, NOINDEX } from '../lib/feeds';
import { absolute, defaultLang } from '../lib/i18n';

// Bodies stay Markdown, minus the lines that only hold a video address.
const clean = (body: string) => body.replace(/^https?:\/\/\S+$/gm, '').replace(/\n{3,}/g, '\n\n').trim();

export async function GET() {
  const pages = (await getItems('pages', defaultLang)).filter((p) => !NOINDEX.includes(p.slug));
  const order = ['home', 'mission', 'simulation-explanation', 'constitution', 'frequently-asked-questions', 'about-us'];
  pages.sort((a, b) => (order.indexOf(a.slug) + 1 || 99) - (order.indexOf(b.slug) + 1 || 99));
  const day = (d?: Date) => d?.toISOString().slice(0, 10);
  const blocks = [
    '# Israeli Palestinian Confederation: full text\n\n> Every English text of ipconfederation.org in one file.',
    ...pages.map((p) => `# ${p.data.title}\n\nSource: ${absolute(defaultLang, p.path)}\n\n${clean(p.body)}`),
    '# People',
    ...(await getPeople(defaultLang)).map((p) => `## ${p.data.title}${p.data.role ? ` (${p.data.role})` : ''}${p.data.founding_committee ? ' [Founding Committee]' : ''}\n\n${clean(p.body)}`),
    '# Events',
    ...(await getEvents(defaultLang)).all.map((e) => `## ${e.data.title}\n\nStarts: ${e.start.toISOString()}\nSource: ${absolute(defaultLang, e.path)}\n\n${clean(e.body)}`),
    '# News',
    ...(await latest('news')).map((n) => `## ${n.data.title}\n\nDate: ${day(n.data.date)}\nSource: ${absolute(defaultLang, n.path)}\n\n${clean(n.body)}`),
    '# Recordings',
    ...(await latest('recordings')).map((r) => `## ${r.data.title}\n\nDate: ${day(r.data.date)}\nSource: ${absolute(defaultLang, r.path)}${r.data.video ? `\nVideo: ${r.data.video}` : ''}\n\n${clean(r.body)}`),
  ];
  return new Response(blocks.join('\n\n') + '\n', { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
