import { useEffect, useMemo, useRef, useState } from 'react';
import type { MylLine, Product, ProductType } from '../../types';
import { games } from '../../data/games';
import { categories } from '../../data/categories';
import { MYL_LINE_FILTER } from '../../lib/myl-line';
import CatalogPagination, { CATALOG_PAGE_SIZE_OPTIONS } from '../ui/CatalogPagination';
import { ProductTile } from './ProductTile';

const TYPE_LABEL: Record<ProductType, string> = {
	SEALED_TCG: 'Sellado TCG',
	SINGLE_CARD: 'Single',
	ACCESSORY: 'Accesorio',
	BOARD_GAME: 'Juego de mesa',
};

export default function ShopCatalog({ products }: { products: Product[] }) {
	const [q, setQ] = useState('');
	const [categoryId, setCategoryId] = useState<string>('');
	const [gameId, setGameId] = useState<string>('');
	const [productType, setProductType] = useState<ProductType | ''>('');
	const [mylLine, setMylLine] = useState<MylLine | ''>('');
	const [page, setPage] = useState(1);
	const [pageSize, setPageSize] = useState<number>(CATALOG_PAGE_SIZE_OPTIONS[1]);
	const listTopRef = useRef<HTMLDivElement>(null);

	useEffect(() => {
		const params = new URLSearchParams(window.location.search);
		const slug = params.get('categoria');
		if (slug) {
			const c = categories.find((x) => x.slug === slug);
			if (c) setCategoryId(c.id);
		}
	}, []);

	const filterKey = useMemo(
		() => [q, categoryId, gameId, productType, mylLine].join('|'),
		[q, categoryId, gameId, productType, mylLine],
	);

	useEffect(() => {
		setPage(1);
	}, [filterKey]);

	const mylLineOptions = useMemo(() => {
		const set = new Set<MylLine>();
		for (const p of products) {
			if (p.mylLine) set.add(p.mylLine);
		}
		return [...set].sort();
	}, [products]);

	const filtered = useMemo(() => {
		const term = q.trim().toLowerCase();
		return products.filter((p) => {
			if (!p.active) return false;
			if (
				term &&
				!p.name.toLowerCase().includes(term) &&
				!p.sku.toLowerCase().includes(term) &&
				!p.description.toLowerCase().includes(term)
			) {
				return false;
			}
			if (categoryId && p.categoryId !== categoryId) return false;
			if (gameId && p.gameId !== gameId) return false;
			if (productType && p.productType !== productType) return false;
			if (mylLine && p.mylLine !== mylLine) return false;
			return true;
		});
	}, [products, q, categoryId, gameId, productType, mylLine]);

	const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
	const pageClamped = Math.min(Math.max(1, page), totalPages);

	useEffect(() => {
		if (page !== pageClamped) setPage(pageClamped);
	}, [page, pageClamped]);

	const pageSlice = useMemo(
		() => filtered.slice((pageClamped - 1) * pageSize, pageClamped * pageSize),
		[filtered, pageClamped, pageSize],
	);

	const field =
		'min-h-11 rounded-lg border border-ds-border bg-ds-bg px-3 py-2.5 text-sm text-ds-text touch-manipulation';

	return (
		<div className="space-y-6 sm:space-y-8">
			<div className="grid gap-3 rounded-xl border border-ds-border bg-ds-surface/60 p-3 sm:gap-4 sm:rounded-2xl sm:p-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
				<label className="flex flex-col gap-1 text-xs font-medium text-ds-muted">
					Búsqueda
					<input
						className={`${field} placeholder:text-ds-muted/80`}
						placeholder="Nombre o SKU"
						value={q}
						onChange={(e) => setQ(e.target.value)}
					/>
				</label>
				<label className="flex flex-col gap-1 text-xs font-medium text-ds-muted">
					Categoría
					<select className={field}
						value={categoryId}
						onChange={(e) => setCategoryId(e.target.value)}
					>
						<option value="">Todas</option>
						{categories.map((c) => (
							<option key={c.id} value={c.id}>
								{c.name}
							</option>
						))}
					</select>
				</label>
				<label className="flex flex-col gap-1 text-xs font-medium text-ds-muted">
					Juego
					<select className={field}
						value={gameId}
						onChange={(e) => setGameId(e.target.value)}
					>
						<option value="">Todos</option>
						{games.map((g) => (
							<option key={g.id} value={g.id}>
								{g.name}
							</option>
						))}
					</select>
				</label>
				<label className="flex flex-col gap-1 text-xs font-medium text-ds-muted">
					Tipo de producto
					<select className={field}
						value={productType}
						onChange={(e) => setProductType(e.target.value as ProductType | '')}
					>
						<option value="">Todos</option>
						{(Object.keys(TYPE_LABEL) as ProductType[]).map((k) => (
							<option key={k} value={k}>
								{TYPE_LABEL[k]}
							</option>
						))}
					</select>
				</label>
				{mylLineOptions.length > 0 ? (
					<label className="flex flex-col gap-1 text-xs font-medium text-ds-muted">
						Línea MyL (sellados)
						<select className={field} value={mylLine} onChange={(e) => setMylLine(e.target.value as MylLine | '')}>
							<option value="">Todas</option>
							{mylLineOptions.map((line) => (
								<option key={line} value={line}>
									{MYL_LINE_FILTER[line]}
								</option>
							))}
						</select>
					</label>
				) : null}
			</div>

			{filtered.length === 0 ? (
				<p className="rounded-xl border border-ds-border bg-ds-surface p-6 text-center text-sm text-ds-muted sm:p-8">
					No hay resultados con esos filtros.
				</p>
			) : (
				<>
					<CatalogPagination
						page={pageClamped}
						pageSize={pageSize}
						totalItems={filtered.length}
						onPageChange={setPage}
						onPageSizeChange={(n) => {
							setPageSize(n);
							setPage(1);
						}}
						scrollAnchorRef={listTopRef}
					/>
					<div ref={listTopRef} className="scroll-mt-24" />
					<div className="grid gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
						{pageSlice.map((p) => (
							<ProductTile key={p.id} product={p} />
						))}
					</div>
					<CatalogPagination
						page={pageClamped}
						pageSize={pageSize}
						totalItems={filtered.length}
						onPageChange={setPage}
						onPageSizeChange={(n) => {
							setPageSize(n);
							setPage(1);
						}}
					/>
				</>
			)}
		</div>
	);
}
