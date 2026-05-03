import { useMemo } from 'react';
import { useStore } from '@nanostores/react';
import { $cart, cartSubtotal, removeLine, setLineQuantity, type CartLine } from '../../lib/cart-store';
import { formatARS } from '../../lib/format';
import { getWhatsappUrlWithText, storeConfig } from '../../data/storeConfig';

function buildAvailabilityInquiryText(lines: CartLine[]): string {
	const subtotal = cartSubtotal(lines);
	let t = `Hola, consulto por *disponibilidad* de lo que tengo en el carrito:\n\n`;
	lines.forEach((l, i) => {
		const lineTotal = l.unitPrice * l.quantity;
		const tipo = l.kind === 'single' ? 'Single' : 'Producto';
		t += `${i + 1}) *${l.quantity}×* ${l.name} (${tipo})\n`;
		if (l.singleMeta) {
			t += `   ${l.singleMeta.setName} · ${l.singleMeta.cardNumber} · ${l.singleMeta.condition}\n`;
		}
		t += `   Precio estimado: ${formatARS(l.unitPrice)} c/u · Subtotal: ${formatARS(lineTotal)}\n\n`;
	});
	t += `*Total estimado:* ${formatARS(subtotal)} (orientativo según el catálogo de la web)\n\n`;
	t += `¿Tienen stock de estos ítems y el precio sigue vigente? Gracias.`;
	return t;
}

export default function CartView() {
	const lines = useStore($cart);
	const subtotal = cartSubtotal(lines);

	const whatsappInquiryUrl = useMemo(() => {
		if (lines.length === 0) return '';
		return getWhatsappUrlWithText(buildAvailabilityInquiryText(lines));
	}, [lines]);

	if (lines.length === 0) {
		return (
			<div className="rounded-xl border border-ds-border bg-ds-surface p-8 text-center sm:rounded-2xl sm:p-10">
				<p className="text-base text-ds-muted sm:text-lg">Tu carrito está vacío.</p>
				<a
					className="mt-4 inline-flex min-h-11 items-center justify-center font-semibold text-ds-mint hover:underline touch-manipulation"
					href="/tienda/"
				>
					Ir a la tienda
				</a>
			</div>
		);
	}

	return (
		<div className="space-y-5 sm:space-y-6">
			<ul className="divide-y divide-ds-border rounded-xl border border-ds-border bg-ds-surface sm:rounded-2xl">
				{lines.map((line) => (
					<li key={line.lineId} className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between">
						<div className="flex gap-4">
							{line.image && (
								<img
									src={line.image}
									alt=""
									className="h-20 w-20 rounded-lg object-cover"
									width={80}
									height={80}
								/>
							)}
							<div>
								<p className="font-semibold text-ds-text">{line.name}</p>
								<p className="text-xs text-ds-muted">
									{line.kind === 'single' ? 'Single' : 'Producto'} · {line.slug}
								</p>
								{line.singleMeta && (
									<p className="mt-1 text-xs text-ds-muted">
										{line.singleMeta.setName} · {line.singleMeta.cardNumber} · {line.singleMeta.condition}
									</p>
								)}
								<p className="mt-2 text-sm font-semibold text-ds-mint">{formatARS(line.unitPrice)} c/u</p>
							</div>
						</div>
						<div className="flex flex-wrap items-center gap-3">
							<label className="flex items-center gap-2 text-sm text-ds-muted">
								Cant.
								<input
									type="number"
									min={1}
									max={line.maxQty}
									className="h-11 w-16 rounded-lg border border-ds-border bg-ds-bg px-2 text-center text-sm text-ds-text touch-manipulation"
									value={line.quantity}
									onChange={(e) => setLineQuantity(line.lineId, Number(e.target.value))}
								/>
								<span className="text-xs">/ {line.maxQty}</span>
							</label>
							<p className="min-w-[100px] text-right font-bold text-ds-text">
								{formatARS(line.unitPrice * line.quantity)}
							</p>
							<button
								type="button"
								className="min-h-10 rounded-lg px-2 text-xs font-semibold text-red-400 hover:underline touch-manipulation sm:min-h-0"
								onClick={() => removeLine(line.lineId)}
							>
								Eliminar
							</button>
						</div>
					</li>
				))}
			</ul>

			<div className="flex flex-col items-stretch gap-4 rounded-xl border border-ds-border bg-ds-bg/50 p-5 sm:items-end sm:rounded-2xl sm:p-6">
				<p className="text-sm text-ds-muted">
					Subtotal{' '}
					<span className="text-xl font-bold tabular-nums text-ds-mint sm:text-2xl">{formatARS(subtotal)}</span>
				</p>
				<p className="max-w-md text-left text-xs text-ds-muted sm:text-right">
					Los precios y disponibilidad son orientativos según el catálogo publicado. Confirmación final por{' '}
					{storeConfig.siteName}.
				</p>
				<div className="w-full rounded-xl border border-ds-border/70 bg-ds-surface/40 p-4 sm:max-w-md">
					<p className="text-left text-xs font-semibold text-ds-text">¿Querés gestionar el pedido antes de pagar?</p>
					<p className="mt-1 text-left text-[0.7rem] text-ds-muted sm:text-xs">
						Escribinos por Instagram o WhatsApp y coordinamos contigo.
					</p>
					<div className="mt-3 flex flex-col gap-2 sm:flex-row sm:justify-end">
						<a
							href={storeConfig.instagramUrl}
							target="_blank"
							rel="noopener noreferrer"
							className="inline-flex min-h-10 flex-1 items-center justify-center rounded-lg border border-ds-border bg-ds-bg px-3 text-xs font-semibold text-ds-text hover:bg-ds-surface touch-manipulation sm:flex-initial"
						>
							Instagram
						</a>
						<a
							href={whatsappInquiryUrl}
							target="_blank"
							rel="noopener noreferrer"
							className="inline-flex min-h-10 flex-1 items-center justify-center rounded-lg border border-ds-mint/35 bg-ds-mint/10 px-3 text-xs font-semibold text-ds-mint hover:bg-ds-mint/15 touch-manipulation sm:flex-initial"
						>
							WhatsApp — consultar carrito
						</a>
					</div>
				</div>
				<a
					href="/checkout/"
					className="inline-flex min-h-11 w-full items-center justify-center rounded-xl px-8 text-sm font-bold text-ds-bg gradient-cta touch-manipulation sm:w-auto"
				>
					Ir al checkout
				</a>
			</div>
		</div>
	);
}
