/**
 * Tras `astro build`, escribe dist/robots.txt con el Sitemap acorde a PUBLIC_SITE_URL
 * (sin tocar el robots de `public/` en el repo).
 */
import { writeFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadEnv } from 'vite';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const distRobots = join(root, 'dist', 'robots.txt');

if (!existsSync(join(root, 'dist', 'index.html'))) {
	console.error('No existe dist/. Ejecutá antes: npm run build');
	process.exit(1);
}

const env = loadEnv('production', root, '');
const raw = (env.PUBLIC_SITE_URL || process.env.PUBLIC_SITE_URL || 'https://dondesalem.cl').trim();
const base = raw.replace(/\/+$/, '');

const body = `User-agent: *
Allow: /

Sitemap: ${base}/sitemap-index.xml
`;

writeFileSync(distRobots, body, 'utf8');
console.log('dist/robots.txt → Sitemap:', `${base}/sitemap-index.xml`);
