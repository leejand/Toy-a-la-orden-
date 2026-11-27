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
| `address`, `hours`, `instagram`, `instagramHandle`, `delivery` | Datos de contacto (los valores entre `[ ]` son de ejemplo). |

## Catálogo

Todos los juguetes están en **`src/data/catalog.ts`** (`products`). Para agregar uno, copia un objeto y cambia sus datos:

```ts
{
  id: 'p20',                       // único
  slug: 'mi-juguete',              // URL: /catalogo/mi-juguete
  name: 'Mi Juguete',
  category: 'peluches',            // peluches | construccion | aventura | tecnologia | aire-libre | mesa
  price: 59900,                    // en pesos, sin puntos
  oldPrice: 79900,                 // opcional → muestra el descuento
  ageMin: 3, ageMax: 8,
  description: '…',
  highlights: ['…', '…'],
  art: 'teddy',                    // ilustración sticker de respaldo
  bg: '#E1760A',                   // color de la tarjeta (paleta de marca)
  image: '/productos/mi-juguete.webp', // opcional: foto real en /public/productos
  badge: 'nuevo',                  // opcional: nuevo | oferta | top
  featured: true,                  // opcional: aparece en "Elegidos por Boxy" (inicio)
}
```

Si un producto no tiene `image`, se muestra una ilustración en estilo sticker (`src/components/toy-art.tsx`). Ilustraciones disponibles: `teddy`, `bunny`, `unicorn`, `rattle`, `duck`, `blocks`, `puzzle`, `xylophone`, `train`, `dino`, `rocket`, `car`, `robot`, `gamepad`, `ball`, `kite`, `bucket`, `dice`, `drum`.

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
│  ├─ catalogo.index.tsx   # catálogo con filtros en la URL (?cat=&edad=&q=&orden=)
│  ├─ catalogo.$slug.tsx   # detalle de producto
│  └─ carrito.tsx          # pedido + formulario → WhatsApp
├─ components/
│  ├─ fx/                  # Lenis, cortina de transición (TLink), marquesinas, nubes, stickers
│  ├─ home/                # secciones del home
│  ├─ layout/              # header y footer
│  ├─ shop/                # tarjetas, carrito, botones
│  └─ ui/                  # shadcn/ui
├─ config/site.ts          # datos de la tienda
├─ data/catalog.ts         # categorías y productos
├─ lib/                    # carrito, WhatsApp, esquema del checkout, gsap
└─ styles.css              # tokens de marca (Tailwind v4 @theme) y estilos sticker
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
