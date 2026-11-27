import { ToyArt } from '@/components/toy-art'
import type { Product } from '@/data/catalog'
import { cn } from '@/lib/utils'

/** Muestra la foto real del producto si existe, si no la ilustración sticker */
export function ProductVisual({ product, className }: { product: Product; className?: string }) {
  if (product.image) {
    return (
      <img
        src={product.image}
        alt={product.name}
        loading="lazy"
        className={cn('h-full w-full object-contain drop-shadow-[0_6px_0_#151837]', className)}
      />
    )
  }
  return <ToyArt art={product.art} title={product.name} className={className} />
}
