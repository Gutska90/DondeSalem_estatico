import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/** Decap a veces guarda tags como [{ tag: "x" }]; normalizamos a string[]. */
function normalizeTags(val: unknown): unknown {
	if (!val || !Array.isArray(val)) return val;
	return val
		.map((item) => {
			if (typeof item === 'string') return item;
			if (item && typeof item === 'object' && 'tag' in item && typeof (item as { tag: string }).tag === 'string') {
				return (item as { tag: string }).tag;
			}
			return null;
		})
		.filter((x): x is string => Boolean(x));
}

/** gameId vacío desde el CMS (select "no aplica"). */
function emptyToUndefined(val: unknown): unknown {
	if (val === '' || val === null) return undefined;
	return val;
}

/**
 * Colecciones de contenido (Astro 6).
 * Se editan vía `/admin` (Decap CMS) o archivos .md en `src/content/products/`.
 */
const products = defineCollection({
	loader: glob({ pattern: '**/*.md', base: './src/content/products' }),
	schema: z.object({
		slug: z.string().min(1).optional(),
		name: z.string().min(1),
		description: z.string().min(1),
		price: z.number().nonnegative(),
		image: z.string().min(1).optional(),
		images: z.array(z.string().min(1)).optional(),

		compareAtPrice: z.number().nonnegative().optional(),
		stockQuantity: z.number().int().nonnegative().optional(),
		sku: z.string().min(1).optional(),

		categoryId: z.string().min(1).default('sealed'),
		gameId: z.preprocess(emptyToUndefined, z.string().min(1).optional()),
		productType: z.enum(['SEALED_TCG', 'ACCESSORY', 'BOARD_GAME']).default('SEALED_TCG'),

		featured: z.boolean().default(false),
		active: z.boolean().default(true),
		preorder: z.boolean().default(false),
		preorderReleaseDate: z.string().min(1).optional(),
		tags: z.preprocess(normalizeTags, z.array(z.string().min(1)).optional()),
		mylLine: z.preprocess(emptyToUndefined, z.enum(['PE', 'PB']).optional()),
	}),
});

const singles = defineCollection({
	loader: glob({ pattern: '**/*.md', base: './src/content/singles' }),
	schema: z.object({
		slug: z.string().min(1).optional(),
		name: z.string().min(1),
		description: z.string().min(1),
		price: z.number().nonnegative(),
		image: z.string().min(1).optional(),
		images: z.array(z.string().min(1)).optional(),

		compareAtPrice: z.number().nonnegative().optional(),
		stockQuantity: z.number().int().nonnegative().optional(),
		sku: z.string().min(1).optional(),

		categoryId: z.string().min(1).default('singles'),
		gameId: z.preprocess(emptyToUndefined, z.string().min(1).optional()),

		featured: z.boolean().default(false),
		active: z.boolean().default(true),
		preorder: z.boolean().default(false),
		preorderReleaseDate: z.string().min(1).optional(),
		tags: z.preprocess(normalizeTags, z.array(z.string().min(1)).optional()),

		cardName: z.string().min(1),
		setName: z.string().min(1),
		cardNumber: z.string().min(1),
		rarity: z.string().min(1),
		condition: z.string().min(1),
		language: z.string().min(1),
		finishType: z.string().min(1),
		editionType: z.string().min(1).optional(),
		artist: z.string().min(1).optional(),
		gradeOrCertification: z.string().min(1).optional(),
		mylLine: z.preprocess(emptyToUndefined, z.enum(['PE', 'PB']).optional()),
	}),
});

const events = defineCollection({
	loader: glob({ pattern: '**/*.md', base: './src/content/events' }),
	schema: z.object({
		slug: z.string().min(1).optional(),
		title: z.string().min(1),
		description: z.string().min(1),
		date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
		time: z.string().min(1),
		scheduleNote: z.string().optional(),
		image: z.string().min(1).optional(),
		location: z.string().optional(),
		registrationCta: z.enum(['whatsapp', 'form', 'none']).default('whatsapp'),
		whatsappMessage: z.string().optional(),
		formUrl: z.string().min(1).optional(),
		active: z.boolean().default(true),
	}),
});

export const collections = { products, singles, events };

