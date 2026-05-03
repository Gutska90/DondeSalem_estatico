/** URL base del sitio; prioriza `PUBLIC_SITE_URL` en `.env` (build / dev). */
export const siteUrl: string = import.meta.env.PUBLIC_SITE_URL || 'https://dondesalem.cl';
