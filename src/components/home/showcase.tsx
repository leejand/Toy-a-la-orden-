import { useRef, type CSSProperties } from 'react'
import { ArrowRight } from 'lucide-react'
import { useScrollFx } from '@/hooks/use-scroll-fx'
import { TLink } from '@/components/fx/page-transition'
import { ProductVisual } from '@/components/shop/product-visual'
import { addToCart } from '@/components/shop/add-to-cart'
import { featuredProducts, formatPrice, getCategory, type Product } from '@/data/catalog'
import { cn } from '@/lib/utils'

/** Inclinación de cada juguete (como el --rotate de la referencia) */
const tilts = [-6, 5, -3, 7]

function badgeLabel(p: Product) {
  if (p.badge === 'nuevo') return 'Nuevo'
  if (p.badge === 'oferta' && p.oldPrice) return `-${Math.round((1 - p.price / p.oldPrice) * 100)}%`
  if (p.badge === 'top') return 'Top'
  return null
}

/**
 * Foto del producto en baldosa blanca inclinada: al pasar el mouse un círculo del color
 * de su categoría crece por detrás, la baldosa se endereza y el botón de contorno se rellena.
 */
function ShowcaseItem({ product, index }: { product: Product; index: number }) {
  const tilt = tilts[index % tilts.length]
  const reversed = index % 2 === 1
  const badge = badgeLabel(product)
  const color = getCategory(product.category)?.color ?? '#FDD501'
  return (
    <article
      data-reveal={(index % 4) * 0.08}
      className={cn('group flex min-w-0 flex-col items-center text-center', reversed ? 'md:mt-28' : 'md:mt-0')}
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
          className="absolute -inset-[4%] scale-0 rounded-full transition-transform duration-500 ease-[var(--ease-bounce)] group-hover:scale-100"
          style={{ backgroundColor: color }}
        />
        <span
          className={cn(
            'absolute inset-[8%] block rotate-[var(--tilt)] overflow-hidden rounded-[22px] border-[3px] border-tinta bg-white shadow-[0_8px_0_0_#151837] transition-transform duration-500 ease-[var(--ease-bounce)] group-hover:rotate-0 group-hover:scale-[1.03]',
            reversed ? 'group-hover:translate-x-[3%]' : 'group-hover:-translate-x-[3%]',
          )}
        >
          <ProductVisual product={product} sizes="(min-width: 1024px) 240px, 45vw" />
        </span>
      </TLink>

      <div className="mt-4 flex min-h-5 items-center gap-2 text-xs font-bold tracking-[0.2em] text-amarillo uppercase">
        {badge}
      </div>
      {/* Tamaños fluidos: en 320px dos columnas de ~136px no alcanzan para "francotirador" ni "$ 260.000" a tamaño fijo */}
      <h3 className="mt-1 line-clamp-2 max-w-full font-display text-[clamp(1rem,4.6vw,1.125rem)] leading-tight text-white md:text-xl">{product.name}</h3>
      <p className="mt-1 font-display text-[clamp(1.25rem,6.4vw,1.5rem)] whitespace-nowrap text-amarillo md:text-3xl">{formatPrice(product.price)}</p>
      {product.variants ? (
        <TLink
          to="/catalogo/$slug"
          params={{ slug: product.slug }}
          className="btn-toy mt-3 h-11 px-5 text-[15px]"
          aria-label={`Elegir ${product.variants.label.toLowerCase()} de ${product.name}`}
        >
          Elegir {product.variants.label.toLowerCase()}
        </TLink>
      ) : (
        <button
          type="button"
          className="btn-toy mt-3 h-11 px-5 text-[15px]"
          onClick={() => addToCart(product)}
          aria-label={`Agregar ${product.name} al pedido`}
        >
          ¡Lo quiero!
        </button>
      )}
    </article>
  )
}

export function Showcase() {
  const ref = useRef<HTMLElement>(null)
  useScrollFx(ref)
  const items = featuredProducts.slice(0, 4)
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
