// Tells Bing (and the assistants that search with it) which pages changed.
// Runs after publishing, only on the real domain.
import fs from 'node:fs';

const host = 'ipconfederation.org';
const key = fs.readdirSync('public').find((f) => /^[0-9a-f]{32}\.txt$/.test(f)).slice(0, -4);
const sitemap = fs.readFileSync('dist/sitemap.xml', 'utf8');
const since = Date.now() - 3 * 86400_000;
const urlList = [...sitemap.matchAll(/<url>([\s\S]*?)<\/url>/g)]
  .map(([, u]) => ({ loc: /<loc>(.*?)<\/loc>/.exec(u)[1], mod: /<lastmod>(.*?)<\/lastmod>/.exec(u)?.[1] }))
  .filter(({ mod }) => mod && Date.parse(mod) > since)
  .map(({ loc }) => loc);

if (!urlList.length) {
  console.log('No recently changed pages.');
} else {
  const res = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ host, key, urlList }),
  });
  console.log(`IndexNow: ${urlList.length} pages, answer ${res.status}`);
}
