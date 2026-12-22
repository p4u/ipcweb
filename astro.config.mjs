import { defineConfig } from 'astro/config';
import { redirects } from './src/lib/redirects.mjs';

// The deploy workflow sets SITE_BASE when the site is served from a project
// address such as user.github.io/repo. On the custom domain it stays "/".
export default defineConfig({
  site: 'https://ipconfederation.org',
  base: process.env.SITE_BASE || '/',
  trailingSlash: 'always',
  output: 'static',
  redirects,
});
