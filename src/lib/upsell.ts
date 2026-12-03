import { products, type Product } from '@/data/catalog'

/** Precio hasta el que un juguete se siente "de paso" (compra por impulso) */
const IMPULSE_PRICE = 60_000

/**
 * Sugerencias para sumar a la caja ("¿Le sumamos algo?").
 *
 * Puntúa cada juguete que no está en la caja:
 * - de la misma categoría que algo de la caja (completa el tema: más hidrogel, más cocina…) → +3
 * - barato frente a lo que ya lleva (≤ $60 mil o ≤ la mitad del precio medio) → +2
 * - destacado / top → +1 / +1
 * - mucho más caro que lo que lleva → −3
 * Solo productos sin modelo a elegir (se agregan con un toque) y máximo 2 por categoría,
 * para que siempre aparezca algo distinto. Con la caja vacía devuelve [].
 */
export function getUpsells(cartProducts: Product[], limit = 4): Product[] {
  if (cartProducts.length === 0) return []
  const inCart = new Set(cartProducts.map((p) => p.id))
  const cats = new Set<string>(cartProducts.map((p) => p.category))
  const avg = cartProducts.reduce((s, p) => s + p.price, 0) / cartProducts.length
  const cheap = Math.max(IMPULSE_PRICE, avg * 0.5)

  const scored = products
    .filter((p) => !inCart.has(p.id) && !p.variants)
    .map((p) => {
      let score = 0
      if (cats.has(p.category)) score += 3
      if (p.price <= cheap) score += 2
      if (p.featured) score += 1
      if (p.badge === 'top') score += 1
      if (p.price > avg * 1.5) score -= 3
      return { p, score }
    })
    .sort((a, b) => b.score - a.score || a.p.price - b.p.price)

  const perCategory = new Map<string, number>()
  const picks: Product[] = []
  for (const { p } of scored) {
    const n = perCategory.get(p.category) ?? 0
    if (n >= 2) continue
    perCategory.set(p.category, n + 1)
    picks.push(p)
    if (picks.length === limit) break
  }
  return picks
}
