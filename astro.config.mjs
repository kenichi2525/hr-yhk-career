import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://hr.yhk-career.com',
  output: 'static',
  trailingSlash: 'always',
  integrations: [sitemap()],
});
