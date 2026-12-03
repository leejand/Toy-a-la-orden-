import { getStore, site } from '@/config/site'
import { formatPrice } from '@/data/catalog'
import type { CartItem } from '@/lib/cart'
import type { CheckoutValues } from '@/lib/checkout-schema'

export function whatsappUrl(text: string, phone: string = site.whatsappNumber) {
  const digits = phone.replace(/\D/g, '')
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`
}

export function buildOrderMessage(items: CartItem[], total: number, customer?: CheckoutValues) {
  const lines: string[] = []
  lines.push(`¡Hola, ${site.name}! 👋 Quiero hacer este pedido:`)
  lines.push('')
  items.forEach((i, idx) => {
    lines.push(`${idx + 1}. ${i.label} × ${i.qty} — ${formatPrice(i.lineTotal)}`)
  })
  lines.push('')
  lines.push(`🧾 *Total: ${formatPrice(total)}*`)
  if (customer) {
    lines.push('')
    lines.push(`👤 Nombre: ${customer.name}`)
    if (customer.phone) lines.push(`📞 Teléfono: ${customer.phone}`)
    if (customer.delivery === 'domicilio') {
      lines.push(`🚚 Entrega: Domicilio`)
      lines.push(`📍 Dirección: ${customer.address}${customer.neighborhood ? ` (${customer.neighborhood})` : ''}`)
    } else {
      const store = getStore(customer.store)
      lines.push(store ? `🏬 Entrega: Recoger en la sede ${store.name} (${store.address})` : `🏬 Entrega: Recoger en tienda`)
    }
    if (customer.giftWrap) lines.push('🎁 Quiero que lo envuelvan para regalo')
    if (customer.notes) lines.push(`📝 Notas: ${customer.notes}`)
  }
  lines.push('')
  lines.push(
    customer?.delivery === 'recoger' ? '¿Me confirman disponibilidad y cuándo puedo pasar por él? ¡Gracias!' : '¿Me confirman disponibilidad y el valor del envío? ¡Gracias!',
  )
  return lines.join('\n')
}

/** Número que recibe el pedido: el de la sede elegida si se recoge en tienda; si no, el principal */
export function orderPhone(customer?: CheckoutValues) {
  return (customer?.delivery === 'recoger' && getStore(customer.store)?.whatsapp) || site.whatsappNumber
}

export function buildProductQuestion(name: string, price: number, url?: string) {
  return `¡Hola, ${site.name}! 👋 Me interesa el juguete *${name}* (${formatPrice(price)}). ¿Está disponible?${url ? `\n${url}` : ''}`
}

export function buildSearchQuestion(query: string) {
  return `¡Hola, ${site.name}! 👋 Estoy buscando "${query}". ¿Lo tienen o me recomiendan algo parecido?`
}

export const greetingMessage = `¡Hola, ${site.name}! 👋 Quiero información sobre sus juguetes.`
