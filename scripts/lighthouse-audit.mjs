#!/usr/bin/env node
/**
 * Build estático → `astro preview` → Lighthouse (headless).
 * Salida: `lighthouse-report.html` en la raíz del proyecto.
 */
import { spawn, execSync } from 'node:child_process';
import { once } from 'node:events';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
/** Puerto poco usado para evitar colisión con otro `preview` o dev en 4321. */
const port = 4179;
const url = `http://127.0.0.1:${port}/`;

execSync('npm run build', { cwd: root, stdio: 'inherit' });

const preview = spawn('npx', ['astro', 'preview', '--host', '127.0.0.1', '--port', String(port)], {
	cwd: root,
	stdio: 'inherit',
	shell: true,
});

async function waitForServer() {
	for (let i = 0; i < 60; i++) {
		try {
			const res = await fetch(url, { redirect: 'manual' });
			if (res.ok || res.status === 304 || res.status === 200) return;
		} catch {
			/* retry */
		}
		await new Promise((r) => setTimeout(r, 250));
	}
	throw new Error('No respondió astro preview a tiempo.');
}

try {
	await waitForServer();
	console.log('\n[lighthouse-audit] Servidor listo. Ejecutando Lighthouse…\n');

	const reportPath = join(root, 'lighthouse-report.html');
	const lh = spawn(
		'npx',
		[
			'--yes',
			'lighthouse',
			url,
			'--only-categories=accessibility,best-practices,performance,seo',
			'--preset=desktop',
			'--output=html',
			`--output-path=${reportPath}`,
			'--chrome-flags=--headless --no-sandbox',
		],
		{ cwd: root, stdio: 'inherit', shell: true },
	);

	const [code] = await once(lh, 'close');
	process.exitCode = code === 0 ? 0 : code ?? 1;
} catch (e) {
	console.error(e);
	process.exitCode = 1;
} finally {
	preview.kill('SIGTERM');
}
