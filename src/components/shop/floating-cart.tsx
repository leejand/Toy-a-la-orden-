import { useLocation } from '@tanstack/react-router'
import { TLink } from '@/components/fx/page-transition'
import { cart, useCart } from '@/lib/cart'
import { formatPrice } from '@/data/catalog'
import { cn } from '@/lib/utils'

/**
 * Botón fijo abajo a la derecha (como el "SHOP" de la referencia):
 * lleva al catálogo o, si hay juguetes en la caja, abre el pedido.
 */
export function FloatingCart() {
  const { count, total, hydrated } = useCart()
  const { pathname } = useLocation()
  if (pathname === '/carrito') return null
  const hasItems = hydrated && count > 0

  const inner = (
    <>
      <img src="/brand/logo/isotipo_boxy.webp" alt="" className="-my-3 -ml-3 size-12 shrink-0 md:size-14" />
      <span className="flex flex-col items-start leading-none">
        <span className="font-display text-base md:text-lg">{hasItems ? `Mi pedido (${count})` : 'Ver catálogo'}</span>
        {hasItems && <span className="font-sans text-sm font-semibold opacity-80">{formatPrice(total)}</span>}
      </span>
    </>
  )

  const className = cn('btn-toy h-12 pr-5 pl-4 text-base shadow-[0_6px_0_0_#151837] md:h-14 md:pr-6 md:text-lg')

  return (
    <div
      className={cn(
        'pointer-events-none fixed right-4 bottom-4 z-40 md:right-6 md:bottom-6',
        // En la ficha móvil la barra de compra ocupa ese lugar (el carrito sigue en el header)
        pathname.startsWith('/catalogo/') && 'max-md:hidden',
      )}
    >
      <div className="pointer-events-auto">
        {hasItems ? (
          <button type="button" onClick={() => cart.open()} className={className} data-variant="rojo" data-testid="floating-cart">
            {inner}
          </button>
        ) : pathname.startsWith('/catalogo') ? null : (
          <TLink to="/catalogo" className={className} data-testid="floating-catalog">
            {inner}
          </TLink>
        )}
      </div>
    </div>
  )
}
