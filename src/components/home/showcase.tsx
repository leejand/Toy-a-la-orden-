import { useRef, type CSSProperties } from 'react'
import { ArrowRight } from 'lucide-react'
import { useScrollFx } from '@/hooks/use-scroll-fx'
import { TLink } from '@/components/fx/page-transition'
import { ProductVisual } from '@/components/shop/product-visual'
import { addToCart } from '@/components/shop/add-to-cart'
import { featuredProducts, formatPrice, type Product } from '@/data/catalog'
import { cn } from '@/lib/utils'

/** Inclinación de cada juguete (como el --rotate de la referencia) */
const tilts = [-6, 5, -3, 7, -5, 4, -7, 3]

function badgeLabel(p: Product) {
  if (p.badge === 'nuevo') return 'Nuevo'
  if (p.badge === 'oferta' && p.oldPrice) return `-${Math.round((1 - p.price / p.oldPrice) * 100)}%`
  if (p.badge === 'top') return 'Top'
  return null
}

/**
 * Producto "recortado" sin tarjeta: al pasar el mouse un círculo del color del juguete
 * crece por detrás, el juguete se inclina y el botón de contorno se rellena.
 */
function ShowcaseItem({ product, index }: { product: Product; index: number }) {
  const tilt = tilts[index % tilts.length]
  const reversed = index % 2 === 1
  const badge = badgeLabel(product)
  return (
    <article
      data-reveal={(index % 4) * 0.08}
      className={cn('group flex flex-col items-center text-center', reversed ? 'md:mt-28' : 'md:mt-0')}
      style={{ '--tilt': `${tilt}deg` } as CSSProperties}
      data-testid="showcase-item"
    >
      <TLink
        to="/catalogo/$slug"
        params={{ slug: product.slug }}
        className="relative block aspect-square w-full max-w-[260px]"
        aria-label={`Ver ${product.name}`}
      >
        {/* Círculo de color: escondido, crece al hover */}
        <span
          aria-hidden
          className="absolute inset-[6%] scale-0 rounded-full transition-transform duration-500 ease-[var(--ease-bounce)] group-hover:scale-100"
          style={{ backgroundColor: product.bg === '#0070D6' ? '#FDD501' : product.bg }}
        />
        {/* Sombra suave en el piso */}
        <span aria-hidden className="absolute inset-x-[22%] bottom-[4%] h-[7%] rounded-[50%] bg-tinta/25 blur-[2px]" />
        <span
          className={cn(
            'absolute inset-[10%] block rotate-[var(--tilt)] transition-transform duration-500 ease-[var(--ease-bounce)] group-hover:scale-95',
            reversed ? 'group-hover:translate-x-[6%]' : 'group-hover:-translate-x-[6%]',
          )}
        >
          <ProductVisual product={product} />
        </span>
      </TLink>

      <div className="mt-4 flex min-h-5 items-center gap-2 text-xs font-bold tracking-[0.2em] text-amarillo uppercase">
        {badge}
      </div>
      <h3 className="mt-1 text-base leading-snug font-bold tracking-[0.06em] text-white uppercase md:text-lg">
        {product.name}
        <span aria-hidden className="mx-2 inline-block size-1.5 rounded-full bg-amarillo align-middle" />
        <span className="whitespace-nowrap">{formatPrice(product.price)}</span>
      </h3>
      <button
        type="button"
        className="btn-line mt-4 text-sm"
        onClick={() => addToCart(product)}
        aria-label={`Agregar ${product.name} al pedido`}
      >
        ¡Lo quiero!
      </button>
    </article>
  )
}

export function Showcase() {
  const ref = useRef<HTMLElement>(null)
  useScrollFx(ref)
  const items = featuredProducts.slice(0, 8)
  return (
    <section ref={ref} id="favoritos" data-boxy-pose="enamorado" data-boxy-say="¡Todos son mis favoritos!" aria-labelledby="showcase-title" className="relative px-4 pt-20 pb-24 md:px-8 md:pt-28 md:pb-32">
      <div className="mx-auto max-w-7xl">
        <div className="mb-14 flex flex-col gap-6 md:mb-10 md:flex-row md:items-end md:justify-between">
          <div>
            <p data-reveal className="text-sm font-bold tracking-[0.3em] text-amarillo uppercase">
              Los favoritos · {String(items.length).padStart(2, '0')}
            </p>
            <h2 id="showcase-title" data-reveal="0.05" className="mt-3 font-display text-5xl leading-none text-white md:text-7xl">
              Elegidos por Boxy
            </h2>
          </div>
          <div data-reveal="0.1" className="flex flex-col gap-4 md:items-end md:text-right">
            <p className="max-w-xs text-lg text-white/85">Los juguetes que más se van a casa. Toca uno y arma tu caja.</p>
            <TLink to="/catalogo" className="btn-line self-start text-sm md:self-end">
              Ver todo el catálogo <ArrowRight className="size-4" />
            </TLink>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-x-4 gap-y-14 md:gap-x-8 lg:grid-cols-4">
          {items.map((p, i) => (
            <ShowcaseItem key={p.id} product={p} index={i} />
          ))}
        </div>
      </div>
    </section>
  )
}
