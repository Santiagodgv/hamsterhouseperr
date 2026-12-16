import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import keystatic from '@keystatic/astro';
import vercel from '@astrojs/vercel';
import sitemap from '@astrojs/sitemap';

// Cambia esta dirección por la de tu dominio final (o define SITE_URL en Vercel).
const site = process.env.SITE_URL || 'https://hamsterhouseperu.vercel.app';

export default defineConfig({
  site,
  adapter: vercel(),
  integrations: [
    react(),
    keystatic(),
    sitemap({ filter: (page) => !page.includes('/keystatic') && !page.includes('/api/') }),
  ],
  build: { format: 'directory' },
});
