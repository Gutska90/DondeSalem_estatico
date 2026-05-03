import { useEffect, useRef, type RefObject } from 'react';

export const CATALOG_PAGE_SIZE_OPTIONS = [24, 48, 96] as const;

type Props = {
	page: number;
	pageSize: number;
	totalItems: number;
	onPageChange: (page: number) => void;
	onPageSizeChange: (size: number) => void;
	/** Al cambiar de página, desplaza la vista aquí (evita quedar abajo del listado). */
	scrollAnchorRef?: RefObject<HTMLElement | null>;
};

export default function CatalogPagination({
	page,
	pageSize,
	totalItems,
	onPageChange,
	onPageSizeChange,
	scrollAnchorRef,
}: Props) {
	const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
	const safePage = Math.min(Math.max(1, page), totalPages);
	const from = totalItems === 0 ? 0 : (safePage - 1) * pageSize + 1;
	const to = Math.min(safePage * pageSize, totalItems);
	const skipScrollOnMount = useRef(true);

	useEffect(() => {
		if (skipScrollOnMount.current) {
			skipScrollOnMount.current = false;
			return;
		}
		scrollAnchorRef?.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
	}, [page, scrollAnchorRef]);

	const btn =
		'min-h-10 rounded-lg border border-ds-border bg-ds-surface px-3 text-sm font-semibold text-ds-text touch-manipulation hover:bg-ds-surface-hover disabled:cursor-not-allowed disabled:opacity-40';

	return (
		<div className="flex flex-col gap-3 rounded-xl border border-ds-border/80 bg-ds-bg/40 p-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
			<p className="text-[0.8125rem] text-ds-muted sm:text-sm">
				{totalItems === 0 ? (
					'Sin resultados'
				) : (
					<>
						Mostrando{' '}
						<span className="font-semibold tabular-nums text-ds-text">{from}</span>
						{' — '}
						<span className="font-semibold tabular-nums text-ds-text">{to}</span>
						{' de '}
						<span className="font-semibold text-ds-mint">{totalItems}</span>
					</>
				)}
			</p>
			<label className="flex items-center gap-2 text-xs font-medium text-ds-muted">
				Por página
				<select
					className="min-h-10 rounded-lg border border-ds-border bg-ds-surface px-2 py-1.5 text-sm text-ds-text touch-manipulation"
					value={pageSize}
					onChange={(e) => onPageSizeChange(Number(e.target.value))}
				>
					{CATALOG_PAGE_SIZE_OPTIONS.map((n) => (
						<option key={n} value={n}>
							{n}
						</option>
					))}
				</select>
			</label>
			<nav className="flex flex-wrap items-center justify-center gap-2 sm:justify-end" aria-label="Paginación">
				<button type="button" className={btn} disabled={safePage <= 1} onClick={() => onPageChange(safePage - 1)}>
					Anterior
				</button>
				<span className="min-w-[8rem] text-center text-sm tabular-nums text-ds-muted">
					Página {safePage} / {totalPages}
				</span>
				<button
					type="button"
					className={btn}
					disabled={safePage >= totalPages}
					onClick={() => onPageChange(safePage + 1)}
				>
					Siguiente
				</button>
			</nav>
		</div>
	);
}
