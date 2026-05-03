import { categories, products, singles } from '../data';
import type { Product, SingleCard } from '../types';

export type CatalogItem = { kind: 'product'; item: Product } | { kind: 'single'; item: SingleCard };

export function getProductBySlug(slug: string): Product | undefined {
	return products.find((p) => p.active && p.slug === slug);
}

export function getSingleBySlug(slug: string): SingleCard | undefined {
	return singles.find((s) => s.active && s.slug === slug);
}

export function resolveCatalogSlug(slug: string): CatalogItem | undefined {
	const single = getSingleBySlug(slug);
	if (single) return { kind: 'single', item: single };
	const product = getProductBySlug(slug);
	if (product) return { kind: 'product', item: product };
	return undefined;
}

export function getCategoryName(categoryId: string): string {
	return categories.find((c) => c.id === categoryId)?.name ?? categoryId;
}
