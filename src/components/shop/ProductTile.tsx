import type { Product } from '../../types';
import { formatARS } from '../../lib/format';
import { MYL_LINE_BADGE } from '../../lib/myl-line';
import { categories } from '../../data/categories';

function categoryName(id: string): string {
	return categories.find((c) => c.id === id)?.name ?? id;
}

export function ProductTile({ product }: { product: Product }) {
	const frameWide = product.productType === 'ACCESSORY' || product.productType === 'BOARD_GAME';
	const href = `/producto/${product.slug}/`;
	const discount =
		product.compareAtPrice && product.compareAtPrice > product.price
			? Math.round((1 - product.price / product.compareAtPrice) * 100)
			: 0;
	const soldOut = product.stockQuantity <= 0;

	return (
		<article className="group ds-card-surface flex touch-manipulation flex-col overflow-hidden transition hover:border-ds-purple/45 hover:shadow-[0_20px_50px_-12px_rgba(139,61,255,0.22)] active:scale-[0.995]">
			<a
				href={href}
				className={`ds-media-frame group/link block ${frameWide ? 'ds-media-frame--wide' : 'ds-media-frame--tcg'}`}
			>
				<span className="ds-media-frame-inner">
					<img
						src={product.images[0]}
						alt={product.name}
						className="ds-media-img transition duration-500 group-hover/link:scale-[1.02]"
						width={800}
						height={1120}
						loading="lazy"
					/>
				</span>
				<div className="absolute left-2 top-2 z-10 flex max-w-[calc(100%-0.5rem)] flex-wrap gap-1.5 sm:left-3 sm:top-3 sm:gap-2">
					{product.featured && (
						<span className="inline-flex rounded-md bg-ds-purple/20 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-ds-purple-bright">
							Destacado
						</span>
					)}
					{product.preorder && (
						<span className="inline-flex rounded-md bg-amber-500/15 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-amber-300">
							Preventa
						</span>
					)}
					{product.gameId === 'myl' && product.mylLine && (
						<span className="inline-flex rounded-md bg-fuchsia-500/15 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-fuchsia-200">
							{MYL_LINE_BADGE[product.mylLine]}
						</span>
					)}
					{soldOut && (
						<span className="inline-flex rounded-md bg-ds-surface-hover px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-ds-muted">
							Agotado
						</span>
					)}
					{discount > 0 && (
						<span className="inline-flex rounded-md bg-ds-mint/15 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-ds-mint">
							-{discount}%
						</span>
					)}
				</div>
			</a>
			<div className="flex flex-1 flex-col p-3 sm:p-4 md:p-5">
				<p className="text-[0.65rem] font-semibold uppercase tracking-[0.18em] text-ds-muted sm:text-[10px] sm:tracking-[0.2em]">
					{categoryName(product.categoryId)}
				</p>
				<a
					href={href}
					className="font-display mt-1.5 line-clamp-2 text-[0.9rem] font-semibold leading-snug text-ds-text hover:text-ds-mint sm:mt-2 sm:text-base"
				>
					{product.name}
				</a>
				<div className="mt-auto flex items-end justify-between gap-2 pt-3 sm:pt-4">
					<div>
						<p className="text-base font-bold tabular-nums text-ds-mint sm:text-lg">{formatARS(product.price)}</p>
						{product.compareAtPrice && product.compareAtPrice > product.price && (
							<p className="text-xs text-ds-muted line-through">{formatARS(product.compareAtPrice)}</p>
						)}
					</div>
					<span className="text-xs text-ds-muted">Stock: {soldOut ? '0' : product.stockQuantity}</span>
				</div>
			</div>
		</article>
	);
}
