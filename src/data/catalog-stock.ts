import type { Product, SingleCard } from '../types';

/** Datos mínimos del catálogo para alinear carrito (stock y precios) con el build actual. */
export type CatalogStockInfo = {
	maxQty: number;
	price: number;
	name: string;
	image?: string;
};

export function buildProductStockMap(products: Product[]): Record<string, CatalogStockInfo> {
	const m: Record<string, CatalogStockInfo> = {};
	for (const p of products) {
		if (!p.active) continue;
		m[p.slug] = {
			maxQty: p.stockQuantity,
			price: p.price,
			name: p.name,
			image: p.images[0],
		};
	}
	return m;
}

export function buildSingleStockMap(singles: SingleCard[]): Record<string, CatalogStockInfo> {
	const m: Record<string, CatalogStockInfo> = {};
	for (const s of singles) {
		if (!s.active) continue;
		m[s.slug] = {
			maxQty: s.stockQuantity,
			price: s.price,
			name: s.name,
			image: s.images[0],
		};
	}
	return m;
}
