import { useStore } from '@nanostores/react';
import { $cart } from '../../lib/cart-store';

export default function CartBadge() {
	const lines = useStore($cart);
	const count = lines.reduce((n, l) => n + l.quantity, 0);

	return (
		<a
			href="/carrito/"
			className="relative inline-flex min-h-11 min-w-[5.25rem] items-center justify-center rounded-lg border border-ds-border px-3 text-sm font-semibold text-ds-text touch-manipulation hover:bg-ds-surface"
			aria-label={`Carrito, ${count} ítems`}
		>
			Carrito
			{count > 0 && (
				<span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-ds-purple px-1 text-[10px] font-bold text-white">
					{count > 99 ? '99+' : count}
				</span>
			)}
		</a>
	);
}
