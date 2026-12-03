# Toy a la Orden · Sitio web

Sitio web de la juguetería **Toy a la Orden** (Bogotá): landing animada con la identidad del manual de marca (Boxy y la pandilla), catálogo con filtros, carrito de compras y envío del pedido por WhatsApp.

## Stack

- **Framework:** TanStack Start (SSR con React 19)
- **Routing:** TanStack Router (file-based en `src/routes/`)
- **Build:** Vite 7.3 + Nitro 3 (preset `node-server`)
- **Estilos:** Tailwind CSS v4 + shadcn/ui
- **Forms:** React Hook Form + Zod
- **Animación:** GSAP + ScrollTrigger + Lenis (scroll suave)
- **Package manager:** Bun

## Comandos

```bash
bun install          # instalar dependencias
bun run dev          # desarrollo en http://localhost:3000
bun run build        # build de producción (.output/)
bun run start        # servir el build (PORT=3000 por defecto)
bun run typecheck    # TypeScript
bun run test:e2e     # pruebas end-to-end (Playwright)
```

> En Windows, ejecuta Playwright con Node (`npx playwright test`): Bun se cuelga al lanzar Chromium.

## Configuración rápida

Edita **`src/config/site.ts`**:

| Campo | Qué es |
| --- | --- |
| `whatsappNumber` | Número que recibe los pedidos, **solo dígitos** con indicativo (ej. `573001234567`). También se puede definir con la variable de entorno `VITE_WHATSAPP_NUMBER` (ver `.env.example`). |
| `whatsappDisplay` | Cómo se muestra el número en el pie de página. |
| `whatsappAltNumber`, `whatsappAltDisplay` | Segundo WhatsApp (solo se muestra en el pie de página). |
| `address`, `hours`, `instagram`, `instagramHandle`, `delivery` | Datos de contacto. |

## Catálogo

El catálogo real (57 productos, 7 categorías) sale del material **"Toy a la Orden - Pagina web"**:

| Qué | Dónde | Cómo se cambia |
| --- | --- | --- |
| Nombres, precios, orden y fotos | `catalogo-fuente/catalogo_productos.csv` + `catalogo-fuente/fotos/` | Edita el CSV o reemplaza fotos y corre `bun run catalog:import` |
| Descripción, destacados, "Elegidos por Boxy" y etiquetas | `src/data/product-content.ts` | A mano (la clave es el slug del producto) |
| Categorías (nombre, mascota, color) | `src/data/catalog.ts` | A mano |

```bash
bun run catalog:import   # valida el CSV, genera public/productos/<slug>/<n>-600|1200.webp y src/data/products.generated.ts
```

- `catalogo-fuente/` es el zip descomprimido (no se publica, está en `.gitignore`).
- El script es incremental: solo regenera las fotos que cambiaron. Si falta una foto o un precio está mal, se detiene y dice cuál.
- `src/data/products.generated.ts` **no se edita a mano**.
- Las fotos se muestran tal cual vienen editadas (fondo blanco y marca de agua): 600 px en tarjetas y 1200 px en la galería de la ficha.
- `featured: true` en `product-content.ts` → aparece en "Elegidos por Boxy" (se muestran 8).
- `badge`: `nuevo` | `oferta` | `top`. `oferta` solo se muestra si pones `oldPrice` (precio anterior real).
- `variants`: modelo/color a elegir, ej. `{ label: 'Color', options: ['Verde', 'Rosado'] }`. El cliente debe escoger uno; cada opción es una línea distinta del pedido y llega en el mensaje de WhatsApp.
- `keywords`: sinónimos para el buscador. Los sinónimos generales (patineta → scooter, carrito → carro…) están en `SYNONYMS` de `catalog.ts`.

**Compartir por WhatsApp:** define `VITE_SITE_URL` (dominio público) para que la vista previa del enlace muestre la foto del producto.

## Cómo funciona el pedido por WhatsApp

1. El cliente agrega juguetes (el carrito se guarda en el navegador con `localStorage`).
2. En **Mi pedido** (`/carrito`) llena sus datos (validados con Zod): nombre, teléfono, domicilio o recoger en tienda, dirección, regalo y notas.
3. Al enviar se abre `https://wa.me/<número>?text=…` con el pedido detallado y el total, listo para mandar.

También hay un “Pedir rápido por WhatsApp” en el carrito lateral y un “Preguntar por WhatsApp” en cada producto.

## Estructura

