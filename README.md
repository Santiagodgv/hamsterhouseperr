# Hamster House Perú · Web en Astro + panel Keystatic

Web rápida (páginas estáticas) con un panel de edición en **`/keystatic`** donde el cliente cambia textos, fotos, precios y "agotado" sin tocar código.

**Páginas:** Inicio · 12 páginas de categoría (cada una con su SEO) · Contacto · 404.
**Pedidos:** carrito que envía el pedido escrito por WhatsApp (sin servidor).

## 1. Probar en tu PC
```bash
npm install
npm run dev
```
- Web: http://localhost:4321
- Panel: http://localhost:4321/keystatic (en tu PC **no pide login**; guarda en los archivos de la carpeta)

## 2. Publicar (Netlify + GitHub)
1. Crea un repositorio en GitHub y sube esta carpeta.
2. En Netlify: **Add new site → Import from Git** y elige el repo (el build ya está en `netlify.toml`).
3. En Netlify > *Site configuration > Environment variables* agrega:
   - `SITE_URL` = tu dirección final (ej. `https://hamsterhouseperu.netlify.app`)
   - `PUBLIC_KEYSTATIC_STORAGE` = `github`
   - `PUBLIC_KEYSTATIC_REPO` = `tu-usuario/nombre-del-repo`

## 3. Activar el login del cliente (una sola vez)
El login es con **GitHub**: el cliente entra con su cuenta de GitHub (gratis) y solo pueden editar las personas que tengan acceso al repositorio.
1. En tu PC crea un archivo `.env` (copia `.env.example`) con `PUBLIC_KEYSTATIC_STORAGE=github` y `PUBLIC_KEYSTATIC_REPO=tu-usuario/nombre-del-repo`.
2. `npm run dev`, abre `/keystatic` y Keystatic te guía para **crear la GitHub App**. Al terminar escribe en `.env` estas variables: `KEYSTATIC_GITHUB_CLIENT_ID`, `KEYSTATIC_GITHUB_CLIENT_SECRET`, `KEYSTATIC_SECRET` y `PUBLIC_KEYSTATIC_GITHUB_APP_SLUG`.
3. Cópialas a las variables de entorno de Netlify y vuelve a publicar.
4. En GitHub > *Settings > Developer settings > GitHub Apps > tu app*, agrega como *Callback URL* la de tu web: `https://TU-WEB/api/keystatic/github/oauth/callback`.
5. Instala la app en el repositorio y da acceso al cliente (*Settings > Collaborators*).

Alternativa sin GitHub para el cliente: **Keystatic Cloud** (`PUBLIC_KEYSTATIC_STORAGE=cloud` y `PUBLIC_KEYSTATIC_CLOUD_PROJECT`). Consulta la documentación de Keystatic para ese flujo.

## 4. Uso diario (para el cliente)
Entrar a `https://TU-WEB/keystatic`, iniciar sesión y:
- **Agregar producto:** *Productos → Create* (nombre, categoría, foto, precios).
- **Cambiar precio / peso:** abrir el producto → *Precios y presentaciones*.
- **No hay stock:** marcar **Agotado**. **Quitar:** borrar el producto.
- **Textos del inicio, contacto, envíos, WhatsApp, redes:** *Páginas* y *Ajustes*.
- **Frases de Patroclo:** *Ajustes → Patroclo*.
- Pulsar **Save**. En 1–2 minutos la web se actualiza sola.

## 5. SEO
- Cada categoría tiene su título y descripción para Google, texto de introducción y preguntas frecuentes (con datos estructurados). Edítalos en *Categorías*.
- La dirección (URL) de cada categoría se puede cambiar, pero hazlo solo al inicio: cambiarla después de publicar hace perder posición en Google.
- Se generan `sitemap-index.xml` y `robots.txt`. Envía el sitemap en Google Search Console.
- Las fotos se convierten y reducen automáticamente al publicar: se puede subir una foto grande y la web la optimiza.

## Carpetas
| Ruta | Qué es |
|---|---|
| `src/content/` | **Todo el contenido** (lo que edita el panel): productos, categorías, textos. |
| `src/assets/img/` | Fotos (las que sube el panel caen aquí). |
| `src/pages/` | Páginas: inicio, categoría, contacto, 404. |
| `src/components/`, `src/layouts/`, `src/styles/` | Diseño. |
| `src/scripts/` | Carrito de pedidos y Patroclo. |
| `public/` | Íconos, imagen para compartir (`og-image.jpg`), manifest. |
| `keystatic.config.ts` | Define qué se puede editar en el panel. |

## Qué se eliminó de la versión anterior
Google Sheets, Apps Script, el Excel, `data/*.js` de respaldo, `config.js`, la lectura/sincronización por red, el catálogo en una sola página con pestañas y la barra inferior de envíos (ahora van en *Contacto*).
 
