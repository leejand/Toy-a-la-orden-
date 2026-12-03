import { useSyncExternalStore } from 'react'
import { products, type Product } from '@/data/catalog'

/** `variant`: modelo/color elegido (solo en productos con `variants`) */
export type CartLine = { id: string; qty: number; variant?: string }
export type CartItem = CartLine & { key: string; product: Product; lineTotal: number; label: string }

/** Una línea por producto + variante */
export const lineKey = (id: string, variant?: string) => (variant ? `${id}::${variant}` : id)
const keyOf = (l: CartLine) => lineKey(l.id, l.variant)
const makeLine = (id: string, qty: number, variant?: string): CartLine => (variant ? { id, qty, variant } : { id, qty })

/** Nombre del producto con su variante, ej. "Pulpo bailarín (Verde)" */
export const itemLabel = (product: Product, variant?: string) => (variant ? `${product.name} (${variant})` : product.name)

type CartState = { lines: CartLine[]; open: boolean; hydrated: boolean }

const STORAGE_KEY = 'toy-a-la-orden:cart:v1'
export const MAX_QTY = 20

const EMPTY: CartState = { lines: [], open: false, hydrated: false }
let state: CartState = EMPTY
const listeners = new Set<() => void>()

const productById = new Map(products.map((p) => [p.id, p]))

function sanitize(raw: unknown): CartLine[] {
  if (!Array.isArray(raw)) return []
  const seen = new Set<string>()
  const lines: CartLine[] = []
  for (const l of raw) {
    if (!l || typeof l !== 'object') continue
    const { id, qty, variant } = l as Record<string, unknown>
    if (typeof id !== 'string' || !productById.has(id)) continue
    const variants = productById.get(id)?.variants
    const v = typeof variant === 'string' && variants?.options.includes(variant) ? variant : undefined
    // Un producto con modelo/color sin uno válido (p. ej. se renombró un color) no puede pedirse así: se descarta
    if (variants && !v) continue
    const key = lineKey(id, v)
    if (seen.has(key)) continue
    const n = Math.floor(Number(qty))
    if (!Number.isFinite(n) || n < 1) continue
    seen.add(key)
    lines.push(makeLine(id, Math.min(n, MAX_QTY), v))
  }
  return lines
}

function emit() {
  for (const l of listeners) l()
}

function persist() {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state.lines))
  } catch {
    /* almacenamiento no disponible (modo privado, cuota…) */
  }
}

function set(next: Partial<CartState>, save = true) {
  state = { ...state, ...next }
  if (save && typeof window !== 'undefined') persist()
  emit()
}

function hydrate() {
  if (state.hydrated || typeof window === 'undefined') return
  let lines: CartLine[] = []
  try {
    lines = sanitize(JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? '[]'))
  } catch {
    lines = []
  }
  state = { ...state, lines, hydrated: true }
  window.addEventListener('storage', (e) => {
    if (e.key !== STORAGE_KEY) return
    try {
      set({ lines: sanitize(JSON.parse(e.newValue ?? '[]')) }, false)
    } catch {
      /* ignore */
    }
  })
}

function subscribe(listener: () => void) {
  hydrate()
  listeners.add(listener)
  // Notifica una vez tras hidratar para que la UI lea localStorage.
  queueMicrotask(listener)
  return () => listeners.delete(listener)
}

export const cart = {
  /** Agrega unidades y devuelve cuántas se agregaron realmente (respeta MAX_QTY) */
  add(id: string, qty = 1, variant?: string): number {
    const product = productById.get(id)
    if (!product) return 0
    const v = variant && product.variants?.options.includes(variant) ? variant : undefined
    const key = lineKey(id, v)
    const existing = state.lines.find((l) => keyOf(l) === key)
    const before = existing?.qty ?? 0
    const lines = existing
      ? state.lines.map((l) => (keyOf(l) === key ? { ...l, qty: Math.min(l.qty + qty, MAX_QTY) } : l))
      : [...state.lines, makeLine(id, Math.min(Math.max(1, qty), MAX_QTY), v)]
    set({ lines })
    return (lines.find((l) => keyOf(l) === key)?.qty ?? 0) - before
  },
  /** `key` = lineKey(id, variant) (para productos sin variante es el id) */
  setQty(key: string, qty: number) {
    const n = Math.floor(qty)
    if (n < 1) return cart.remove(key)
    set({ lines: state.lines.map((l) => (keyOf(l) === key ? { ...l, qty: Math.min(n, MAX_QTY) } : l)) })
  },
  remove(key: string) {
    set({ lines: state.lines.filter((l) => keyOf(l) !== key) })
  },
  clear() {
    set({ lines: [] })
  },
  open() {
    set({ open: true }, false)
  },
  close() {
    set({ open: false }, false)
  },
  setOpen(open: boolean) {
    set({ open }, false)
  },
}

export function useCartState() {
  return useSyncExternalStore(
    subscribe,
    () => state,
    () => EMPTY,
  )
}

export function deriveCart(lines: CartLine[]) {
  const items: CartItem[] = []
  for (const l of lines) {
    const product = productById.get(l.id)
    if (product) items.push({ ...l, key: keyOf(l), product, lineTotal: product.price * l.qty, label: itemLabel(product, l.variant) })
  }
  const count = items.reduce((s, i) => s + i.qty, 0)
  const total = items.reduce((s, i) => s + i.lineTotal, 0)
  return { items, count, total }
}

export function useCart() {
  const s = useCartState()
  return { ...deriveCart(s.lines), open: s.open, hydrated: s.hydrated }
}

/** Unidades de un producto en la caja (sumando todas sus variantes) */
export function useQtyInCart(id: string) {
  const s = useCartState()
  return s.lines.reduce((n, l) => (l.id === id ? n + l.qty : n), 0)
}
