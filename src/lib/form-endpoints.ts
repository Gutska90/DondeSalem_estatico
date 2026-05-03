/**
 * Endpoints de formularios sin backend: lee `PUBLIC_*` del `.env` en build.
 *
 * Prioridad contacto:
 * 1. PUBLIC_CONTACT_FORM_ACTION (URL completa, p. ej. Web3Forms o Formspree)
 * 2. PUBLIC_FORMSPREE_ID → https://formspree.io/f/{id}
 * 3. fallback (p. ej. storeConfig)
 */
export function resolveContactFormAction(fallback: string): string {
	const full = import.meta.env.PUBLIC_CONTACT_FORM_ACTION?.trim();
	if (full) return full;
	const id = import.meta.env.PUBLIC_FORMSPREE_ID?.trim();
	if (id && !id.includes('REEMPLAZAR')) {
		return `https://formspree.io/f/${id}`;
	}
	return fallback;
}

/**
 * Pedidos por correo:
 * 1. PUBLIC_ORDER_FORM_ACTION (URL completa)
 * 2. PUBLIC_FORMSPREE_ORDER_ID
 * 3. orderFallback de storeConfig si no está vacío
 * 4. mismo endpoint que contacto
 */
export function resolveOrderFormAction(
	orderFallback: string,
	contactResolved: string,
): string {
	const full = import.meta.env.PUBLIC_ORDER_FORM_ACTION?.trim();
	if (full) return full;
	const id = import.meta.env.PUBLIC_FORMSPREE_ORDER_ID?.trim();
	if (id && !id.includes('REEMPLAZAR')) {
		return `https://formspree.io/f/${id}`;
	}
	const o = orderFallback?.trim();
	if (o) return o;
	return contactResolved;
}

export function isFormEndpointConfigured(url: string): boolean {
	return Boolean(url?.trim() && !url.includes('REEMPLAZAR'));
}
