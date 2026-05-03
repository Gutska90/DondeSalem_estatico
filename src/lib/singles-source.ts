import { getCollection } from 'astro:content';
import type { MylLine, SingleCard } from '../types';
import { singles as legacySingles } from '../data/singles';
import { getCatalogSeedSingles } from './catalog-seed-singles';

function withDefaults(
	p: Partial<SingleCard> & Pick<SingleCard, 'slug' | 'name' | 'description' | 'price' | 'cardName' | 'setName' | 'cardNumber' | 'rarity' | 'condition' | 'language' | 'finishType'>,
): SingleCard {
	const mylLine = p.mylLine && (p.mylLine === 'PE' || p.mylLine === 'PB') ? (p.mylLine as MylLine) : undefined;
	return {
		id: p.id ?? `cms:${p.slug}`,
		slug: p.slug,
		name: p.name,
		description: p.description,
		price: p.price,
		compareAtPrice: p.compareAtPrice,
		stockQuantity: p.stockQuantity ?? 0,
		sku: p.sku ?? p.slug.toUpperCase(),
		categoryId: p.categoryId ?? 'singles',
		gameId: p.gameId,
		images: p.images?.length ? p.images : ['/images/logo-dondesalem.png'],
		featured: p.featured ?? false,
		active: p.active ?? true,
		preorder: p.preorder ?? false,
		preorderReleaseDate: p.preorderReleaseDate,
		productType: 'SINGLE_CARD',
		tags: p.tags,
		mylLine,
		cardName: p.cardName,
		setName: p.setName,
		cardNumber: p.cardNumber,
		rarity: p.rarity,
		condition: p.condition,
		language: p.language,
		finishType: p.finishType,
		editionType: p.editionType,
		artist: p.artist,
		gradeOrCertification: p.gradeOrCertification,
	};
}

export async function getCmsSingles(): Promise<SingleCard[]> {
	const entries = await getCollection('singles');
	return entries
		.map((e) => {
			const images = e.data.images?.length ? e.data.images : e.data.image ? [e.data.image] : [];
			const slugRaw = e.data.slug?.trim() ? e.data.slug.trim() : e.slug;
			const slug = slugRaw?.trim();
			if (!slug) return null;
			const gameId = e.data.gameId && String(e.data.gameId).trim() ? e.data.gameId : undefined;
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
				gameId,
				images,
				featured: e.data.featured,
				active: e.data.active,
				preorder: e.data.preorder,
				preorderReleaseDate: e.data.preorderReleaseDate,
				tags: e.data.tags,
				mylLine: e.data.mylLine,
				cardName: e.data.cardName,
				setName: e.data.setName,
				cardNumber: e.data.cardNumber,
				rarity: e.data.rarity,
				condition: e.data.condition,
				language: e.data.language,
				finishType: e.data.finishType,
				editionType: e.data.editionType,
				artist: e.data.artist,
				gradeOrCertification: e.data.gradeOrCertification,
			});
		})
		.filter((p): p is SingleCard => Boolean(p));
}

/**
 * Singles: legacy → seed JSON (PE/PB) → CMS (Markdown).
 * Si hay slugs repetidos, gana el que viene después en esta lista (CMS gana sobre todo).
 */
export async function getAllSinglesMerged(): Promise<SingleCard[]> {
	const cms = await getCmsSingles();
	const fromSeed = getCatalogSeedSingles();
	const bySlug = new Map<string, SingleCard>();
	for (const s of legacySingles) bySlug.set(s.slug, s);
	for (const s of fromSeed) bySlug.set(s.slug, s);
	for (const s of cms) bySlug.set(s.slug, s);
	return [...bySlug.values()];
}
