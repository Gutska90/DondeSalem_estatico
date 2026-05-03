import { useEffect, useMemo, useRef, useState } from 'react';
import type { MylLine, SingleCard } from '../../types';
import { games } from '../../data/games';
import { MYL_LINE_FILTER } from '../../lib/myl-line';
import CatalogPagination, { CATALOG_PAGE_SIZE_OPTIONS } from '../ui/CatalogPagination';
import { SingleTile } from './SingleTile';

function uniqueSorted<T>(arr: T[], key: (x: T) => string): string[] {
	return [...new Set(arr.map(key))].filter(Boolean).sort((a, b) => a.localeCompare(b));
}

export default function SinglesCatalog({ singles }: { singles: SingleCard[] }) {
	const [q, setQ] = useState('');
	const [gameId, setGameId] = useState('');
	const [setName, setSetName] = useState('');
	const [rarity, setRarity] = useState('');
	const [condition, setCondition] = useState('');
	const [language, setLanguage] = useState('');
	const [finishType, setFinishType] = useState('');
	const [priceMin, setPriceMin] = useState<number | ''>('');
	const [priceMax, setPriceMax] = useState<number | ''>('');
	const [mylLine, setMylLine] = useState<MylLine | ''>('');
	const [page, setPage] = useState(1);
	const [pageSize, setPageSize] = useState<number>(CATALOG_PAGE_SIZE_OPTIONS[1]);
	const listTopRef = useRef<HTMLDivElement>(null);

	const filterKey = useMemo(
		() =>
			[q, gameId, setName, rarity, condition, language, finishType, priceMin, priceMax, mylLine].join('|'),
		[q, gameId, setName, rarity, condition, language, finishType, priceMin, priceMax, mylLine],
	);

	useEffect(() => {
		setPage(1);
	}, [filterKey]);

	const setNames = useMemo(() => uniqueSorted(singles, (s) => s.setName), [singles]);
	const rarities = useMemo(() => uniqueSorted(singles, (s) => s.rarity), [singles]);
	const conditions = useMemo(() => uniqueSorted(singles, (s) => s.condition), [singles]);
	const languages = useMemo(() => uniqueSorted(singles, (s) => s.language), [singles]);
	const finishes = useMemo(() => uniqueSorted(singles, (s) => s.finishType), [singles]);

	const mylLineOptions = useMemo(() => {
		const set = new Set<MylLine>();
		for (const s of singles) {
			if (s.mylLine) set.add(s.mylLine);
		}
		return [...set].sort();
	}, [singles]);

	const filtered = useMemo(() => {
		const term = q.trim().toLowerCase();
		return singles.filter((s) => {
			if (!s.active) return false;
			if (
				term &&
				!s.cardName.toLowerCase().includes(term) &&
				!s.name.toLowerCase().includes(term) &&
				!s.sku.toLowerCase().includes(term) &&
				!s.setName.toLowerCase().includes(term) &&
				!s.rarity.toLowerCase().includes(term) &&
				!s.slug.toLowerCase().includes(term)
			) {
				return false;
			}
			if (gameId && s.gameId !== gameId) return false;
			if (setName && s.setName !== setName) return false;
			if (rarity && s.rarity !== rarity) return false;
			if (condition && s.condition !== condition) return false;
			if (language && s.language !== language) return false;
			if (finishType && s.finishType !== finishType) return false;
			if (priceMin !== '' && s.price < priceMin) return false;
			if (priceMax !== '' && s.price > priceMax) return false;
			if (mylLine && s.mylLine !== mylLine) return false;
			return true;
		});
	}, [singles, q, gameId, setName, rarity, condition, language, finishType, priceMin, priceMax, mylLine]);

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
			<div className="grid gap-3 rounded-xl border border-ds-mint/20 bg-ds-surface/60 p-3 sm:gap-4 sm:rounded-2xl sm:p-4 md:grid-cols-2 lg:grid-cols-4">
				<label className="flex flex-col gap-1 text-xs font-medium text-ds-muted">
					Buscar (nombre, set, rareza, SKU)
					<input
						className={`${field} placeholder:text-ds-muted/80`}
						placeholder="Ej: horóscopo, LPE4, foil…"
						value={q}
						onChange={(e) => setQ(e.target.value)}
					/>
				</label>
				<label className="flex flex-col gap-1 text-xs font-medium text-ds-muted">
					Juego
					<select
						className={field}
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
				{mylLineOptions.length > 0 ? (
					<label className="flex flex-col gap-1 text-xs font-medium text-ds-muted">
						Línea MyL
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
				<label className="flex flex-col gap-1 text-xs font-medium text-ds-muted">
					Set
					<select
						className={field}
						value={setName}
						onChange={(e) => setSetName(e.target.value)}
					>
						<option value="">Todos</option>
						{setNames.map((sn) => (
							<option key={sn} value={sn}>
								{sn}
							</option>
						))}
					</select>
				</label>
				<label className="flex flex-col gap-1 text-xs font-medium text-ds-muted">
					Rareza
					<select
						className={field}
						value={rarity}
						onChange={(e) => setRarity(e.target.value)}
					>
						<option value="">Todas</option>
						{rarities.map((r) => (
							<option key={r} value={r}>
								{r}
							</option>
						))}
					</select>
				</label>
				<label className="flex flex-col gap-1 text-xs font-medium text-ds-muted">
					Condición
					<select
						className={field}
						value={condition}
						onChange={(e) => setCondition(e.target.value)}
					>
						<option value="">Todas</option>
						{conditions.map((c) => (
							<option key={c} value={c}>
								{c}
							</option>
						))}
					</select>
				</label>
				<label className="flex flex-col gap-1 text-xs font-medium text-ds-muted">
					Idioma
					<select
						className={field}
						value={language}
						onChange={(e) => setLanguage(e.target.value)}
					>
						<option value="">Todos</option>
						{languages.map((l) => (
							<option key={l} value={l}>
								{l}
							</option>
						))}
					</select>
				</label>
				<label className="flex flex-col gap-1 text-xs font-medium text-ds-muted">
					Acabado / foil
					<select
						className={field}
						value={finishType}
						onChange={(e) => setFinishType(e.target.value)}
					>
						<option value="">Todos</option>
						{finishes.map((f) => (
							<option key={f} value={f}>
								{f}
							</option>
						))}
					</select>
				</label>
				<label className="flex flex-col gap-1 text-xs font-medium text-ds-muted">
					Precio mínimo (CLP)
					<input
						type="number"
						min={0}
						className={field}
						placeholder="Sin mínimo"
						value={priceMin}
						onChange={(e) => {
							const v = e.target.value;
							setPriceMin(v === '' ? '' : Number(v));
						}}
					/>
				</label>
				<label className="flex flex-col gap-1 text-xs font-medium text-ds-muted">
					Precio máximo (CLP)
					<input
						type="number"
						min={0}
						className={field}
						placeholder="Sin tope"
						value={priceMax}
						onChange={(e) => {
							const v = e.target.value;
							setPriceMax(v === '' ? '' : Number(v));
						}}
					/>
				</label>
			</div>

			{filtered.length === 0 ? (
				<p className="rounded-xl border border-ds-mint/20 bg-ds-surface p-6 text-center text-sm text-ds-muted sm:p-8">
					No hay singles con esos filtros.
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
						{pageSlice.map((s) => (
							<SingleTile key={s.id} single={s} />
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
						scrollAnchorRef={listTopRef}
					/>
				</>
			)}
		</div>
	);
}
