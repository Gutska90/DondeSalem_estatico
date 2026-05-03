import { atom } from 'nanostores';
import { persistentJSON } from '@nanostores/persistent';
import type { CatalogStockInfo } from '../data/catalog-stock';
import type { Product, SingleCard } from '../types';

const STORAGE_KEY = 'dondesalem_cart_v1';

export type CartLine = {
	lineId: string;
	kind: 'product' | 'single';
	slug: string;
	name: string;
	unitPrice: number;
	quantity: number;
	maxQty: number;
	image?: string;
	singleMeta?: {
		cardName: string;
		setName: string;
		cardNumber: string;
		rarity: string;
		condition: string;
		language: string;
		finishType: string;
	};
};

function uid(): string {
	return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;
}

/** Estado del carrito persistido en localStorage */
export const $cart = persistentJSON<CartLine[]>(STORAGE_KEY, []);

export const $cartOpen = atom(false);

export function cartSubtotal(lines: CartLine[]): number {
	return lines.reduce((sum, l) => sum + l.unitPrice * l.quantity, 0);
}

export function addProduct(product: Product): void {
	const maxQty = Math.max(0, product.stockQuantity);
	if (maxQty === 0) return;
	const lines = $cart.get();
	const existing = lines.find((l) => l.kind === 'product' && l.slug === product.slug);
	if (existing) {
		const nextQty = Math.min(existing.quantity + 1, maxQty);
		$cart.set(lines.map((l) => (l.lineId === existing.lineId ? { ...l, quantity: nextQty } : l)));
		return;
	}
	$cart.set([
		...lines,
		{
			lineId: uid(),
			kind: 'product',
			slug: product.slug,
			name: product.name,
			unitPrice: product.price,
			quantity: 1,
			maxQty,
			image: product.images[0],
		},
	]);
}

export function addSingle(single: SingleCard): void {
	const maxQty = Math.max(0, single.stockQuantity);
	if (maxQty === 0) return;
	const lines = $cart.get();
	const existing = lines.find((l) => l.kind === 'single' && l.slug === single.slug);
	if (existing) {
		const nextQty = Math.min(existing.quantity + 1, maxQty);
		$cart.set(lines.map((l) => (l.lineId === existing.lineId ? { ...l, quantity: nextQty } : l)));
		return;
	}
	$cart.set([
		...lines,
		{
			lineId: uid(),
			kind: 'single',
			slug: single.slug,
			name: single.name,
			unitPrice: single.price,
			quantity: 1,
			maxQty,
			image: single.images[0],
			singleMeta: {
				cardName: single.cardName,
				setName: single.setName,
				cardNumber: single.cardNumber,
				rarity: single.rarity,
				condition: single.condition,
				language: single.language,
				finishType: single.finishType,
			},
		},
	]);
}

export function setLineQuantity(lineId: string, quantity: number): void {
	const lines = $cart.get();
	const line = lines.find((l) => l.lineId === lineId);
	if (!line) return;
	const q = Math.max(1, Math.min(quantity, line.maxQty));
	$cart.set(lines.map((l) => (l.lineId === lineId ? { ...l, quantity: q } : l)));
}

export function removeLine(lineId: string): void {
	$cart.set($cart.get().filter((l) => l.lineId !== lineId));
}

export function clearCart(): void {
	$cart.set([]);
}

/**
 * Alinea el carrito con el catálogo del último build: stock, precios y nombres.
 * Elimina ítems agotados o que ya no existen en datos.
 */
export function syncCartWithCatalog(
	productStock: Record<string, CatalogStockInfo>,
	singleStock: Record<string, CatalogStockInfo>,
): void {
	const lines = $cart.get();
	const next: CartLine[] = [];
	for (const line of lines) {
		const info = line.kind === 'product' ? productStock[line.slug] : singleStock[line.slug];
		if (!info || info.maxQty <= 0) continue;
		const quantity = Math.min(line.quantity, info.maxQty);
		if (quantity <= 0) continue;
		next.push({
			...line,
			name: info.name,
			unitPrice: info.price,
			maxQty: info.maxQty,
			quantity,
			image: info.image ?? line.image,
		});
	}
	$cart.set(next);
}
