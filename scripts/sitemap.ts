/**
 * Genera public/sitemap.xml con el inicio, el catálogo y cada producto.
 * Se ejecuta con `bun scripts/sitemap.ts` (también al final de `bun run catalog:import`).
 */
import { writeFileSync } from 'node:fs'
import { products } from '../src/data/catalog'

const SITE = (process.env.VITE_SITE_URL || 'https://toyalaorden.com').replace(/\/+$/, '')
const today = new Date().toISOString().slice(0, 10)
const urls = ['/', '/catalogo', ...products.map((p) => `/catalogo/${p.slug}`)]
const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${SITE}${u}</loc><lastmod>${today}</lastmod></url>`).join('\n')}
</urlset>
`
writeFileSync(new URL('../public/sitemap.xml', import.meta.url), xml)
console.log(`sitemap.xml: ${urls.length} URLs`)
