import { getCollection } from 'astro:content';
import type { MylLine, Product } from '../types';
import { products as legacyProducts } from '../data/products';

function withDefaults(p: Partial<Product> & Pick<Product, 'slug' | 'name' | 'description' | 'price'>): Product {
	return {
		id: p.id ?? `cms:${p.slug}`,
		slug: p.slug,
		name: p.name,
		description: p.description,
		price: p.price,
		compareAtPrice: p.compareAtPrice,
		stockQuantity: p.stockQuantity ?? 0,
		sku: p.sku ?? p.slug.toUpperCase(),
		categoryId: p.categoryId ?? 'sealed',
		gameId: p.gameId && String(p.gameId).trim() ? p.gameId : undefined,
		mylLine: p.mylLine === 'PE' || p.mylLine === 'PB' ? (p.mylLine as MylLine) : undefined,
		images: p.images?.length ? p.images : ['/images/logo-dondesalem.png'],
		featured: p.featured ?? false,
		active: p.active ?? true,
		preorder: p.preorder ?? false,
		preorderReleaseDate: p.preorderReleaseDate,
		productType: p.productType ?? 'SEALED_TCG',
		tags: p.tags,
	};
}

export async function getCmsProducts(): Promise<Product[]> {
	const entries = await getCollection('products');
	return entries
		.map((e) => {
		const images = e.data.images?.length ? e.data.images : e.data.image ? [e.data.image] : [];
		const slugRaw = e.data.slug?.trim() ? e.data.slug.trim() : e.slug;
		const slug = slugRaw?.trim();
		if (!slug) return null;
		return withDefaults({
			id: `cms:${slug}`,
			slug,
			name: e.data.name,
			description: e.data.description,
			price: e.data.price,
			compareAtPrice: e.data.compareAtPrice,
			stockQuantity: e.data.stockQuantity,
			sku: e.data.sku,
			categoryId: e.data.categoryId,
			gameId: e.data.gameId && String(e.data.gameId).trim() ? e.data.gameId : undefined,
			images,
			featured: e.data.featured,
			active: e.data.active,
			preorder: e.data.preorder,
			preorderReleaseDate: e.data.preorderReleaseDate,
			productType: e.data.productType,
			tags: e.data.tags,
			mylLine: e.data.mylLine,
		});
	})
		.filter((p): p is Product => Boolean(p));
}

/**
 * Productos para el sitio (CMS + legacy). Si hay slugs repetidos, gana el CMS.
 */
export async function getAllProductsMerged(): Promise<Product[]> {
	const cms = await getCmsProducts();
	const bySlug = new Map<string, Product>();
	for (const p of legacyProducts) bySlug.set(p.slug, p);
	for (const p of cms) bySlug.set(p.slug, p);
	return [...bySlug.values()];
}

