import type { MylLine } from '../types';

/** Texto corto para badges en fichas. */
export const MYL_LINE_BADGE: Record<MylLine, string> = {
	PE: 'MyL · PE',
	PB: 'MyL · PB',
};

/** Texto largo para filtros en catálogos. */
export const MYL_LINE_FILTER: Record<MylLine, string> = {
	PE: 'PE — Producto completo',
	PB: 'PB — Premium Box',
};
