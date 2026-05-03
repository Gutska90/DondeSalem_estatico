// @ts-check
import { defineConfig } from 'astro/config';
import { loadEnv } from 'vite';

import tailwindcss from '@tailwindcss/vite';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';

const env = loadEnv(process.env.NODE_ENV ?? 'development', process.cwd(), '');
const publicSiteUrl = env.PUBLIC_SITE_URL || process.env.PUBLIC_SITE_URL || 'https://dondesalem.cl';

// https://astro.build/config
// Dominio: definí PUBLIC_SITE_URL en `.env` (ver `.env.example`). Debe alinearse con storeConfig.
export default defineConfig({
  site: publicSiteUrl,

  vite: {
    plugins: [tailwindcss()]
  },

  integrations: [react(), sitemap()],
});