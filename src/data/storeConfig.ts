import type { StoreConfig } from '../types';
import { isFormEndpointConfigured, resolveContactFormAction, resolveOrderFormAction } from '../lib/form-endpoints';
import { siteUrl } from '../lib/site-url';

/**
 * Checklist al pasar a producción:
 * 1. Activá en `publish` cada función que quieras mostrar (`true`) y ejecutá `npm run build`.
 * 2. Completá `legal` y revisá aviso legal / privacidad con asesor; luego `publish.legalDetailsPublished`.
 * 3. Datos reales en `bankTransfer` si usás transferencia en checkout.
 * 4. `.env`: al menos `PUBLIC_SITE_URL` (dominio real). Formspree / CDN: opcional según lo que actives.
 * 5. `mapEmbedUrl` + `publish.contactMapEmbed` si querés mapa en /contacto/.
 * 6. Decap (`public/admin/config.yml`) solo si editás contenido desde la web con GitHub.
 * 7. `npm run build` y subir **todo** el contenido de `dist/` a `public_html` (FTP).
 */
export const storeConfig: StoreConfig = {
	siteName: 'DondeSalem',
	siteDescription:
		'DondeSalem — especialistas en Mitos y Leyendas (MyL): singles, sellados PE y PB y accesorios. Ligas MyL en tienda.',
	siteUrl,
	publish: {
		bankTransferInCheckout: true,
		orderEmailInCheckout: false,
		paymentLinksInCheckout: false,
		contactWebForm: false,
		contactMapEmbed: false,
		legalDetailsPublished: false,
	},
	legal: {
		businessName: '— Completar razón social o nombre comercial —',
		taxIdRut: '— RUT —',
		commercialAddress: '— Domicilio comercial —',
	},
	logoUrl: '/images/logo-dondesalem.png',
	logoAlt: 'Donde Salem — Mitos y Leyendas (MyL)',
	whatsappE164: '56997261805',
	whatsappDisplay: '+56 9 9726 1805',
	whatsappContactMessage:
		'Hola DondeSalem, quiero consultar por un pedido o stock. ¿Me ayudan?',
	instagramUrl: 'https://instagram.com/dondesalem',
	email: 'hola@dondesalem.com',
	address: 'Chile',
	mapEmbedUrl: '',
	contactFormAction: '',
	contactFormProvider: 'none',
	/** Vacío = mismo endpoint que contacto. Podés crear un formulario aparte en Formspree solo para pedidos. */
	orderFormAction: '',
	bankTransfer: {
		beneficiaryName: 'Cristhian Sebastián Aravena Zelada',
		beneficiaryRut: '178390287',
		bankName: 'Mercado Pago',
		accountType: 'Cuenta Vista',
		accountNumber: '1007161608',
		notifyEmail: 'cristhian.aravena@gmail.com',
	},
	paymentLinks: [
		{ id: 'mp', label: 'Mercado Pago Chile', url: 'https://www.mercadopago.cl' },
	],
	seo: {
		defaultTitle: 'DondeSalem | Mitos y Leyendas (MyL), ligas y tienda',
		defaultDescription:
			'MyL PE y PB: singles, sellados y ligas en tienda (lunes, miércoles, viernes y sábado 19:00). Consultas por WhatsApp.',
	},
};

/** URL POST del formulario de contacto (`.env` o storeConfig). */
export function getContactFormAction(): string {
	return resolveContactFormAction(storeConfig.contactFormAction);
}

/** URL POST para enviar el pedido por correo (Formspree / Web3Forms). */
export function getOrderFormAction(): string {
	return resolveOrderFormAction(storeConfig.orderFormAction, getContactFormAction());
}

export function isOrderEmailConfigured(): boolean {
	return isFormEndpointConfigured(getOrderFormAction());
}

export function isContactFormConfigured(): boolean {
	return storeConfig.contactFormProvider !== 'none' && isFormEndpointConfigured(getContactFormAction());
}

/** Formulario web en /contacto/: flag + endpoint válido. */
export function isContactWebFormLive(): boolean {
	return storeConfig.publish.contactWebForm && isContactFormConfigured();
}

/** Mapa embebido: flag + URL. */
export function isContactMapLive(): boolean {
	return storeConfig.publish.contactMapEmbed && Boolean(storeConfig.mapEmbedUrl?.trim());
}

/** Enlace wa.me con mensaje prellenado (UTF-8). */
export function getWhatsappUrlWithText(text: string): string {
	return `https://wa.me/${storeConfig.whatsappE164}?text=${encodeURIComponent(text)}`;
}

/** WhatsApp para contacto / gestión de pedidos (mensaje por defecto del negocio). */
export function getWhatsappContactUrl(): string {
	return getWhatsappUrlWithText(storeConfig.whatsappContactMessage);
}

/** Abre mensaje directo en Instagram (username inferido de `instagramUrl`). */
export function getInstagramDmUrl(): string {
	try {
		const path = new URL(storeConfig.instagramUrl).pathname.replace(/^\//, '').split('/')[0];
		const user = path && path !== 'direct' ? path : 'dondesalem';
		return `https://ig.me/m/${user}`;
	} catch {
		return 'https://ig.me/m/dondesalem';
	}
}
