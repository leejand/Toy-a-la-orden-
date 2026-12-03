// Genera versiones reducidas de las imágenes de marca para srcset (las originales se conservan intactas).
// Uso: node scripts/brand-variants.mjs   (vuelve a correrlo si cambia alguna imagen de public/brand)
import sharp from 'sharp'
import { stat } from 'node:fs/promises'

/** [ruta original, anchos a generar] → se escriben como <nombre>-<ancho>.webp junto a la original */
const jobs = [
  // Hero: lienzo de 1400×1591 que en pantalla mide como mucho 720px de ancho
  ['public/brand/logo/logo_texto.webp', [720]],
  ['public/brand/logo/peek/cabeza.webp', [720]],
  ['public/brand/logo/peek/destellos.webp', [720]],
  ['public/brand/logo/peek/manos.webp', [720]],
  // Isotipo del header / botón flotante (56px en pantalla)
  ['public/brand/logo/isotipo_boxy.webp', [168]],
  // Logo del footer (160px en pantalla)
  ['public/brand/logo/logo_color_transparente.webp', [320]],
  // Pandilla asomada junto a títulos (≤150px en la home)
  ['public/brand/pandilla/osito_miel.webp', [300]],
  ['public/brand/pandilla/dino_tito.webp', [300]],
  ['public/brand/pandilla/bloqui.webp', [300]],
]

for (const [src, widths] of jobs) {
  for (const w of widths) {
    const out = src.replace(/\.webp$/, `-${w}.webp`)
    await sharp(src).resize({ width: w, kernel: 'lanczos3' }).webp({ quality: 86, alphaQuality: 92, effort: 6, smartSubsample: true }).toFile(out)
    const [a, b] = await Promise.all([stat(src), stat(out)])
    console.log(`${out}  ${(b.size / 1024).toFixed(1)} KB (original ${(a.size / 1024).toFixed(1)} KB)`)
  }
}
