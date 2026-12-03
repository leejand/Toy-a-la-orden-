import { generatedProducts } from './products.generated'
import { productContent } from './product-content'

/**
 * Catálogo de Toy a la Orden.
 *
 * - Nombres, precios, orden y fotos salen de `catalogo-fuente/catalogo_productos.csv`
 *   vía `bun run catalog:import` → `products.generated.ts` (no editar a mano).
 * - Descripciones, destacados y "Elegidos por Boxy" se editan en `product-content.ts`.
 */

export const categories = [
  {
    id: 'peluches',
    name: 'Peluches y mascotas',
    short: 'Peluches',
    mascot: '/brand/pandilla/osito_miel.webp',
    mascotName: 'Osito Miel',
    color: '#E1760A',
    textDark: false,
    blurb: 'Bailan, cantan, caminan… y se dejan abrazar.',
  },
  {
    id: 'control-remoto',
    name: 'Control remoto',
    short: 'Control remoto',
    mascot: '/brand/pandilla/dino_tito.webp',
    mascotName: 'Dino Tito',
    color: '#92C918',
    textDark: true,
    blurb: 'Carros, tanques y drones para pilotos de verdad.',
  },
  {
    id: 'pistas-y-trenes',
    name: 'Pistas y trenes',
    short: 'Pistas y trenes',
    mascot: '/brand/boxy/guino.webp',
    mascotName: 'Boxy Buena onda',
    color: '#D50423',
    textDark: false,
    blurb: 'Parqueaderos, loops y trenes para armar y correr.',
  },
  {
    id: 'para-ninas',
    name: 'Para niñas',
    short: 'Para niñas',
    mascot: '/brand/boxy/enamorado.webp',
    mascotName: 'Boxy Enamorado',
    color: '#7023B8',
    textDark: false,
    blurb: 'Cocinas, maquillaje, maletas y mucha imaginación.',
  },
  {
    id: 'didacticos',
    name: 'Didácticos y juegos',
    short: 'Didácticos',
    mascot: '/brand/pandilla/bloqui.webp',
    mascotName: 'Bloqui',
    color: '#FDD501',
    textDark: true,
    blurb: 'Para aprender, pensar rápido y jugar en familia.',
  },
  {
    id: 'hidrogel',
    name: 'Armas de hidrogel',
    short: 'Hidrogel',
    mascot: '/brand/boxy/gamer.webp',
    mascotName: 'Boxy Gamer',
    color: '#023684',
    textDark: false,
    blurb: 'Lanzadores de bolitas de hidrogel para batallas al aire libre.',
  },
  {
    id: 'scooters',
    name: 'Scooters',
    short: 'Scooters',
    mascot: '/brand/boxy/celebrando.webp',
    mascotName: 'Boxy Celebrando',
    color: '#540390',
    textDark: false,
    blurb: 'Tres ruedas, luces y mucha diversión sobre ruedas.',
  },
] as const

export type CategoryId = (typeof categories)[number]['id']
export type Category = (typeof categories)[number]

/** Lo que genera `catalog:import` desde el CSV */
export type CatalogEntry = {
  id: string
  slug: string
  name: string
  category: string
  /** Posición de la categoría (1–7) */
  categoryOrder: number
  /** Posición dentro de la categoría (1 = el más económico) */
  order: number
  /** Precio en pesos colombianos */
  price: number
  /** Texto junto al precio, ej. "c/u" */
  priceNote?: string
  /** Rutas base de las fotos (sin tamaño ni extensión). La primera es la principal. */
  images: string[]
}

export type Product = Omit<CatalogEntry, 'category'> & {
  category: CategoryId
  description: string
  highlights: string[]
  oldPrice?: number
  badge?: 'nuevo' | 'oferta' | 'top'
  featured?: boolean
  /** Opciones para elegir (modelo, color…). Si existe, hay que escoger una antes de agregar. */
  variants?: { label: string; options: string[] }
  /** Palabras extra para el buscador (sinónimos) */
  keywords?: string[]
}

const categoryIds = new Set<string>(categories.map((c) => c.id))

export const products: Product[] = generatedProducts.map((entry) => {
  if (!categoryIds.has(entry.category)) throw new Error(`Categoría desconocida "${entry.category}" en ${entry.slug}`)
  const content = productContent[entry.slug]
  if (!content && import.meta.env.DEV) console.warn(`[catálogo] Falta el texto de "${entry.slug}" en product-content.ts`)
  return {
    ...entry,
    category: entry.category as CategoryId,
    description: content?.description ?? '',
    highlights: content?.highlights ?? [],
    oldPrice: content?.oldPrice,
    variants: content?.variants,
    keywords: content?.keywords,
    badge: content?.badge,
    featured: content?.featured,
  }
})

export const getProduct = (slug: string) => products.find((p) => p.slug === slug)
export const getCategory = (id: string) => categories.find((c) => c.id === id)
/** "Elegidos por Boxy": los de badge 'top' primero, luego el resto en orden del catálogo */
export const featuredProducts = products
  .filter((p) => p.featured)
  .sort((a, b) => Number(b.badge === 'top') - Number(a.badge === 'top'))

/** Orden del catálogo: categoría y luego posición (de menor a mayor precio) */
export const byCatalogOrder = (a: Product, b: Product) => a.categoryOrder - b.categoryOrder || a.order - b.order

