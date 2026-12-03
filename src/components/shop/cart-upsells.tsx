import { Plus } from 'lucide-react'
import { TLink } from '@/components/fx/page-transition'
import { ProductVisual } from './product-visual'
import { addToCart } from './add-to-cart'
import { cart } from '@/lib/cart'
import { getUpsells } from '@/lib/upsell'
import { formatPrice, type Product } from '@/data/catalog'
import { cn } from '@/lib/utils'

/**
 * "¿Le sumamos algo?": juguetes sugeridos según lo que hay en la caja, con un botón para
 * sumarlos sin salir del pedido. `compact` es la versión del cajón (fila deslizable de 3).
 */
export function CartUpsells({ cartProducts, compact = false, className }: { cartProducts: Product[]; compact?: boolean; className?: string }) {
  const picks = getUpsells(cartProducts, compact ? 3 : 4)
  if (picks.length === 0) return null

  return (
    // @container: la grilla se decide por el ancho real de la columna (en /carrito a 1024px la lista ocupa
    // ~510px y 4 columnas no caben; a 768px ocupa todo el ancho y sí)
    <section aria-labelledby={compact ? 'upsell-title-sheet' : 'upsell-title'} data-testid="upsells" className={cn('@container', compact ? 'mt-5' : 'mt-10', className)}>
      <div className="flex items-center gap-3">
        <img src="/brand/boxy/guino.webp" alt="" className={cn('w-auto shrink-0', compact ? 'h-12' : 'h-16 md:h-20')} />
        <div>
          <h2
            id={compact ? 'upsell-title-sheet' : 'upsell-title'}
            className={cn('font-display leading-tight', compact ? 'text-xl text-morado' : 'text-3xl text-amarillo md:text-4xl')}
          >
            ¿Le sumamos algo?
          </h2>
          <p className={cn(compact ? 'text-sm text-tinta/75' : 'text-base text-white md:text-lg')}>
            Boxy los eligió para completar tu caja.
          </p>
        </div>
      </div>

      <ul
        className={cn(
          compact ? 'mt-3 grid grid-cols-3 gap-2' : 'mt-5 grid grid-cols-2 gap-3 @lg:gap-4 @xl:grid-cols-4',
        )}
        aria-label="Juguetes sugeridos"
      >
        {picks.map((p) => (
          <li
            key={p.id}
            data-testid="upsell-item"
            // En la página (fondo azul) van de vidrio; en el cajón (fondo crema) siguen blancas
            className={cn('flex min-w-0 flex-col animate-in fade-in zoom-in-95', compact ? 'sticker-card p-2' : 'glass-card p-3')}
          >
            <TLink
              to="/catalogo/$slug"
              params={{ slug: p.slug }}
              onClick={() => cart.close()}
              className="block aspect-square overflow-hidden rounded-xl border-2 border-tinta bg-white"
              aria-label={`Ver ${p.name}`}
            >
              <ProductVisual product={p} sizes={compact ? '110px' : '(min-width: 1280px) 180px, 45vw'} alt="" />
            </TLink>
            <p className={cn('mt-2 line-clamp-2 font-display leading-tight', compact ? 'min-h-8 text-sm text-morado' : 'min-h-10 text-base text-white md:text-lg')}>
              {p.name}
            </p>
            <p
              className={cn(
                'mb-auto font-display text-tinta',
                compact ? 'text-sm' : 'mt-1 w-fit -rotate-2 rounded-lg border-2 border-tinta bg-amarillo px-2 py-0.5 text-lg shadow-[0_3px_0_0_#151837]',
              )}
            >
              {formatPrice(p.price)}
            </p>
            <button
              type="button"
              onClick={() => addToCart(p)}
              className={cn('btn-toy w-full', compact ? 'mt-2 h-10 px-2 text-sm' : 'mt-3 h-11 px-3 text-base')}
              data-variant="morado"
              aria-label={`Sumar ${p.name} a mi caja`}
              data-testid="upsell-add"
            >
              <Plus className="size-4" strokeWidth={3} /> Sumar
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}
