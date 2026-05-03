import type { Banner } from '../types';
import { media } from './media-assets';

export const banners: Banner[] = [
	{
		id: 'b1',
		title: 'DondeSalem',
		subtitle: 'MyL PE y PB · Ligas · Singles · Accesorios',
		image: media.stock.tcgTableWide,
		href: '/tienda/',
		gradient: true,
	},
	{
		id: 'b2',
		title: 'Singles MyL',
		subtitle: 'Catálogo PE / PB — filtros en la tienda',
		image: media.stock.cardSleevesTable,
		href: '/singles/',
		gradient: true,
	},
];
