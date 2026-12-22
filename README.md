# Calendario-agenda digital de marca blanca

Consulta `../PROYECTO.md` para el contexto completo del producto, las reglas de arquitectura y el plan por fases.

## Desarrollo

```bash
pnpm install
pnpm dev          # servidor de desarrollo
pnpm typecheck    # tipos
pnpm test:unit    # pruebas de dominio (Vitest)
pnpm test:e2e     # pruebas de flujo (Playwright)
pnpm build        # exportación estática en out/
```

---

## Personalizar para un negocio nuevo

**No se edita ningún componente ni archivo `.tsx`.** Toda la personalización vive en dos archivos de datos y en las imágenes de `public/`. Si el archivo queda mal formado, el build falla de inmediato con el error de validación de Zod, señalando el campo exacto.

### 1. `config/business.config.json` — identidad y tema (fijo, requiere deploy)

| Campo | Qué es | Formato |
|---|---|---|
| `tenantId` | Identificador corto del negocio | minúsculas, números y guiones (ej. `casa-magnolia`) |
| `namespace` | Nombre base de la base de datos local (Dexie) | minúsculas, números y guiones; cámbialo si quieres separar los datos de una versión anterior |
| `primary` | Color de marca principal | hex de 6 dígitos, ej. `#6B4FA0` |
| `accent` | Color de acento | hex de 6 dígitos |
| `background` | Fondo en tema claro | hex de 6 dígitos |
| `ink` | Color de texto en tema claro | hex de 6 dígitos |
| `darkBackground` | Fondo en tema oscuro | hex de 6 dígitos |
| `defaultCategories` | Categorías iniciales de eventos | lista de `{ id, name, color, icon }`; `color` en hex, `icon` es el nombre de un ícono de lucide-react |

El color de texto sobre `primary` se calcula solo (contraste WCAG), no se configura.

**Ejemplo completo (cópialo y edítalo):**

```json
{
  "tenantId": "estetica-luna",
  "namespace": "agenda-regalo-v1",
  "primary": "#A1356D",
  "accent": "#2F6F5E",
  "background": "#FAF6F4",
  "ink": "#241A1F",
  "darkBackground": "#1C1317",
  "defaultCategories": [
    { "id": "personal", "name": "Personal", "color": "#A1356D", "icon": "calendar" },
    { "id": "wellbeing", "name": "Bienestar", "color": "#2F6F5E", "icon": "leaf" }
  ]
}
```

### 2. `public/content.json` — contenido del negocio (cambia seguido)

| Campo | Qué es |
|---|---|
| `name` | Nombre del negocio |
| `tagline` | Frase corta debajo del nombre |
| `coverMessage` | Mensaje de la portada del mes |
| `logo` | Ruta a un logo en `public/` (opcional; si falta, se usan las iniciales del nombre) |
| `logoMaskable` | Ruta a una variante "maskable" del logo en `public/` para PWA/Android (opcional; ver sección 3) |
| `coverImage` | Imagen de la portada del mes |
| `coverImageAlt` | Texto alternativo de esa imagen (obligatorio, para accesibilidad) |
| `links` | Redes/sitio web: `{ label, href }`, solo enlaces `https://` |
| `contact` | Barra de contacto **siempre visible** en el encabezado (opcional, cada campo opcional): `{ facebook?, instagram?, tiktok?, whatsapp?, email? }`. Si un campo falta **o está vacío (`""`)**, su ícono no se muestra; si `contact` falta por completo, la barra no aparece |
| `services` | Servicios del negocio: `{ id, name, durationMinutes?, description? }` |
| `menu` | Lista de productos/menú: `{ id, name, description?, priceLabel? }` |
| `testimonials` | Testimonios: `{ id, name, quote }` |

**Detalle de `contact`:**

| Campo | Formato |
|---|---|
| `facebook` | URL completa `https://` a la página de Facebook |
| `instagram` | URL completa `https://` al perfil de Instagram |
| `tiktok` | URL completa `https://` al perfil de TikTok |
| `whatsapp` | Solo dígitos, con lada de país, sin espacios ni símbolos (ej. `5215512345678`). Se arma automáticamente un enlace `wa.me` |
| `email` | Correo válido (ej. `hola@minegocio.com`). Se arma automáticamente un enlace `mailto:` |

**Ejemplo completo (cópialo y edítalo):**

```json
{
  "name": "Estética Luna",
  "tagline": "Un ritual de belleza, a tu ritmo",
  "coverMessage": "Regálate un momento solo para ti.",
  "logo": "/logo-estetica-luna.png",
  "coverImage": "/portada-diciembre.jpg",
  "coverImageAlt": "Velas y flores secas sobre una mesa de madera",
  "links": [
    { "label": "Instagram", "href": "https://www.instagram.com/esteticaluna" },
    { "label": "Sitio web", "href": "https://esteticaluna.example.com" }
  ],
  "contact": {
    "facebook": "https://www.facebook.com/esteticaluna",
    "instagram": "https://www.instagram.com/esteticaluna",
    "whatsapp": "5215512345678",
    "email": "hola@esteticaluna.example.com"
  },
  "services": [
    { "id": "facial", "name": "Limpieza facial", "durationMinutes": 60, "description": "Incluye exfoliación e hidratación." }
  ],
  "menu": [],
  "testimonials": [
    { "id": "t1", "name": "Mariana R.", "quote": "Siempre salgo renovada." }
  ]
}
```

