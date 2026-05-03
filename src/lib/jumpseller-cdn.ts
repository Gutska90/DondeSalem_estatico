/**
 * URLs de imágenes del catálogo seed (CDN Jumpseller).
 * Definí `PUBLIC_JUMSELLER_IMAGE_BASE` en `.env` (sin barra final) para no depender del valor por defecto en código.
 */
export function jumpsellerProductImage(imageId: string, imageVersion: string): string {
	const raw = import.meta.env.PUBLIC_JUMSELLER_IMAGE_BASE;
	const base =
		typeof raw === 'string' && raw.trim()
			? raw.trim().replace(/\/$/, '')
			: 'https://cdnx.jumpseller.com/mylserena/image';
	return `${base}/${imageId}/resize/600/800?${imageVersion}`;
}