/* ── Búsqueda ─────────────────────────────────────────────────────── */

export const normalize = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')

/** Palabras que no ayudan a encontrar un juguete */
const STOP_WORDS = new Set([
  'de', 'del', 'la', 'el', 'los', 'las', 'un', 'una', 'para', 'con', 'y', 'o', 'a', 'juguete', 'juguetes', 'regalo', 'regalos',
  // Todo el catálogo es para niños: no filtran
  'nino', 'ninos', 'nene', 'nenes', 'infantil', 'infantiles',
])

/** Cómo lo dicen los clientes → cómo aparece en el catálogo */
const SYNONYMS: Record<string, string[]> = {
  patineta: ['scooter'],
  monopatin: ['scooter'],
  carrito: ['carro'],
  carritos: ['carro'],
  auto: ['carro'],
  coche: ['carro'],
  pistola: ['hidrogel', 'pistola'],
  arma: ['hidrogel'],
  armas: ['hidrogel'],
  rifle: ['hidrogel', 'rifle'],
  bolitas: ['hidrogel'],
  perro: ['perro', 'perrito', 'jerito'],
  muneca: ['muneca', 'princess', 'casa rodante'],
  munecas: ['muneca', 'princess', 'casa rodante'],
  maquillaje: ['maquillaje', 'belleza', 'tocador'],
  doctor: ['doctor', 'doctora'],
  doctora: ['doctor', 'doctora'],
  pista: ['pista', 'parqueadero'],
  tren: ['tren'],
  computador: ['computador'],
  computadora: ['computador'],
  walkie: ['walkie'],
  dron: ['dron'],
  drone: ['dron'],
  hotwheels: ['hot wheels'],
  luz: ['luz', 'luces'],
  oso: ['oso', 'osito', 'peluche'],
  peluche: ['peluche', 'peluches'],
}

/** Texto buscable del producto: palabras normalizadas separadas por un espacio (con espacio al inicio y al final) */
const haystacks = new WeakMap<Product, string>()
function haystack(p: Product) {
  let h = haystacks.get(p)
  if (!h) {
    const cat = getCategory(p.category)
    const text = normalize([p.name, p.description, ...p.highlights, cat?.name ?? '', ...(p.keywords ?? []), ...(p.variants?.options ?? [])].join(' '))
    h = ` ${text.split(/[^a-z0-9ñ]+/).filter(Boolean).join(' ')} `
    haystacks.set(p, h)
  }
  return h
}

/** ¿Alguna palabra del texto empieza por `o`? (por prefijo: "osito" no encuentra "depósito", "moto" no encuentra "remoto") */
const hasWord = (h: string, o: string) => h.includes(` ${o}`)

/** Formas que se buscan para cada palabra: ella y sus sinónimos; el singular solo si así no aparece nada en el catálogo */
const tokenCache = new Map<string, string[]>()
function tokenOptions(t: string) {
  let options = tokenCache.get(t)
  if (!options) {
    options = [t, ...(SYNONYMS[t] ?? [])]
    const found = products.some((p) => options!.some((o) => hasWord(haystack(p), o)))
    if (!found) {
      const singular = [t.length > 4 && t.endsWith('es') ? t.slice(0, -2) : '', t.length > 3 && t.endsWith('s') ? t.slice(0, -1) : ''].filter(Boolean)
      for (const w of singular) options.push(w, ...(SYNONYMS[w] ?? []))
    }
    tokenCache.set(t, options)
  }
  return options
}

/** Busca por palabras: todas deben aparecer (con sinónimos y plurales). Sin tildes ni mayúsculas. */
export function matchesQuery(p: Product, query: string) {
  const tokens = normalize(query)
    .split(/[^a-z0-9ñ]+/)
    .filter((t) => t && !STOP_WORDS.has(t))
  // Solo palabras vacías ("de", "juguetes para niños"): no filtra
  if (tokens.length === 0) return true
  const h = haystack(p)
  return tokens.every((t) => tokenOptions(t).some((o) => hasWord(h, o)))
}

/* ── Precio ───────────────────────────────────────────────────────── */

export const priceRanges = [
  { id: 'hasta-50', label: 'Hasta $50 mil', min: 0, max: 50_000 },
  { id: '50-100', label: '$50 a $100 mil', min: 50_001, max: 100_000 },
  { id: '100-200', label: '$100 a $200 mil', min: 100_001, max: 200_000 },
  { id: 'mas-200', label: 'Más de $200 mil', min: 200_001, max: Infinity },
] as const
export type PriceRangeId = (typeof priceRanges)[number]['id']

export const matchesPrice = (p: Product, range?: string) => {
  const r = priceRanges.find((x) => x.id === range)
  return !r || (p.price >= r.min && p.price <= r.max)
}

/* ── Imágenes ─────────────────────────────────────────────────────── */

export type ImageSize = 200 | 600 | 1200
export const imageSrc = (base: string, size: ImageSize = 1200) => `${base}-${size}.webp`
export const imageSrcSet = (base: string) =>
  `${imageSrc(base, 200)} 200w, ${imageSrc(base, 600)} 600w, ${imageSrc(base, 1200)} 1200w`

const copFormatter = new Intl.NumberFormat('es-CO', {
  style: 'currency',
  currency: 'COP',
  maximumFractionDigits: 0,
})

export const formatPrice = (value: number) => copFormatter.format(value)
