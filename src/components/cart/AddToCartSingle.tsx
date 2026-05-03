import { useStore } from '@nanostores/react';
import type { SingleCard } from '../../types';
import { $cart, addSingle } from '../../lib/cart-store';

export default function AddToCartSingle({ single }: { single: SingleCard }) {
	const lines = useStore($cart);
	const soldOut = single.stockQuantity <= 0;
	const inCart = lines
		.filter((l) => l.kind === 'single' && l.slug === single.slug)
		.reduce((n, l) => n + l.quantity, 0);

	return (
		<div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
			<button
				type="button"
				disabled={soldOut}
				onClick={() => addSingle(single)}
				className="inline-flex min-h-11 w-full items-center justify-center rounded-xl border border-ds-mint/40 bg-ds-mint/10 px-6 text-sm font-bold text-ds-mint transition hover:bg-ds-mint/20 touch-manipulation disabled:cursor-not-allowed disabled:opacity-40 sm:w-auto"
			>
				{soldOut ? 'Agotado' : 'Agregar single al carrito'}
			</button>
			{inCart > 0 && (
				<span className="text-sm text-ds-muted">
					En carrito: <span className="font-semibold text-ds-mint">{inCart}</span>
				</span>
			)}
		</div>
	);
}
