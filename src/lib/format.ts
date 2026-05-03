export function formatCLP(value: number): string {
	return new Intl.NumberFormat('es-CL', {
		style: 'currency',
		currency: 'CLP',
		maximumFractionDigits: 0,
	}).format(value);
}

/** Backwards-compat: alias para no romper imports viejos en refactors parciales. */
export const formatARS = formatCLP;

export function formatDateISO(iso: string): string {
	const d = new Date(iso + (iso.includes('T') ? '' : 'T12:00:00'));
	return new Intl.DateTimeFormat('es-CL', {
		day: 'numeric',
		month: 'long',
		year: 'numeric',
	}).format(d);
}
