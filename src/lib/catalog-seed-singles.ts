import type { MylLine, SingleCard } from '../types';
import { jumpsellerProductImage } from './jumpseller-cdn';
import peRows from '../data/seed/catalog-pe-singles.json';
import pbRows from '../data/seed/catalog-pb-singles.json';

/** Fila del JSON de seed (PE / PB). */
export type CatalogSeedRow = {
	pathSlug: string;
	listingTitle: string;
	imageId: string;
	imageVersion: string;
	price: number;
	brandLine: string | null;
	bloque: string;
};

const SET_NAME_PE = 'Primera Era · Singles PE';
const SET_NAME_PB = 'Primer Bloque · Singles PB';

function imageUrl(row: CatalogSeedRow): string {
	return jumpsellerProductImage(row.imageId, row.imageVersion);
}

function splitListingTitle(listingTitle: string): [string, string | null] {
	const open = listingTitle.lastIndexOf('(');
	if (open > 0 && listingTitle.endsWith(')')) {
		const name = listingTitle.substring(0, open).trim();
		const inside = listingTitle.substring(open + 1, listingTitle.length - 1).trim();
		return [name, inside];
	}
	return [listingTitle, null];
}

function eraFromRow(row: CatalogSeedRow): MylLine {
	return row.bloque?.trim().toUpperCase() === 'PB' ? 'PB' : 'PE';
}

function rowToSingle(row: CatalogSeedRow): SingleCard {
	const era = eraFromRow(row);
	const setName = era === 'PB' ? SET_NAME_PB : SET_NAME_PE;
	const slug = `myl-pe-${row.pathSlug}`;
	const [cardName, variant] = splitListingTitle(row.listingTitle);
	const rarity = variant ?? '—';
	const brandNote = row.brandLine != null ? ` Línea: ${row.brandLine}.` : '';
	const description = `Single MyL (${setName}).${brandNote} Precio CLP ${row.price.toLocaleString('es-CL')}.`;

	const skuBase = row.pathSlug.replace(/[^a-z0-9-]/gi, '-').slice(0, 36).toUpperCase();

	return {
		id: `seed:${slug}`,
		slug,
		name: row.listingTitle,
		description,
		price: row.price,
		stockQuantity: 5,
		sku: `MYL-${skuBase}`,
		categoryId: 'singles',
		gameId: 'myl',
		images: [imageUrl(row)],
		featured: false,
		active: true,
		preorder: false,
		productType: 'SINGLE_CARD',
		mylLine: era,
		cardName,
		setName,
		cardNumber: '—',
		rarity,
		condition: 'Near Mint',
		language: 'Español',
		finishType: 'Normal',
	};
}

let cached: SingleCard[] | null = null;

/** Singles generados desde los JSON en `src/data/seed/` (líneas PE y PB). */
export function getCatalogSeedSingles(): SingleCard[] {
	if (cached) return cached;
	const pe = (peRows as CatalogSeedRow[]).map(rowToSingle);
	const pb = (pbRows as CatalogSeedRow[]).map(rowToSingle);
	cached = [...pe, ...pb];
	return cached;
}
