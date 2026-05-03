# Cloudflare y DondeSalem

Tenés **dos formas** de usar Cloudflare. Elegí **una** (o DNS + Pages si sabés lo que hacés).

---

## Opción A — Solo DNS (dominio apunta a V2Networks)

Sirve si querés seguir hospedando los archivos en **V2** (`public_html`) y usar Cloudflare solo por **DNS**, **SSL** y **CDN**.

1. Creá cuenta en [Cloudflare](https://dash.cloudflare.com/) → **Add a Site** → `dondesalem.cl`.
2. Cloudflare te dará **dos nameservers** (ej. `xxx.ns.cloudflare.com`). En el **registrador del .cl** (donde compraste el dominio), reemplazá los NS actuales por esos **solo si** querés que Cloudflare sea la DNS maestra.
3. En Cloudflare → **DNS** → registros:
   - **Tipo A**, nombre `@` (o `dondesalem.cl`), contenido **`207.210.102.204`** (la IP de tu hosting V2; confirmala en cPanel si cambió).
   - **Tipo A** (o CNAME) para **`www`** si lo usás.
4. **SSL/TLS** → modo recomendado **Full (strict)** si en V2 tenés certificado válido; si el origen solo acepta HTTP, probá **Full** según la doc de Cloudflare (menos ideal que strict).
5. Nube naranja **proxied** para que el tráfico pase por Cloudflare; nube gris **DNS only** si el proveedor te pide no proxy.

**Importante:** no dupliques la misma zona en dos sitios sin coordinar: o delegás el dominio a Cloudflare (NS en registrador) **o** dejás los NS de V2; mezclar mal puede romper la resolución.

---

## Opción B — Cloudflare Pages (sitio desde GitHub, sin ZIP a V2)

Publica el build estático **directo desde** [tu repo](https://github.com/Gutska90/DondeSalem_estatico). Cloudflare te da una URL `*.pages.dev` y podés enlazar **`dondesalem.cl`** como dominio personalizado.

### 1. Crear el proyecto Pages

1. [Cloudflare Dashboard](https://dash.cloudflare.com/) → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.
2. Autorizá GitHub y elegí el repo **`Gutska90/DondeSalem_estatico`**.
3. Configuración de build:

| Campo | Valor |
|--------|--------|
| **Framework preset** | Astro (si aparece) o None |
| **Build command** | `npm run build` |
| **Build output directory** | `dist` |
| **Root directory** | `/` (raíz del repo) |

4. **Environment variables** (Settings → Environment variables) → **Production**:

| Nombre | Valor |
|--------|--------|
| `NODE_VERSION` | `22` |
| `PUBLIC_SITE_URL` | `https://dondesalem.cl` (sin barra final; cuando tengas `www`, usá esa URL exacta) |

5. Guardá y **Deploy**. Esperá a que termine el primer build.

### 2. Dominio personalizado

1. En el proyecto Pages → **Custom domains** → **Set up a custom domain** → `dondesalem.cl` y si aplica `www.dondesalem.cl`.
2. Cloudflare te indicará qué registro crear (CNAME a `xxx.pages.dev` o lo que muestre). Si el dominio **ya está** en la misma cuenta de Cloudflare, suele configurarse solo.
3. Si el dominio está en **otro** DNS/registrador, agregá allí el **CNAME** que indique Pages.

### 3. Coexistir con V2

Si activás **Pages** con el mismo dominio, **no** dejés el mismo `A` a V2 y Pages a la vez para el mismo hostname: un solo destino por nombre (`@` o `www`).

---

## Qué hace el repo para el build

- **`npm run build`** ejecuta Astro y luego **`scripts/patch-dist-robots.mjs`** para que `dist/robots.txt` use `PUBLIC_SITE_URL` (importante en Pages).
- **`.nvmrc`** pide Node **22** (alineado con `package.json`).

---

## Resumen

| Objetivo | Dónde vive el HTML | Cloudflare |
|----------|-------------------|--------------|
| Seguir con V2 + dominio estable | `public_html` | Opción **A** (DNS/SSL/proxy al IP de V2). |
| Publicar desde Git sin FTP | Cloudflare Pages | Opción **B** + dominio en Pages. |

La documentación oficial: [Cloudflare Pages](https://developers.cloudflare.com/pages/) y [Dominios personalizados](https://developers.cloudflare.com/pages/configuration/custom-domains/).
