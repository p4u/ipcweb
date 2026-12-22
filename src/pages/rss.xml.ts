import rss from '@astrojs/rss';
import { latest } from '../lib/feeds';
import { absolute, defaultLang, useT } from '../lib/i18n';

export async function GET() {
  const t = useT(defaultLang);
  const items = [...(await latest('recordings')), ...(await latest('news'))]
    .sort((a, b) => +b.data.date! - +a.data.date!);
  return rss({
    title: t('site_name'),
    description: t('recordings_description'),
    site: absolute(defaultLang),
    items: items.map((i) => ({ title: i.data.title, link: absolute(defaultLang, i.path), pubDate: i.data.date!, description: i.description })),
  });
}
