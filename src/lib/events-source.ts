import { getCollection } from 'astro:content';
import type { StoreEvent } from '../types';
import { legacySeedEvents } from '../data/events';

const DEFAULT_EVENT_IMAGE =
	'https://images.unsplash.com/photo-1511192336575-5a79af67a629?w=1200&auto=format&fit=crop&q=80';

function toStoreEvent(
	id: string,
	slug: string,
	data: {
		title: string;
		description: string;
		date: string;
		time: string;
		scheduleNote?: string;
		image?: string;
		location?: string;
		registrationCta: 'whatsapp' | 'form' | 'none';
		whatsappMessage?: string;
		formUrl?: string;
	},
): StoreEvent {
	const formUrl = data.formUrl?.trim();
	return {
		id,
		slug,
		title: data.title,
		description: data.description,
		date: data.date,
		time: data.time,
		image: data.image?.trim() || DEFAULT_EVENT_IMAGE,
		scheduleNote: data.scheduleNote?.trim() || undefined,
		location: data.location?.trim() || undefined,
		registrationCta: data.registrationCta,
		whatsappMessage: data.whatsappMessage?.trim() || undefined,
		formUrl: formUrl || undefined,
	};
}

async function getCmsEvents(): Promise<StoreEvent[]> {
	const entries = await getCollection('events', ({ data }) => data.active !== false);
	return entries
		.map((e) => {
			const slugRaw = e.data.slug?.trim() ? e.data.slug.trim() : e.slug;
			const slug = slugRaw?.trim();
			if (!slug) return null;
			return toStoreEvent(`cms:${slug}`, slug, e.data);
		})
		.filter((x): x is StoreEvent => Boolean(x));
}

/**
 * Eventos del sitio: Markdown en `src/content/events/` (Decap) + respaldo en código si lo usás.
 * Si el slug se repite, gana el CMS.
 */
export async function getAllEventsMerged(): Promise<StoreEvent[]> {
	const cms = await getCmsEvents();
	const bySlug = new Map<string, StoreEvent>();
	for (const ev of legacySeedEvents) bySlug.set(ev.slug, ev);
	for (const ev of cms) bySlug.set(ev.slug, ev);
	return [...bySlug.values()];
}

/** Fecha >= hoy (UTC). Para lo semanal, el cliente actualiza la fecha al próximo día en el admin. */
export function filterUpcomingEvents(list: StoreEvent[]): StoreEvent[] {
	const today = new Date().toISOString().slice(0, 10);
	return list.filter((e) => e.date >= today);
}
