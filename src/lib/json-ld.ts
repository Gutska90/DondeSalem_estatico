import type { Product, SingleCard, StoreConfig } from '../types';

function absoluteUrl(path: string, siteUrl: string): string {
	if (path.startsWith('http://') || path.startsWith('https://')) return path;
	return new URL(path.startsWith('/') ? path : `/${path}`, siteUrl).href;
}

function productName(p: Product | SingleCard): string {
	return 'cardName' in p && p.cardName ? p.cardName : p.name;
}

function availabilitySchema(stock: number): string {
	return stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock';
}

/** Organization + WebSite en un único @graph (Schema.org). */
export function buildDefaultJsonLd(store: StoreConfig): Record<string, unknown> {
	const base = store.siteUrl.replace(/\/$/, '');
	const orgId = `${base}/#organization`;
	const webId = `${base}/#website`;
	const logoUrl = absoluteUrl(store.logoUrl, store.siteUrl);
	const graph: Record<string, unknown>[] = [
		{
			'@type': 'Organization',
			'@id': orgId,
			name: store.siteName,
			url: `${base}/`,
			description: store.siteDescription,
			email: store.email,
			logo: {
				'@type': 'ImageObject',
				url: logoUrl,
			},
			...(store.instagramUrl ? { sameAs: [store.instagramUrl] } : {}),
		},
		{
			'@type': 'WebSite',
			'@id': webId,
			url: `${base}/`,
			name: store.siteName,
			inLanguage: 'es-AR',
			publisher: { '@id': orgId },
		},
	];

	if (store.address) {
		(graph[0] as Record<string, unknown>).address = {
			'@type': 'PostalAddress',
			streetAddress: store.address,
		};
	}

	return {
		'@context': 'https://schema.org',
		'@graph': graph,
	};
}

/** Nodo Product + Offer para fichas de producto / single. */
export function buildProductJsonLdNode(
	store: StoreConfig,
	item: Product | SingleCard,
	pathname: string,
): Record<string, unknown> {
	const url = absoluteUrl(pathname, store.siteUrl);
	const image = item.images[0] ? absoluteUrl(item.images[0], store.siteUrl) : undefined;
	return {
		'@type': 'Product',
		'@id': `${url}#product`,
		name: productName(item),
		description: item.description,
		sku: item.sku,
		...(image ? { image } : {}),
		offers: {
			'@type': 'Offer',
			url,
			priceCurrency: 'CLP',
			price: item.price,
			availability: availabilitySchema(item.stockQuantity),
			seller: { '@id': `${store.siteUrl.replace(/\/$/, '')}/#organization` },
		},
	};
}
