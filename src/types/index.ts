/** Tipos de producto del catálogo general (no singles en tabla separada). */
export type ProductType = 'SEALED_TCG' | 'SINGLE_CARD' | 'ACCESSORY' | 'BOARD_GAME';

/** Línea MyL: producto completo (PE) o Premium Box / sellado PB — para sellados y singles. */
export type MylLine = 'PE' | 'PB';

export interface Category {
	id: string;
	slug: string;
	name: string;
	description?: string;
	icon?: string;
}

export interface Game {
	id: string;
	slug: string;
	name: string;
	shortName: string;
	color?: string;
}

/** Producto de tienda general (sellados MyL, accesorios). */
export interface Product {
	id: string;
	slug: string;
	name: string;
	description: string;
	price: number;
	compareAtPrice?: number;
	stockQuantity: number;
	sku: string;
	categoryId: string;
	gameId?: string;
	images: string[];
	featured: boolean;
	active: boolean;
	preorder: boolean;
	preorderReleaseDate?: string;
	productType: ProductType;
	tags?: string[];
	/** Sellados MyL: PE (producto completo) o PB (Premium Box / línea PB). */
	mylLine?: MylLine;
}

/** Carta individual (catálogo singles). */
export interface SingleCard extends Omit<Product, 'productType'> {
	productType: 'SINGLE_CARD';
	cardName: string;
	setName: string;
	cardNumber: string;
	rarity: string;
	condition: string;
	language: string;
	finishType: string;
	editionType?: string;
	artist?: string;
	gradeOrCertification?: string;
}

export interface StoreEvent {
	id: string;
	slug: string;
	title: string;
	description: string;
	date: string;
	time: string;
	image: string;
	/** Ej. «Semanal: todos los viernes 19:30» — la fecha sigue siendo la próxima sesión. */
	scheduleNote?: string;
	location?: string;
	registrationCta: 'whatsapp' | 'form' | 'none';
	formUrl?: string;
	whatsappMessage?: string;
}

export interface Banner {
	id: string;
	title: string;
	subtitle?: string;
	image: string;
	href?: string;
	gradient?: boolean;
}

export interface Promotion {
	id: string;
	title: string;
	productSlugs: string[];
	badge?: string;
}

export interface FeaturedSection {
	id: string;
	title: string;
	subtitle?: string;
	productSlugs: string[];
}

export interface PaymentLink {
	id: string;
	label: string;
	url: string;
}

/** Datos para transferencia bancaria mostrados en checkout (editar en producción). */
export interface BankTransferDetails {
	beneficiaryName: string;
	beneficiaryRut: string;
	bankName: string;
	accountType: string;
	accountNumber: string;
	/** ALIAS u otro identificador si aplica */
	alias?: string;
	/** Correo al que el cliente envía el comprobante y consultas de pago */
	notifyEmail: string;
	/** Instrucciones extra (plazo, referencia, etc.) */
	extraInstructions?: string;
}

/** Qué funciones mostrar en el sitio. Dejá en `false` hasta tener datos y servicios listos; luego `npm run build`. */
export interface SitePublishFlags {
	bankTransferInCheckout: boolean;
	orderEmailInCheckout: boolean;
	paymentLinksInCheckout: boolean;
	contactWebForm: boolean;
	contactMapEmbed: boolean;
	/** Razón social, RUT y domicilio en aviso legal / privacidad (`storeConfig.legal`). */
	legalDetailsPublished: boolean;
}

/** Datos para aviso legal / privacidad. Sustituí placeholders antes del lanzamiento formal. */
export interface LegalEntityInfo {
	businessName: string;
	taxIdRut: string;
	commercialAddress: string;
	representative?: string;
}

export interface StoreConfig {
	siteName: string;
	siteDescription: string;
	siteUrl: string;
	publish: SitePublishFlags;
	legal: LegalEntityInfo;
	/** Ruta pública del logo (p. ej. `/images/logo-dondesalem.png`) */
	logoUrl: string;
	logoAlt: string;
	whatsappE164: string;
	whatsappDisplay: string;
	/** Texto inicial al abrir WhatsApp desde enlaces de contacto general (pedidos / consultas). */
	whatsappContactMessage: string;
	instagramUrl: string;
	email: string;
	address?: string;
	mapEmbedUrl?: string;
	/** Base para Formspree/Web3Forms — sustituir en producción */
	contactFormAction: string;
	contactFormProvider: 'formspree' | 'web3forms' | 'none';
	/**
	 * Endpoint POST para recibir pedidos por correo (Formspree/Web3Forms).
	 * Si queda vacío, se usa `contactFormAction` con asunto distinto.
	 */
	orderFormAction: string;
	/** Datos de transferencia visibles para el cliente en checkout */
	bankTransfer: BankTransferDetails;
	paymentLinks: PaymentLink[];
	seo: {
		defaultTitle: string;
		defaultDescription: string;
		ogImage?: string;
	};
}

