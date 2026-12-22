import { getEvents } from '../lib/content';
import { calendar } from '../lib/ics';
import { defaultLang } from '../lib/i18n';

export const GET = async () => calendar((await getEvents(defaultLang)).all);
