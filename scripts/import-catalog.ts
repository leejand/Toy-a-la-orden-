/**
 * Importa el catálogo real desde `catalogo-fuente/` (el zip "Toy a la Orden - Pagina web" descomprimido).
 *
 * - Lee `catalogo_productos.csv` (fuente de verdad: orden, nombre, precio, fotos).
 * - Valida datos y que existan todas las fotos (respetando mayúsculas, como en el servidor).
 * - Genera versiones WebP en `public/productos/<slug>/<n>-<200|600|1200>.webp`.
 *   Es incremental por contenido (hash), así que detecta fotos reemplazadas o reordenadas,
 *   y borra las imágenes que ya no corresponden a ningún producto.
 * - Escribe `src/data/products.generated.ts`.
 *
 * Uso: bun run catalog:import
 */
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { basename, dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)))
const SRC = join(ROOT, 'catalogo-fuente')
const CSV = join(SRC, 'catalogo_productos.csv')
const OUT_IMG = join(ROOT, 'public', 'productos')
const OUT_TS = join(ROOT, 'src', 'data', 'products.generated.ts')
/** Registro de lo ya generado (hash del original + tamaño + calidad). Fuera de public/. */
const MANIFEST = join(ROOT, '.catalog-cache.json')

/** 200: miniaturas y carrito · 600: tarjetas · 1200: galería de la ficha */
const SIZES = [200, 600, 1200] as const
const QUALITY: Record<(typeof SIZES)[number], number> = { 200: 75, 600: 78, 1200: 80 }

/** categoria_orden del CSV → id de categoría en la web (src/data/catalog.ts) */
const CATEGORY_IDS: Record<string, string> = {
  '1': 'peluches',
  '2': 'control-remoto',
  '3': 'pistas-y-trenes',
  '4': 'para-ninas',
  '5': 'didacticos',
  '6': 'hidrogel',
  '7': 'scooters',
}

/** Parser CSV mínimo (RFC 4180: comillas, comillas escapadas y saltos de línea dentro de campos) */
function parseCsv(text: string): string[][] {
  const rows: string[][] = []
  let row: string[] = []
  let field = ''
  let quoted = false
  for (let i = 0; i < text.length; i++) {
    const ch = text[i]
    if (quoted) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"'
          i++
        } else quoted = false
      } else field += ch
    } else if (ch === '"') quoted = true
    else if (ch === ',') {
      row.push(field)
      field = ''
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i++
      row.push(field)
      field = ''
      if (row.some((f) => f !== '')) rows.push(row)
      row = []
    } else field += ch
  }
  row.push(field)
  if (row.some((f) => f !== '')) rows.push(row)
  return rows
}

const slugify = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')

function fail(msg: string): never {
  console.error(`\n✖ ${msg}\n`)
  process.exit(1)
}

/** existsSync en Windows ignora mayúsculas; el servidor Linux no. Comparamos el nombre exacto. */
const dirCache = new Map<string, Set<string>>()
function existsExact(file: string) {
  const dir = dirname(file)
  if (!dirCache.has(dir)) dirCache.set(dir, new Set(existsSync(dir) ? readdirSync(dir) : []))
  return dirCache.get(dir)!.has(basename(file))
}

const isInt = (s: string | undefined) => /^\d+$/.test((s ?? '').trim())

if (!existsSync(CSV)) fail(`No encuentro ${CSV}. Descomprime el zip del catálogo en catalogo-fuente/.`)

const [header, ...data] = parseCsv(readFileSync(CSV, 'utf8').replace(/^﻿/, ''))
const col = (name: string) => {
  const i = header.indexOf(name)
  if (i < 0) fail(`Falta la columna "${name}" en el CSV`)
  return i
}
const C = {
  catOrder: col('categoria_orden'),
  order: col('producto_orden'),
  name: col('nombre_web'),
  price: col('precio'),
  priceText: col('precio_texto'),
  folder: col('carpeta'),
  main: col('foto_principal'),
  extra: col('fotos_adicionales'),
  count: col('cantidad_fotos'),
  note: col('nota'),
}

type Row = {
  id: string
  slug: string
  name: string
  category: string
  categoryOrder: number
  order: number
  price: number
  priceNote?: string
  images: string[]
  sources: string[]
}

const errors: string[] = []
const seen = new Set<string>()
const rows: Row[] = []