```
src/
├─ routes/                 # páginas (TanStack Router file-based)
│  ├─ __root.tsx           # documento, header, footer, carrito, transiciones
│  ├─ index.tsx            # home
│  ├─ catalogo.index.tsx   # catálogo con filtros en la URL (?cat=&q=&orden=)
│  ├─ catalogo.$slug.tsx   # detalle de producto
│  └─ carrito.tsx          # pedido + formulario → WhatsApp
├─ components/
│  ├─ fx/                  # Lenis, cortina de transición (TLink), marquesinas, nubes, stickers
│  ├─ home/                # secciones del home
│  ├─ layout/              # header y footer
│  ├─ shop/                # tarjetas, carrito, botones
│  └─ ui/                  # shadcn/ui
├─ config/site.ts          # datos de la tienda
├─ data/                  # catalog.ts (categorías + modelo), product-content.ts (textos), products.generated.ts
├─ lib/                    # carrito, WhatsApp, esquema del checkout, gsap
└─ styles.css              # tokens de marca (Tailwind v4 @theme) y estilos sticker
public/productos/          # fotos del catálogo (generadas por catalog:import)
public/brand/              # logos, Boxy, la pandilla y patrones (del kit de marca, optimizados a WebP)
```

## Animaciones (inspiradas en la referencia)

- **Intro y transición de páginas:** cortina morada con confeti y Boxy saltando (`page-transition.tsx`). Los enlaces internos usan `TLink`.
- **Hero:** letras gigantes que caen con rebote elástico y saltan al pasar el mouse; Boxy sube al frente y se va caminando al hacer scroll; nubes que cruzan sin fin; parallax con el puntero.
- **Marquesinas** que aceleran y cambian de sentido según la velocidad del scroll.
- **Fondo único Azul Pelota (#0070D6)** y secciones planas separadas por líneas finas; los productos de “Elegidos por Boxy” van recortados, sin tarjeta, con un círculo de color que crece al pasar el mouse.
- **Boxy caminante** (`fx/boxy-walker.tsx`, solo en el inicio): camina de lado a lado por la parte baja según el scroll, alterna pasos con el brazo arriba, se voltea según la dirección, salta al entrar a cada sección y, quieto, adopta la pose de la sección (`data-boxy-pose`) con un globo (`data-boxy-say`). Se oculta sobre el hero y el footer.
- **Reveals y stickers que giran con el scroll** (`use-scroll-fx.ts`, atributos `data-reveal`, `data-pop`, `data-parallax`, `data-spin`, `data-grow`).
- **Cierre:** ticket con Boxy celebrando y cintas diagonales cruzadas.
- Se respeta `prefers-reduced-motion`.

## Despliegue en Vercel

El build detecta Vercel (variable `VERCEL=1`) y genera la salida para Vercel con Nitro (`preset: 'vercel'`); en local sigue generando un servidor Node (`.output/`).

1. En [vercel.com](https://vercel.com) → **Add New… → Project** → importa el repositorio de GitHub.
2. Framework preset: **Other** (o el que detecte). Build command: `vite build` (o `bun run build`). Install command: `bun install`. Output: lo maneja Nitro (no hay que configurarlo).
3. Variables de entorno (Production y Preview):
   - `VITE_WHATSAPP_NUMBER=573143494227` (número que recibe los pedidos a domicilio)
   - `VITE_SITE_URL=https://toyalaorden.com`
4. **Deploy**.

### Dominio toyalaorden.com

1. En el proyecto de Vercel → **Settings → Domains** → agrega `toyalaorden.com` y también `www.toyalaorden.com` (elige que `www` redirija a `toyalaorden.com`, o al revés).
2. En el panel del proveedor donde compraste el dominio (DNS), crea los registros que Vercel te muestre. Normalmente:
   - `A` · host `@` · valor `76.76.21.21`
   - `CNAME` · host `www` · valor `cname.vercel-dns.com`
   Borra otros registros `A`/`CNAME` antiguos de `@` y `www` (por ejemplo, los de "parqueo" del proveedor).
   Alternativa: cambiar los *nameservers* del dominio a `ns1.vercel-dns.com` y `ns2.vercel-dns.com` (Vercel administra todo el DNS).
3. Espera a que Vercel marque el dominio como **Valid Configuration** (de minutos a unas horas). El certificado HTTPS se emite solo.

### Después de cambiar el catálogo

`bun run catalog:import` regenera los productos y `public/sitemap.xml`. Haz commit y push: Vercel despliega solo.
