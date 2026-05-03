# Subir el proyecto a GitHub

GitHub guarda el **código fuente**. El sitio público en **dondesalem.cl** sigue en **V2Networks** (`public_html` + DNS). Podés usar GitHub solo como respaldo y historial, o más adelante activar **GitHub Pages** (URL distinta, tipo `usuario.github.io/repo`).

## 1. Crear el repositorio vacío en GitHub

1. Entrá a [https://github.com/new](https://github.com/new).
2. **Repository name:** por ejemplo `DondeSalem_estatico` (o el nombre que quieras).
3. Dejalo **Public** o **Private** según prefieras.
4. **No** marques “Add a README”, “Add .gitignore” ni “Choose a license” (ya tenés proyecto local).
5. Creá el repositorio y copiá la URL que te muestra, por ejemplo:
   - `https://github.com/TU_USUARIO/DondeSalem_estatico.git`

## 2. En tu Mac (solo la primera vez)

En la carpeta del proyecto:

```bash
cd /Users/user/DondeSalem_estatico
git remote add origin https://github.com/TU_USUARIO/DondeSalem_estatico.git
git branch -M main
git push -u origin main
```

GitHub te pedirá iniciar sesión: usá **HTTPS + token** (Personal Access Token) o configurá **SSH**.

## 3. Qué no se sube (por diseño)

En `.gitignore` quedan fuera: `node_modules/`, `dist/`, `.env`, zips de deploy grandes, etc. Eso es correcto: el build lo generás local y subís `dondesalem-v2networks.zip` a V2.

## 4. Actualizar la web en V2 después de cambios

1. Cambios en código → `git add` / `git commit` / `git push`.
2. Sitio visible en el dominio → `npm run deploy:v2` y subir el ZIP a `public_html` (como ya hiciste).

## 5. Cloudflare (DNS o Pages)

Si querés usar **Cloudflare** para el dominio o para publicar desde GitHub sin FTP, seguí **`CLOUDFLARE.md`** en la raíz del repo.
