import { absolute, defaultLang } from './i18n';
import type { Item } from './content';

type Event = Item<'events'> & { start: Date; end: Date };

const stamp = (d: Date) => d.toISOString().replace(/[-:]|\.\d{3}/g, '');
const text = (s: string) => s.replace(/\\/g, '\\\\').replace(/\r\n?|\n/g, '\\n').replace(/([,;])/g, '\\$1');
// Calendar apps expect lines of at most 75 bytes; longer ones continue after a space.
const fold = (line: string) => {
  const out: string[] = [];
  let part = '';
  for (const ch of line) {
    if (Buffer.byteLength(part + ch) > 73) { out.push(part); part = ' '; }
    part += ch;
  }
  return [...out, part].join('\r\n');
};

export function googleLink(e: Event, lang: string) {
  const q = new URLSearchParams({
    action: 'TEMPLATE', text: e.data.title, dates: `${stamp(e.start)}/${stamp(e.end)}`,
    details: `${e.description}\n\n${absolute(lang, e.path)}`, location: e.data.register ?? absolute(lang, e.path),
  });
  return `https://calendar.google.com/calendar/render?${q}`;
}

export function calendar(events: Event[], lang = defaultLang) {
  const lines = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Israeli Palestinian Confederation//ipconfederation.org//EN',
    'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'X-WR-CALNAME:Israeli Palestinian Confederation',
    ...events.flatMap((e) => [
      'BEGIN:VEVENT', `UID:${e.slug}@ipconfederation.org`, `DTSTAMP:${stamp(new Date())}`,
      `DTSTART:${stamp(e.start)}`, `DTEND:${stamp(e.end)}`, `SUMMARY:${text(e.data.title)}`,
      `DESCRIPTION:${text(`${e.description}\n\n${e.data.register ?? ''}`.trim())}`,
      `URL:${absolute(lang, e.path)}`, `LOCATION:${text(e.data.register ?? 'Zoom')}`,
      `STATUS:${e.data.cancelled ? 'CANCELLED' : 'CONFIRMED'}`, 'END:VEVENT',
    ]),
    'END:VCALENDAR',
  ];
  return new Response(lines.map(fold).join('\r\n') + '\r\n', { headers: { 'Content-Type': 'text/calendar; charset=utf-8' } });
}
