import { siteEntries } from '../lib/feeds';
import { absolute, defaultLang } from '../lib/i18n';

export async function GET() {
  const urls = (await siteEntries()).flatMap((e) => e.langs.map((lang) => `<url><loc>${absolute(lang, e.path)}</loc>${
    e.lastmod ? `<lastmod>${e.lastmod.toISOString().slice(0, 10)}</lastmod>` : ''}${
    e.langs.map((l) => `<xhtml:link rel="alternate" hreflang="${l}" href="${absolute(l, e.path)}"/>`).join('')
  }<xhtml:link rel="alternate" hreflang="x-default" href="${absolute(defaultLang, e.path)}"/></url>`));
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join('\n')}\n</urlset>\n`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
}
