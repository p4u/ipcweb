import type { APIRoute } from 'astro';
import { getEvents } from '../../../lib/content';
import { calendar } from '../../../lib/ics';
import { langPaths } from '../../../lib/i18n';

export async function getStaticPaths() {
  const out = [];
  for (const { params, props } of langPaths()) {
    for (const event of (await getEvents(props.lang)).all) {
      out.push({ params: { ...params, slug: event.slug }, props: { lang: props.lang, event } });
    }
  }
  return out;
}

export const GET: APIRoute = ({ props }) => calendar([props.event], props.lang);
