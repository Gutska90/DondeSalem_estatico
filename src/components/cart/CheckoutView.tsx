import { useMemo, useState, type FormEvent } from 'react';
import { useStore } from '@nanostores/react';
import { $cart, cartSubtotal, clearCart } from '../../lib/cart-store';
import { formatARS } from '../../lib/format';
import {
	getInstagramDmUrl,
	getOrderFormAction,
	isOrderEmailConfigured,
	storeConfig,
} from '../../data/storeConfig';

const DELIVERY_LABELS: Record<string, string> = {
	retiro: 'Retiro en tienda',
	envio_rm: 'Envío Región Metropolitana (Chile)',
	envio_chile: 'Envío a otras regiones (Chile)',
	acordar: 'A coordinar',
};

function deliveryLabel(key: string): string {
	return DELIVERY_LABELS[key] ?? key;
}

function buildOrderText(params: {
	name: string;
	phone: string;
	email: string;
	delivery: string;
	notes: string;
}): string {
	const lines = $cart.get();
	const subtotal = cartSubtotal(lines);
	let t = `*Pedido DondeSalem*\n`;
	t += `Nombre: ${params.name.trim() || '—'}\nTel: ${params.phone.trim() || '—'}\nEmail: ${params.email.trim() || '—'}\n`;
	t += `Entrega: ${deliveryLabel(params.delivery)}\n`;
	if (params.notes.trim()) t += `Notas: ${params.notes.trim()}\n`;
	t += `\n*Ítems*\n`;
	for (const l of lines) {
		t += `- ${l.quantity}x ${l.name} (${l.kind}) — ${formatARS(l.unitPrice * l.quantity)}\n`;
		if (l.singleMeta) {
			t += `  ${l.singleMeta.setName} · ${l.singleMeta.cardNumber} · ${l.singleMeta.condition}\n`;
		}
	}
	t += `\n*Subtotal:* ${formatARS(subtotal)}`;
	return t;
}

function CopyRow({ label, value }: { label: string; value: string }) {
	const [done, setDone] = useState(false);
	async function copy() {
		try {
			await navigator.clipboard.writeText(value);
			setDone(true);
			setTimeout(() => setDone(false), 2000);
		} catch {
			/* noop */
		}
	}
	return (
		<div className="flex flex-col gap-1.5 rounded-lg border border-ds-border/80 bg-ds-bg/50 px-3 py-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
			<div className="min-w-0">
				<div className="text-[0.65rem] font-semibold uppercase tracking-wide text-ds-muted">{label}</div>
				<div className="mt-0.5 break-all font-mono text-xs text-ds-text sm:text-sm">{value}</div>
			</div>
			<button
				type="button"
				onClick={copy}
				className="shrink-0 rounded-lg border border-ds-border bg-ds-surface px-3 py-1.5 text-xs font-semibold text-ds-text hover:bg-ds-surface-hover touch-manipulation"
			>
				{done ? 'Copiado' : 'Copiar'}
			</button>
		</div>
	);
}

