import { useSyncExternalStore } from 'react'
import { products, type Product } from '@/data/catalog'

export type CartLine = { id: string; qty: number }
export type CartItem = CartLine & { product: Product; lineTotal: number }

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
    const { id, qty } = l as Record<string, unknown>
    if (typeof id !== 'string' || !productById.has(id) || seen.has(id)) continue
    const n = Math.floor(Number(qty))
    if (!Number.isFinite(n) || n < 1) continue
    seen.add(id)
    lines.push({ id, qty: Math.min(n, MAX_QTY) })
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
  add(id: string, qty = 1): number {
    if (!productById.has(id)) return 0
    const before = state.lines.find((l) => l.id === id)?.qty ?? 0
    const existing = state.lines.find((l) => l.id === id)
    const lines = existing
      ? state.lines.map((l) => (l.id === id ? { ...l, qty: Math.min(l.qty + qty, MAX_QTY) } : l))
      : [...state.lines, { id, qty: Math.min(Math.max(1, qty), MAX_QTY) }]
    set({ lines })
    return (lines.find((l) => l.id === id)?.qty ?? 0) - before
  },
  setQty(id: string, qty: number) {
    const n = Math.floor(qty)
    if (n < 1) return cart.remove(id)
    set({ lines: state.lines.map((l) => (l.id === id ? { ...l, qty: Math.min(n, MAX_QTY) } : l)) })
  },
  remove(id: string) {
    set({ lines: state.lines.filter((l) => l.id !== id) })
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
    if (product) items.push({ ...l, product, lineTotal: product.price * l.qty })
  }
  const count = items.reduce((s, i) => s + i.qty, 0)
  const total = items.reduce((s, i) => s + i.lineTotal, 0)
  return { items, count, total }
}

export function useCart() {
  const s = useCartState()
  return { ...deriveCart(s.lines), open: s.open, hydrated: s.hydrated }
}