for (const [i, r] of data.entries()) {
  const line = i + 2
  const get = (k: keyof typeof C) => (r[C[k]] ?? '').trim()
  if (r.length < header.length) errors.push(`Fila ${line}: tiene ${r.length} columnas y se esperaban ${header.length}`)
  const name = get('name')
  if (!name) {
    errors.push(`Fila ${line}: sin nombre_web`)
    continue
  }
  const category = CATEGORY_IDS[get('catOrder')]
  if (!category) errors.push(`Fila ${line} (${name}): categoria_orden "${get('catOrder')}" desconocida`)
  // Solo dígitos: "25.000" o "$25000" se rechazan en vez de leerse mal.
  if (!isInt(get('price')) || Number(get('price')) <= 0) errors.push(`Fila ${line} (${name}): precio inválido "${get('price')}" (solo dígitos, ej. 25000)`)
  if (!isInt(get('order'))) errors.push(`Fila ${line} (${name}): producto_orden inválido "${get('order')}"`)
  if (!isInt(get('count'))) errors.push(`Fila ${line} (${name}): cantidad_fotos inválida "${get('count')}"`)

  const slug = slugify(name)
  if (seen.has(slug)) errors.push(`Fila ${line} (${name}): slug repetido "${slug}"`)
  seen.add(slug)

  const files = [get('main'), ...get('extra').split('|')].map((f) => f.trim()).filter(Boolean)
  if (files.length === 0) errors.push(`Fila ${line} (${name}): sin fotos`)
  if (files.length !== Number(get('count'))) errors.push(`Fila ${line} (${name}): ${files.length} fotos listadas, cantidad_fotos dice ${get('count')}`)

  const sources = files.map((f) => join(SRC, get('folder'), f))
  for (const s of sources) if (!existsExact(s)) errors.push(`Fila ${line} (${name}): no existe ${relative(ROOT, s)} (revisa mayúsculas y tildes)`)

  const note = get('note')
  if (note && /confirmar/i.test(note)) console.warn(`⚠ ${name}: ${note}`)

  rows.push({
    id: slug,
    slug,
    name,
    category,
    categoryOrder: Number(get('catOrder')),
    order: Number(get('order')),
    price: Number(get('price')),
    priceNote: /c\/u\s*$/i.test(get('priceText')) ? 'c/u' : undefined,
    images: files.map((_, n) => `/productos/${slug}/${n + 1}`),
    sources,
  })
}

if (errors.length) fail(`El CSV tiene ${errors.length} problema(s):\n  - ${errors.join('\n  - ')}`)

rows.sort((a, b) => a.categoryOrder - b.categoryOrder || a.order - b.order)

// ── Fotos ──────────────────────────────────────────────────────────
const manifest: Record<string, string> = existsSync(MANIFEST) ? JSON.parse(readFileSync(MANIFEST, 'utf8')) : {}
const nextManifest: Record<string, string> = {}
const expected = new Set<string>()
let made = 0
let skipped = 0

for (const p of rows) {
  const dir = join(OUT_IMG, p.slug)
  mkdirSync(dir, { recursive: true })
  for (const [n, src] of p.sources.entries()) {
    const hash = createHash('sha1').update(readFileSync(src)).digest('hex')
    for (const size of SIZES) {
      const out = join(dir, `${n + 1}-${size}.webp`)
      const key = relative(OUT_IMG, out).replaceAll('\\', '/')
      const stamp = `${hash}|${size}|q${QUALITY[size]}`
      expected.add(key)
      nextManifest[key] = stamp
      if (manifest[key] === stamp && existsSync(out)) {
        skipped++
        continue
      }
      await sharp(src)
        .rotate() // respeta la orientación EXIF de fotos tomadas con celular
        .resize(size, size, { fit: 'inside', withoutEnlargement: true })
        .webp({ quality: QUALITY[size] })
        .toFile(out)
      made++
    }
  }
  process.stdout.write('.')
}

// Borra imágenes y carpetas que ya no corresponden a ningún producto
let removed = 0
for (const slugDir of readdirSync(OUT_IMG, { withFileTypes: true })) {
  const dir = join(OUT_IMG, slugDir.name)
  if (!slugDir.isDirectory()) {
    rmSync(dir)
    removed++
    continue
  }
  const files = readdirSync(dir)
  for (const f of files) {
    if (!expected.has(`${slugDir.name}/${f}`)) {
      rmSync(join(dir, f))
      removed++
    }
  }
  if (readdirSync(dir).length === 0) rmSync(dir, { recursive: true })
}
writeFileSync(MANIFEST, JSON.stringify(nextManifest, null, 0))

// ── Datos ──────────────────────────────────────────────────────────
const products = rows.map(({ sources: _s, priceNote, ...p }) => (priceNote ? { ...p, priceNote } : p))
const ts = `/**
 * ⚠️ NO EDITAR A MANO: generado por \`bun run catalog:import\` desde catalogo-fuente/catalogo_productos.csv.
 * Para cambiar precios, nombres u orden, edita el CSV y vuelve a correr el script.
 * Las descripciones y destacados están en src/data/product-content.ts.
 */
import type { CatalogEntry } from './catalog'

export const generatedProducts: CatalogEntry[] = ${JSON.stringify(products, null, 2)}
`
writeFileSync(OUT_TS, ts)

console.log(`\n✔ ${rows.length} productos · ${made} imágenes generadas · ${skipped} al día · ${removed} borradas`)
console.log(`  → ${relative(ROOT, OUT_TS)}`)
