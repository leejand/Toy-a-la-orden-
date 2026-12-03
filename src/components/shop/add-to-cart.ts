import { toast } from 'sonner'
import { cart, itemLabel, MAX_QTY } from '@/lib/cart'
import type { Product } from '@/data/catalog'

export function addToCart(product: Product, qty = 1, variant?: string) {
  const name = itemLabel(product, variant)
  const added = cart.add(product.id, qty, variant)
  if (added <= 0) {
    toast.info(`Ya tienes el máximo de ${MAX_QTY} unidades de ${name}.`, {
      description: 'Si necesitas más, escríbenos por WhatsApp.',
      action: { label: 'Ver pedido', onClick: () => cart.open() },
    })
    return
  }
  toast.success(`¡${name} va a tu caja!`, {
    description: added > 1 ? `${added} unidades agregadas a tu pedido.` : 'Lo agregamos a tu pedido.',
    action: { label: 'Ver pedido', onClick: () => cart.open() },
  })
  window.dispatchEvent(new CustomEvent('toy:cart-bump'))
}
