# Publicación en hosting compartido (FTP / cPanel)

Este proyecto genera un sitio **100% estático** en la carpeta `dist/` tras ejecutar el build. En producción **no hace falta Node.js** en el servidor: solo archivos HTML, CSS, JS y assets.

## 0. V2Networks (un solo paso en tu Mac)

1. En la raíz del proyecto, tené **`.env`** con `PUBLIC_SITE_URL` = la URL final de tu sitio (**https://…**, sin barra final). Cuando el dominio aún no resuelve, podés usar la URL temporal que te dé V2Networks hasta tener DNS.
2. Ejecutá:

```bash
npm install
npm run deploy:v2
```

3. Se genera **`dondesalem-v2networks.zip`** en la raíz del repo (no se sube a Git: está en `.gitignore`).
4. En cPanel → **Administrador de archivos** → `public_html` → **Subir** el ZIP → **Extraer**. Comprobá que queden **`index.html`** y **`_astro/`** directamente en `public_html` (no dentro de otra carpeta `dist`).
5. Si el panel no trae `.htaccess` al extraer, subí **`public/htaccess-para-cpanel.txt`** y renombralo a **`.htaccess`**, o copiá el contenido de **`public/.htaccess`**.
6. **DNS:** el dominio debe tener registros A/CNAME hacia el hosting; si ves `DNS_PROBE_FINISHED_NXDOMAIN`, el problema es DNS en el registrador, no los archivos.

---

## 1. Requisitos solo en tu máquina (o CI)

- Node.js **22.12+** (según `package.json`) para desarrollo y compilación.

## 2. Configurar dominio y SEO antes del build

**Opción recomendada:** variable de entorno (una sola fuente de verdad).

1. Copiá `.env.example` a `.env` en la raíz del proyecto.
2. Definí `PUBLIC_SITE_URL=https://www.tudominio.com` (sin barra final). Astro lo usa en `site` (sitemap, canónicas) y `src/lib/site-url.ts` lo reutiliza en `storeConfig.siteUrl`.

**Opcional:** si no usás `.env`, el fallback por defecto es `https://dondesalem.cl` en `astro.config.mjs` y `site-url.ts`.

3. **`robots.txt` en producción** — al usar `npm run deploy:v2`, el script escribe **`dist/robots.txt`** con el `Sitemap:` acorde a `PUBLIC_SITE_URL` (no hace falta tocar `public/robots.txt` a mano cada vez).

El repo incluye **`public/.htaccess`** (Apache): `DirectoryIndex` y `ErrorDocument 404` hacia `/404.html`. Se copia a `dist/` al hacer build.

## 3. Build de producción

En la raíz del proyecto:

```bash
npm install
npm run build
```

Salida: carpeta **`dist/`** con `index.html`, subcarpetas por ruta, `sitemap-index.xml`, `_astro/` con JS/CSS hashed, etc. El comando `build` también actualiza **`dist/robots.txt`** según `PUBLIC_SITE_URL` (útil en **Cloudflare Pages**; ver `CLOUDFLARE.md`).

## 4. Subir al hosting (V2Networks u otro cPanel)

1. Conéctate por **FTP/SFTP** o **Administrador de archivos** de cPanel.
2. Entra al directorio web del dominio (suele ser `public_html/` o `www/`).
3. **Sube el contenido de `dist/`** (no la carpeta `dist` vacía como único archivo: el **contenido interno** debe quedar en la raíz del sitio, de modo que `index.html` esté en `public_html/index.html`).
4. Opcional: si el proveedor usa página de error personalizada, configura **404** para que apunte a `/404.html` (Astro ya genera `404.html` en la raíz de `dist/`).

## 5. Rutas y `.htaccess` (Apache)

Si las URLs con subcarpetas fallan, suele bastar con que el hosting tenga **mod_rewrite** y `DirectoryIndex index.html`. En muchos hostings compartidos funciona sin cambios.

Si necesitás forzar `index.html` en subcarpetas, tu proveedor puede indicarte reglas concretas; no es un SPA con fallback a `index.html` para rutas arbitrarias, porque **cada ruta es un HTML estático** generado en build.

## 6. HTTPS y caché

- Activá **SSL** en el panel del hosting (Let’s Encrypt suele estar disponible).
- Tras un nuevo deploy, si no ves cambios en CSS/JS, probá **hard refresh** o purgá caché del hosting/CDN si existe.

## 7. Formulario de contacto y WhatsApp

- **WhatsApp**: editá `whatsappE164` en `storeConfig` (formato internacional sin `+`).
- **Formspree / Web3Forms**: con `contactFormProvider: 'none'` el formulario web no se usa (vale para publicar solo con WA/IG). Para activarlo: `contactFormProvider: 'formspree'`, URL en `contactFormAction` o variables `PUBLIC_*` en `.env`, y `publish.contactWebForm: true` en `storeConfig`.

## 8. Desarrollo local

```bash
npm run dev
```

Vista previa del build:

```bash
npm run preview
```

---

Resumen: **definís `PUBLIC_SITE_URL` → `npm run build` → subís el contenido de `dist/` por FTP → listo.**

### Carrito y nuevos deploys

Tras cada deploy, el componente cliente sincroniza el carrito (localStorage) con el catálogo embebido en el nuevo build: precios, nombres y stock máximo se actualizan; se eliminan ítems agotados o inexistentes.
