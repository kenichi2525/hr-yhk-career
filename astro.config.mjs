import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import remarkCjkFriendly from 'remark-cjk-friendly';

export default defineConfig({
  site: 'https://hr.yhk-career.com',
  output: 'static',
  trailingSlash: 'always',
  integrations: [
    sitemap({
      // 段階公開中（Basic認証保護）のページを sitemap から除外
      filter: (page) =>
        !page.includes('/services/') &&
        !page.includes('/downloads/') &&
        !page.includes('/contact/'),
    }),
  ],
  markdown: {
    remarkPlugins: [remarkCjkFriendly],
  },
});
