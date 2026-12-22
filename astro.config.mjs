import { defineConfig } from 'astro/config';
import { redirects } from './src/lib/redirects.mjs';

// The deploy workflow sets SITE_BASE when the site is served from a project
// address such as user.github.io/repo. On the custom domain it stays "/".
const base = process.env.SITE_BASE || '/';

export default defineConfig({
  site: 'https://ipconfederation.org',
  base,
  trailingSlash: 'always',
  output: 'static',
  prerenderConflictBehavior: 'error',
  // Astro does not add the base to redirect targets.
  redirects: Object.fromEntries(
    Object.entries(redirects).map(([from, to]) => [from, to.startsWith('/') ? base.replace(/\/$/, '') + to : to]),
  ),
});
