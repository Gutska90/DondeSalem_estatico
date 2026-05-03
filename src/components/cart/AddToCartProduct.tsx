import { useStore } from '@nanostores/react';
import type { Product } from '../../types';
import { $cart, addProduct } from '../../lib/cart-store';

export default function AddToCartProduct({ product }: { product: Product }) {
	const lines = useStore($cart);
	const soldOut = product.stockQuantity <= 0;
	const inCart = lines
		.filter((l) => l.kind === 'product' && l.slug === product.slug)
		.reduce((n, l) => n + l.quantity, 0);

	return (
		<div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
			<button
				type="button"
				disabled={soldOut}
				onClick={() => addProduct(product)}
				className="inline-flex min-h-11 w-full items-center justify-center rounded-xl px-6 text-sm font-bold text-ds-bg gradient-cta shadow-ds-glow transition hover:opacity-95 touch-manipulation disabled:cursor-not-allowed disabled:opacity-40 sm:w-auto"
			>
				{soldOut ? 'Agotado' : 'Agregar al carrito'}
			</button>
			{inCart > 0 && (
				<span className="text-sm text-ds-muted">
					En carrito: <span className="font-semibold text-ds-mint">{inCart}</span>
				</span>
			)}
		</div>
	);
}
