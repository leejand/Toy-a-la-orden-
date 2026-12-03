import { useEffect, useState, type RefObject } from 'react'
import { formatPrice, imageSrc, type Product } from '@/data/catalog'
import { cn } from '@/lib/utils'

/**
 * Barra fija de compra (solo móvil): aparece cuando el bloque principal de compra
 * no está en pantalla, para tener "¡Lo quiero!" siempre a mano.
 */
export function MobileBuyBar({
  product,
  target,
  variant,
  onAdd,
}: {
  product: Product
  target: RefObject<HTMLElement | null>
  variant?: string
  onAdd: () => void
}) {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const el = target.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    const io = new IntersectionObserver(([entry]) => setVisible(!entry.isIntersecting), { rootMargin: '0px 0px -40px 0px' })
    io.observe(el)
    return () => io.disconnect()
  }, [target])

  const needsChoice = !!product.variants && !variant

  return (
    <div
      className={cn(
        'fixed inset-x-0 bottom-0 z-40 border-t-[3px] border-tinta bg-crema pt-2.5 pr-[max(0.75rem,env(safe-area-inset-right))] pb-[calc(0.625rem+env(safe-area-inset-bottom))] pl-[max(0.75rem,env(safe-area-inset-left))] text-tinta transition-transform duration-300 ease-[var(--ease-out-expo)] md:hidden',
        visible ? 'translate-y-0' : 'pointer-events-none translate-y-full',
      )}
      aria-hidden={!visible}
      data-testid="buy-bar"
    >
      <div className="flex items-center gap-3">
        <img
          src={imageSrc(product.images[0], 200)}
          alt=""
          width={200}
          height={200}
          className="size-12 shrink-0 rounded-xl border-2 border-tinta bg-white object-contain"
        />
        <div className="min-w-0 flex-1 leading-tight">
          <p className="truncate text-sm font-semibold">{variant ? `${product.name} · ${variant}` : product.name}</p>
          <p className="font-display text-lg">
            {formatPrice(product.price)}
            {product.priceNote && <span className="ml-1 font-sans text-sm font-semibold text-tinta/75">{product.priceNote}</span>}
          </p>
        </div>
        <button
          type="button"
          onClick={onAdd}
          tabIndex={visible ? 0 : -1}
          className="btn-toy h-12 shrink-0 px-4 text-base"
          data-testid="buy-bar-add"
        >
          {needsChoice ? `Elegir ${product.variants!.label.toLowerCase()}` : '¡Lo quiero!'}
        </button>
      </div>
    </div>
  )
}