export default function CheckoutView() {
	const lines = useStore($cart);
	const subtotal = cartSubtotal(lines);
	const [name, setName] = useState('');
	const [phone, setPhone] = useState('');
	const [email, setEmail] = useState('');
	const [delivery, setDelivery] = useState('retiro');
	const [notes, setNotes] = useState('');
	const [copied, setCopied] = useState(false);
	const [igHint, setIgHint] = useState(false);

	const pub = storeConfig.publish;
	const showBank = pub.bankTransferInCheckout;
	const showOrderEmail = pub.orderEmailInCheckout && isOrderEmailConfigured();
	const showPaymentLinks = pub.paymentLinksInCheckout && storeConfig.paymentLinks.length > 0;
	const orderFormAction = getOrderFormAction();
	const b = storeConfig.bankTransfer;

	const comprobanteMailto = useMemo(() => {
		const subj = encodeURIComponent(`Comprobante de transferencia — ${storeConfig.siteName}`);
		const body = encodeURIComponent(
			`Adjunto comprobante.\n\n${buildOrderText({ name, phone, email, delivery, notes })}\n`,
		);
		return `mailto:${b.notifyEmail}?subject=${subj}&body=${body}`;
	}, [name, phone, email, delivery, notes, b.notifyEmail, lines]);

	const summaryText = useMemo(
		() => buildOrderText({ name, phone, email, delivery, notes }),
		[name, phone, email, delivery, notes, lines],
	);

	const waUrl = useMemo(() => {
		if (lines.length === 0) return '';
		return `https://wa.me/${storeConfig.whatsappE164}?text=${encodeURIComponent(summaryText)}`;
	}, [lines.length, summaryText]);

	const igDmUrl = useMemo(() => getInstagramDmUrl(), []);

	const standbyCheckoutExtras =
		!pub.bankTransferInCheckout || !pub.orderEmailInCheckout || !pub.paymentLinksInCheckout;

	async function copySummary() {
		try {
			await navigator.clipboard.writeText(summaryText);
			setCopied(true);
			setTimeout(() => setCopied(false), 2000);
		} catch {
			/* noop */
		}
	}

	async function openInstagramWithCartMessage() {
		try {
			await navigator.clipboard.writeText(summaryText);
			setIgHint(true);
			setTimeout(() => setIgHint(false), 6000);
		} catch {
			/* noop */
		}
		window.open(igDmUrl, '_blank', 'noopener,noreferrer');
	}

	function onSubmitOrderByEmail(e: FormEvent<HTMLFormElement>) {
		if (!name.trim() || !email.trim()) {
			e.preventDefault();
			window.alert('Completá nombre y email en el panel de la izquierda para enviar el pedido por correo.');
		}
	}

	if (lines.length === 0) {
		return (
			<p className="rounded-xl border border-ds-border bg-ds-surface p-6 text-center text-sm text-ds-muted sm:p-8">
				No hay ítems para checkout.{' '}
				<a className="font-semibold text-ds-mint hover:underline touch-manipulation" href="/tienda/">
					Volver a la tienda
				</a>
			</p>
		);
	}

	const field =
		'min-h-11 rounded-lg border border-ds-border bg-ds-bg px-3 py-2.5 text-sm text-ds-text touch-manipulation';

	return (
		<div className="grid gap-8 lg:grid-cols-2 lg:gap-10">
			<div className="space-y-3 rounded-xl border border-ds-border bg-ds-surface p-5 sm:space-y-4 sm:rounded-2xl sm:p-6">
				<h2 className="font-display text-lg font-bold text-ds-text">Tus datos</h2>
				<p className="text-[0.7rem] leading-relaxed text-ds-muted sm:text-xs">
					Lo que completes acá se incluye en el mensaje junto con el carrito, para WhatsApp o Instagram
					{showOrderEmail ? ' y en el envío por correo' : ''}.
				</p>
				<label className="flex flex-col gap-1 text-xs font-medium text-ds-muted">
					Nombre {showOrderEmail ? '(requerido para correo)' : '(opcional)'}
					<input
						className={field}
						value={name}
						onChange={(e) => setName(e.target.value)}
						required={showOrderEmail}
					/>
				</label>
				<label className="flex flex-col gap-1 text-xs font-medium text-ds-muted">
					Teléfono / WhatsApp (opcional)
					<input className={field} value={phone} onChange={(e) => setPhone(e.target.value)} inputMode="tel" />
				</label>
				<label className="flex flex-col gap-1 text-xs font-medium text-ds-muted">
					Email {showOrderEmail ? '(requerido para correo)' : '(opcional)'}
					<input
						type="email"
						className={field}
						value={email}
						onChange={(e) => setEmail(e.target.value)}
						required={showOrderEmail}
					/>
				</label>
				<label className="flex flex-col gap-1 text-xs font-medium text-ds-muted">
					Método de entrega
					<select className={field} value={delivery} onChange={(e) => setDelivery(e.target.value)}>
						<option value="retiro">Retiro en tienda</option>
						<option value="envio_rm">Envío Región Metropolitana</option>
						<option value="envio_chile">Envío a otras regiones (Chile)</option>
						<option value="acordar">A coordinar</option>
					</select>
				</label>
				<label className="flex flex-col gap-1 text-xs font-medium text-ds-muted">
					Notas
					<textarea
						className="min-h-[88px] rounded-lg border border-ds-border bg-ds-bg px-3 py-2.5 text-sm text-ds-text touch-manipulation"
						value={notes}
						onChange={(e) => setNotes(e.target.value)}
						placeholder="Horario, dirección, consultas, etc."
					/>
				</label>
			</div>

			<div className="space-y-4">
				<div className="rounded-xl border border-ds-border bg-ds-bg/40 p-5 sm:rounded-2xl sm:p-6">
					<h2 className="font-display text-lg font-bold text-ds-text">Resumen</h2>
					<ul className="mt-4 space-y-2 text-sm text-ds-muted">
						{lines.map((l) => (
							<li key={l.lineId} className="flex justify-between gap-4">
								<span>
									{l.quantity}× {l.name}
								</span>
								<span className="shrink-0 font-semibold text-ds-text">{formatARS(l.unitPrice * l.quantity)}</span>
							</li>
						))}
					</ul>
					<p className="mt-4 border-t border-ds-border pt-4 text-right text-base font-bold tabular-nums text-ds-mint sm:text-lg">
						{formatARS(subtotal)}
					</p>
				</div>

				{showBank ? (
					<div className="rounded-xl border border-ds-border bg-ds-surface p-5 sm:rounded-2xl sm:p-6">
						<h2 className="font-display text-lg font-bold text-ds-text">Transferencia</h2>
						{b.extraInstructions?.trim() ? (
							<p className="mt-2 text-xs leading-relaxed text-ds-muted sm:text-sm">{b.extraInstructions}</p>
						) : null}
						<div className="mt-4 space-y-2">
							<CopyRow label="Titular" value={b.beneficiaryName} />
							<CopyRow label="RUT" value={b.beneficiaryRut} />
							<CopyRow label="Banco" value={b.bankName} />
							<CopyRow label="Tipo de cuenta" value={b.accountType} />
							<CopyRow label="Número de cuenta" value={b.accountNumber} />
							{b.alias && b.alias !== '—' ? <CopyRow label="Alias" value={b.alias} /> : null}
						</div>
						<a
							href={comprobanteMailto}
							className="mt-4 inline-flex min-h-11 w-full items-center justify-center rounded-xl border-2 border-ds-mint/40 bg-ds-mint/10 text-center text-sm font-bold text-ds-mint hover:bg-ds-mint/15 touch-manipulation"
						>
							Enviar comprobante por correo
						</a>
					</div>
				) : null}

				{showPaymentLinks ? (
					<div className="rounded-xl border border-ds-border bg-ds-surface p-5 sm:rounded-2xl sm:p-6">
						<h2 className="font-display text-lg font-bold text-ds-text">Otros medios de pago</h2>
						<ul className="mt-3 space-y-2">
							{storeConfig.paymentLinks.map((link) => (
								<li key={link.id}>
									<a
										href={link.url}
										target="_blank"
										rel="noopener noreferrer"
										className="text-sm font-medium text-ds-mint hover:underline"
									>
										{link.label}
									</a>
								</li>
							))}
						</ul>
					</div>
				) : null}

				{showOrderEmail ? (
					<div className="rounded-xl border border-ds-border bg-ds-surface p-5 sm:rounded-2xl sm:p-6">
						<h2 className="font-display text-lg font-bold text-ds-text">Enviar pedido por correo</h2>
						<p className="mt-2 text-xs leading-relaxed text-ds-muted sm:text-sm">
							Se abre el envío a través del servicio configurado (p. ej. Formspree). Revisá la bandeja de confirmación si el proveedor la envía.
						</p>
						<form className="mt-4 space-y-3" method="POST" action={orderFormAction} onSubmit={onSubmitOrderByEmail}>
							<input type="hidden" name="_subject" value={`Pedido — ${storeConfig.siteName}`} />
							<input type="hidden" name="name" value={name} />
							<input type="hidden" name="email" value={email} />
							<input type="hidden" name="phone" value={phone} />
							<input type="hidden" name="message" value={summaryText} />
							<button
								type="submit"
								className="inline-flex min-h-11 w-full items-center justify-center rounded-xl border-2 border-ds-border bg-ds-bg/60 text-sm font-bold text-ds-text hover:bg-ds-bg touch-manipulation"
							>
								Enviar pedido
							</button>
						</form>
					</div>
				) : null}

				<div className="rounded-xl border border-ds-mint/30 bg-ds-mint/5 p-5 sm:rounded-2xl sm:p-6">
					<h2 className="font-display text-lg font-bold text-ds-text">Enviar pedido</h2>
					<p className="mt-2 text-xs leading-relaxed text-ds-muted sm:text-sm">
						Coordinamos por mensaje directo. El texto ya incluye tu carrito y lo que hayas indicado arriba.
					</p>
					<div className="mt-4 flex flex-col gap-2.5">
						<a
							href={waUrl}
							target="_blank"
							rel="noopener noreferrer"
							className="inline-flex min-h-12 w-full items-center justify-center rounded-xl text-center text-sm font-bold text-ds-bg gradient-cta touch-manipulation sm:min-h-11"
						>
							WhatsApp — abrir con pedido
						</a>
						<button
							type="button"
							onClick={openInstagramWithCartMessage}
							className="inline-flex min-h-12 w-full items-center justify-center rounded-xl border-2 border-ds-border bg-ds-surface text-center text-sm font-bold text-ds-text hover:bg-ds-surface-hover touch-manipulation sm:min-h-11"
						>
							Instagram — copiar pedido y abrir chat
						</button>
						{igHint ? (
							<p className="text-center text-xs text-ds-mint">
								Mensaje copiado. En Instagram, pegalo en el chat (mantener pulsado o Ctrl+V / ⌘+V).
							</p>
						) : null}
						<button
							type="button"
							onClick={copySummary}
							className="inline-flex min-h-11 w-full items-center justify-center rounded-xl border border-ds-border bg-ds-bg/60 text-sm font-semibold text-ds-text hover:bg-ds-bg touch-manipulation"
						>
							{copied ? 'Copiado' : 'Solo copiar texto del pedido'}
						</button>
					</div>
				</div>

				{standbyCheckoutExtras ? (
					<div className="rounded-xl border border-ds-border/70 bg-ds-bg/30 p-4 text-xs leading-relaxed text-ds-muted">
						<p className="font-semibold text-ds-text">Opciones adicionales (standby)</p>
						<p className="mt-2">
							Cuando tengas datos bancarios, Formspree de pedidos o enlaces de pago, activalos en{' '}
							<code className="rounded bg-ds-surface px-1 text-[0.65rem] text-ds-text">storeConfig.publish</code> y en{' '}
							<code className="rounded bg-ds-surface px-1 text-[0.65rem] text-ds-text">.env</code> (ver checklist al inicio de{' '}
							<code className="rounded bg-ds-surface px-1 text-[0.65rem] text-ds-text">storeConfig.ts</code> y{' '}
							<code className="rounded bg-ds-surface px-1 text-[0.65rem] text-ds-text">.env.example</code>).
						</p>
						<ul className="mt-2 list-inside list-disc space-y-1">
							{!pub.bankTransferInCheckout ? <li>Transferencia en checkout</li> : null}
							{!pub.orderEmailInCheckout ? <li>Envío del pedido por correo</li> : null}
							{!pub.paymentLinksInCheckout ? <li>Enlaces de pago (Mercado Pago, etc.)</li> : null}
						</ul>
					</div>
				) : null}

				<button
					type="button"
					onClick={() => {
						if (confirm('¿Vaciar carrito?')) clearCart();
					}}
					className="min-h-10 w-full text-center text-xs text-red-400 hover:underline touch-manipulation"
				>
					Vaciar carrito
				</button>
			</div>
		</div>
	);
}
