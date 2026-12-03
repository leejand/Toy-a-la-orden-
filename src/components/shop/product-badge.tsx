import type { Product } from '@/data/catalog'
import { cn } from '@/lib/utils'

/** Etiquetas del manual: "¡NUEVO!" banderín rojo, descuento en círculo amarillo, "TOP" morado */
export function ProductBadge({ product, className }: { product: Product; className?: string }) {
  if (!product.badge) return null
  if (product.badge === 'oferta') {
    if (!product.oldPrice || product.oldPrice <= product.price) return null
    const pct = Math.round((1 - product.price / product.oldPrice) * 100)
    return (
      <span
        className={cn(
          'z-10 grid size-16 rotate-[-10deg] place-items-center rounded-full border-[3px] border-tinta bg-amarillo font-display text-lg leading-none text-rojo shadow-[0_4px_0_0_#151837]',
          className,
        )}
      >
        -{pct}%
      </span>
    )
  }
  if (product.badge === 'nuevo') {
    return <span className={cn('tag-nuevo z-10 text-sm', className)}>¡Nuevo!</span>
  }
  return (
    <span
      className={cn(
        'z-10 rotate-[-6deg] rounded-full border-[3px] border-tinta bg-morado px-3 py-1 font-display text-sm text-amarillo shadow-[0_4px_0_0_#151837]',
        className,
      )}
    >
      ★ Top
    </span>
  )
}
