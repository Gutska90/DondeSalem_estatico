import type { Promotion } from '../types';

export const promotions: Promotion[] = [
	{
		id: 'pr1',
		title: 'Hot Sale MyL',
		productSlugs: ['myl-sobre-premium', 'myl-producto-completo-pe', 'fundas-matte-standard'],
		badge: '-15%',
	},
	{
		id: 'pr2',
		title: 'Singles en oferta',
		productSlugs: ['myl-rare-foil-demo', 'deck-box-arcane'],
		badge: 'Oferta',
	},
];
