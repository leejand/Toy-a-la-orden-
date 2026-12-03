import { imageSrc, imageSrcSet, type Product } from '@/data/catalog'
import { cn } from '@/lib/utils'

/**
 * Foto principal del producto (fondo blanco y marca de agua, tal como vienen editadas).
 * `sizes` le dice al navegador qué tan grande se ve, para que elija la versión de 600 o 1200 px.
 */
export function ProductVisual({
  product,
  className,
  // Ancho real de la tarjeta: la grilla tiene max-w-7xl (4 col en xl, 3 en lg, 2 en móvil y tablet)
  sizes = '(min-width: 1280px) 290px, (min-width: 1024px) calc((100vw - 112px) / 3), calc((100vw - 44px) / 2)',
  eager = false,
  alt,
}: {
  product: Product
  className?: string
  sizes?: string
  eager?: boolean
  /** Por defecto el nombre; usa '' si el nombre ya está escrito al lado */
  alt?: string
}) {
  const base = product.images[0]
  return (
    <img
      src={imageSrc(base, 600)}
      srcSet={imageSrcSet(base)}
      sizes={sizes}
      width={1200}
      height={1200}
      alt={alt ?? product.name}
      loading={eager ? 'eager' : 'lazy'}
      fetchPriority={eager ? 'high' : 'auto'}
      decoding="async"
      className={cn('block h-full w-full object-contain', className)}
    />
  )
}
