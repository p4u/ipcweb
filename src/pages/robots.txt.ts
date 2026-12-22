import { asset } from '../lib/i18n';

// AI crawlers are named so that their operators see an explicit welcome.
const bots = ['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-SearchBot', 'Claude-User', 'PerplexityBot', 'Google-Extended', 'Applebot-Extended', 'CCBot'];

export const GET = ({ site }: { site: URL }) =>
  new Response(`User-agent: *\nAllow: /\n\n${bots.map((b) => `User-agent: ${b}`).join('\n')}\nAllow: /\n\nSitemap: ${new URL(asset('sitemap.xml'), site).href}\n`);