### 3. `public/greetings.json` — mensajes de saludo/temporada (opcional, cambia seguido)

Lista de mensajes cortos que aparecen de forma discreta en la portada del mes (debajo del mensaje principal), en cursiva. Si el archivo está vacío (`[]`), no se muestra nada. Cada mensaje debe usar **exactamente una** de estas tres formas de aplicarse:

| Campo | Cuándo se muestra |
|---|---|
| `month` | Durante todo ese mes (número 1-12), cualquier año |
| `day` | Solo ese día del calendario cada año, formato `MM-DD` (ej. `12-25`) |
| `from` + `to` | Durante ese rango de días cada año, formato `MM-DD` (puede cruzar fin de año, ej. `from: "12-20"`, `to: "01-05"`) |

Si hay varios mensajes aplicables al mismo tiempo, gana el más específico: `day` > `from`/`to` > `month`. Los mensajes de `day`/`from`/`to` solo se evalúan mientras se está viendo el mes actual (no aparecen si navegas a un mes futuro o pasado, salvo que ese mes tenga su propio mensaje de tipo `month`).

**Ejemplo:**

```json
[
  { "id": "ano-nuevo", "month": 12, "message": "Les deseamos un cierre de año increíble. ¡Gracias por acompañarnos!" },
  { "id": "navidad", "day": "12-25", "message": "¡Feliz Navidad!" },
  { "id": "aniversario", "from": "03-10", "to": "03-17", "message": "Esta semana celebramos nuestro aniversario 🎉" }
]
```

### 4. Imágenes en `public/`

| Archivo | Uso | Tamaño/formato recomendado |
|---|---|---|
| Imagen referenciada en `content.json → coverImage` | Portada del mes | ~1248×832 (3:2), JPG/PNG/WEBP |
| Imagen referenciada en `content.json → logo` (opcional) | Logo en el encabezado y en el manifest (ícono "any") | cuadrada, mínimo 128×128, PNG con fondo transparente |
| Imagen referenciada en `content.json → logoMaskable` (opcional) | Ícono "maskable" para Android/PWA (evita que el logo se vea recortado en launchers circulares/redondeados) | 512×512 PNG, **sin transparencia**, con el logo centrado dejando ~20% de margen de seguridad alrededor |

### 5. Favicon e íconos del navegador (archivos en `app/`, no en `public/`)

Next.js solo detecta automáticamente el favicon y los íconos de instalación si viven dentro de la carpeta `app/` (no `public/`). Estos dos ya existen en el proyecto y se reemplazan **por nombre de archivo**, sin tocar código:

| Archivo | Uso | Tamaño/formato recomendado |
|---|---|---|
| `app/icon.png` | Favicon (pestaña del navegador) | PNG cuadrado, idealmente 512×512 |
| `app/apple-icon.png` | Ícono al "Agregar a inicio" en iPhone | 180×180 PNG, **sin transparencia** (iOS no la respeta bien) |

### 6. Pasos para dar de alta un negocio

1. Copia este proyecto (un deploy = un negocio = un dominio propio, por la Regla 8 de `PROYECTO.md`).
2. Edita `config/business.config.json` con el tema y categorías del nuevo negocio.
3. Edita `public/content.json` con su nombre, textos, servicios y enlaces.
4. Reemplaza en `public/` la portada, el logo y (opcional) el logo maskable con los del nuevo negocio.
5. Reemplaza en `app/` el `icon.png` y `apple-icon.png` con el favicon del nuevo negocio (mismos nombres de archivo).
6. Corre `pnpm build` y revisa que no haya errores de validación.
7. Publica en el dominio o subdominio definitivo de ese negocio.

No es necesario tocar `config/business.config.ts` (es solo el cargador que valida los dos archivos anteriores) ni ningún archivo dentro de `components/`.

### Nota: `config/studio.ts` no se edita por negocio

`config/studio.ts` guarda el link de contacto discreto que aparece en el footer ("¿Te gustó la idea? Regala un calendario digital a tus clientes…"). A diferencia de `business.config.json` y `content.json`, este archivo es fijo para **todas** las copias de la plantilla; no se reemplaza al dar de alta un negocio nuevo, salvo que decidas quitar o cambiar ese link a propósito.

### Botón "Instalar app" (PWA)

En el encabezado aparece un botón para instalar la agenda como app (sin pasar por tiendas):

- En Chrome/Edge/Android el navegador dispara el evento `beforeinstallprompt`; el botón lo captura y, al tocarlo, abre el diálogo nativo de instalación.
- En iPhone/iPad (Safari) no existe ese evento; el botón, al tocarlo, muestra una instrucción breve ("Toca Compartir y luego Agregar a pantalla de inicio").
- El botón se oculta automáticamente si la app ya está instalada (se detecta el modo `standalone`) o justo después de instalarla.
- El texto es configurable en `config/content.ts` → clave `install` (`label`, `iosHint`, `iosHintClose`); no requiere tocar ningún componente.
