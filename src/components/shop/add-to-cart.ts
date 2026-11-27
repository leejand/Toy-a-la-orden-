import { toast } from 'sonner'
import { cart, MAX_QTY } from '@/lib/cart'
import type { Product } from '@/data/catalog'

export function addToCart(product: Product, qty = 1) {
  const added = cart.add(product.id, qty)
  if (added <= 0) {
    toast.info(`Ya tienes el máximo de ${MAX_QTY} unidades de ${product.name}.`, {
      description: 'Si necesitas más, escríbenos por WhatsApp.',
      action: { label: 'Ver pedido', onClick: () => cart.open() },
    })
    return
  }
  toast.success(`¡${product.name} va a tu caja!`, {
    description: added > 1 ? `${added} unidades agregadas a tu pedido.` : 'Lo agregamos a tu pedido.',
    action: { label: 'Ver pedido', onClick: () => cart.open() },
  })
  window.dispatchEvent(new CustomEvent('toy:cart-bump'))
}
