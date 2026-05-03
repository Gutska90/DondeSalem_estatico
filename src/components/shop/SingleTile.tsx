import type { SingleCard } from '../../types';
import { formatARS } from '../../lib/format';
import { MYL_LINE_BADGE } from '../../lib/myl-line';

export function SingleTile({ single }: { single: SingleCard }) {
	const href = `/producto/${single.slug}/`;
	const discount =
		single.compareAtPrice && single.compareAtPrice > single.price
			? Math.round((1 - single.price / single.compareAtPrice) * 100)
			: 0;
	const soldOut = single.stockQuantity <= 0;

	return (
		<article className="group relative flex touch-manipulation flex-col overflow-hidden rounded-xl border border-ds-mint/30 bg-gradient-to-b from-ds-surface to-ds-bg shadow-ds-card transition hover:border-ds-mint/55 hover:shadow-[0_20px_45px_-12px_rgba(0,255,178,0.12)] active:scale-[0.995] sm:rounded-2xl">
			<div
				className="pointer-events-none absolute inset-0 opacity-[0.07]"
				style={{
					backgroundImage:
						'radial-gradient(circle at 20% 20%, var(--color-ds-mint), transparent 40%), radial-gradient(circle at 80% 0%, var(--color-ds-purple), transparent 35%)',
				}}
			/>
			<a href={href} className="ds-media-frame ds-media-frame--tcg group/link block">
				<span className="ds-media-frame-inner">
					<img
						src={single.images[0]}
						alt={single.cardName}
						className="ds-media-img transition duration-500 group-hover/link:scale-[1.02]"
						width={630}
						height={880}
						loading="lazy"
					/>
				</span>
				<div className="absolute left-2 top-2 z-10 flex max-w-[calc(100%-0.5rem)] flex-wrap gap-1.5 sm:left-3 sm:top-3 sm:gap-2">
					<span className="inline-flex rounded-md bg-ds-mint/15 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-ds-mint">
						Single
					</span>
					{single.gameId === 'myl' && single.mylLine && (
						<span className="inline-flex rounded-md bg-fuchsia-500/15 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-fuchsia-200">
							{MYL_LINE_BADGE[single.mylLine]}
						</span>
					)}
					{single.featured && (
						<span className="inline-flex rounded-md bg-ds-purple/20 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-ds-purple-bright">
							Destacado
						</span>
					)}
					{soldOut && (
						<span className="inline-flex rounded-md bg-ds-surface-hover px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-ds-muted">
							Agotado
						</span>
					)}
					{discount > 0 && (
						<span className="inline-flex rounded-md bg-ds-purple/20 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-ds-purple-bright">
							-{discount}%
						</span>
					)}
				</div>
			</a>
			<div className="relative flex flex-1 flex-col p-3 sm:p-4 md:p-5">
				<p className="text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-ds-mint/90 sm:text-[10px]">Carta individual</p>
				<a
					href={href}
					className="font-display mt-1 line-clamp-2 text-[0.98rem] font-semibold leading-snug text-ds-text hover:text-ds-mint sm:mt-2 sm:text-[1.02rem]"
				>
					{single.cardName}
				</a>
				<p className="mt-1 text-[0.7rem] text-ds-muted sm:text-xs">
					{single.setName} · {single.cardNumber}
				</p>
				<dl className="mt-2.5 grid grid-cols-2 gap-x-2 gap-y-1 text-[10px] text-ds-muted sm:mt-3 sm:text-[11px]">
					<div>
						<dt className="text-ds-text/70">Rareza</dt>
						<dd>{single.rarity}</dd>
					</div>
					<div>
						<dt className="text-ds-text/70">Condición</dt>
						<dd>{single.condition}</dd>
					</div>
					<div>
						<dt className="text-ds-text/70">Idioma</dt>
						<dd>{single.language}</dd>
					</div>
					<div>
						<dt className="text-ds-text/70">Acabado</dt>
						<dd>{single.finishType}</dd>
					</div>
				</dl>
				<div className="mt-3 flex items-end justify-between gap-2 sm:mt-4">
					<div>
						<p className="text-base font-bold tabular-nums text-ds-mint sm:text-lg">{formatARS(single.price)}</p>
						{single.compareAtPrice && single.compareAtPrice > single.price && (
							<p className="text-xs text-ds-muted line-through">{formatARS(single.compareAtPrice)}</p>
						)}
					</div>
					<span className="text-xs text-ds-muted">Stock: {soldOut ? '0' : single.stockQuantity}</span>
				</div>
			</div>
		</article>
	);
}
