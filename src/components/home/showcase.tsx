import { useRef, type CSSProperties } from 'react'
import { ArrowRight } from 'lucide-react'
import { useScrollFx } from '@/hooks/use-scroll-fx'
import { TLink } from '@/components/fx/page-transition'
import { ProductVisual } from '@/components/shop/product-visual'
import { addToCart } from '@/components/shop/add-to-cart'
import { featuredProducts, formatPrice, getCategory, type Product } from '@/data/catalog'
import { Burst, Cloud, Confetti, CrownSticker, Sparkle, Squiggle, StarSticker } from '@/components/fx/decor'
import { cn } from '@/lib/utils'

/** Inclinación de cada juguete (como el --rotate de la referencia) */
const tilts = [-6, 5, -3, 7]
/** Colores del estallido detrás de cada juguete (paleta del manual, variados aunque sean de la misma categoría) */
const burstColors = ['#FF8FB1', '#92C918', '#FDD501', '#7023B8', '#E1760A', '#D50423']

function badgeLabel(p: Product) {
  if (p.badge === 'nuevo') return 'Nuevo'
  if (p.badge === 'oferta' && p.oldPrice) return `-${Math.round((1 - p.price / p.oldPrice) * 100)}%`
  if (p.badge === 'top') return 'Top'
  return null
}

/**
 * Foto del producto en baldosa blanca inclinada sobre un estallido del color de su categoría
 * (elementos del manual de marca): al pasar el mouse el estallido gira y crece, la baldosa se
 * endereza y el destello aparece. Precio en etiqueta amarilla y sello "Top" en la esquina.
 */
function ShowcaseItem({ product, index }: { product: Product; index: number }) {
  const tilt = tilts[index % tilts.length]
  const reversed = index % 2 === 1
  const badge = badgeLabel(product)
  const category = getCategory(product.category)
  const color = category?.color ?? '#FDD501'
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
        {/* Estallido del color de la categoría: siempre detrás; gira y crece al hover */}
        <span aria-hidden className="absolute -inset-[3%]" style={{ rotate: `${index * 9}deg` }}>
          <Burst
            color={burstColors[index % burstColors.length]}
            className="size-full transition-[scale,rotate] duration-700 ease-[var(--ease-bounce)] group-hover:scale-110 group-hover:rotate-[24deg]"
          />
        </span>
        {/* Destello en una esquina (alterna de lado) */}
        <Sparkle
          className={cn(
            'absolute -top-[6%] z-10 size-[22%] transition-transform duration-500 ease-[var(--ease-bounce)] group-hover:scale-125',
            reversed ? '-right-[4%] -scale-x-100 group-hover:-scale-x-125' : '-left-[4%]',
          )}
        />
        <span
          className={cn(
            'absolute inset-[9%] block rotate-[var(--tilt)] overflow-hidden rounded-[22px] border-[3px] border-tinta bg-white shadow-[0_8px_0_0_#151837] transition-transform duration-500 ease-[var(--ease-bounce)] group-hover:rotate-0 group-hover:scale-[1.03]',
            reversed ? 'group-hover:translate-x-[3%]' : 'group-hover:-translate-x-[3%]',
          )}
        >
          <ProductVisual product={product} sizes="(min-width: 1024px) 240px, 45vw" />
        </span>
        {/* Sello en la esquina */}
        {badge && (
          <span className="absolute top-[2%] right-[2%] z-10 inline-flex rotate-12 items-center gap-1 rounded-full border-[3px] border-tinta bg-rojo px-2.5 py-0.5 font-display text-xs text-white uppercase shadow-[0_3px_0_0_#151837] transition-transform duration-500 ease-[var(--ease-bounce)] group-hover:rotate-0 md:px-3 md:text-sm">
            <StarSticker className="size-3.5 md:size-4" /> {badge}
          </span>
        )}
      </TLink>

      {/* Categoría con su color */}
      <span className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-white/12 px-3 py-1 text-xs font-semibold text-white md:text-sm">
        <span aria-hidden className="size-2.5 rounded-full border border-white/70" style={{ backgroundColor: color }} />
        {category?.short}
      </span>
      {/* Tamaños fluidos: en 320px dos columnas de ~136px no alcanzan para "francotirador" ni "$ 260.000" a tamaño fijo */}
      <h3 className="mt-2 line-clamp-2 max-w-full font-display text-[clamp(1rem,4.6vw,1.125rem)] leading-tight text-white md:text-xl">{product.name}</h3>
      {/* Precio en etiqueta amarilla tipo sticker */}
      <p
        className={cn(
          'mt-2 inline-block rounded-xl border-[3px] border-tinta bg-amarillo px-3 py-0.5 font-display text-[clamp(1.1rem,5.6vw,1.375rem)] whitespace-nowrap text-tinta shadow-[0_4px_0_0_#151837] md:text-2xl',
          reversed ? 'rotate-2' : '-rotate-2',
        )}
      >
        {formatPrice(product.price)}
      </p>
      {product.variants ? (
        <TLink
          to="/catalogo/$slug"
          params={{ slug: product.slug }}
          className="btn-toy mt-4 h-11 px-5 text-[15px]"
          data-variant="glass"
          aria-label={`Elegir ${product.variants.label.toLowerCase()} de ${product.name}`}
        >
          Elegir {product.variants.label.toLowerCase()}
        </TLink>
      ) : (
        <button
          type="button"
          className="btn-toy mt-4 h-11 px-5 text-[15px]"
          data-variant="glass"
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
    <section ref={ref} id="favoritos" data-boxy-pose="enamorado" data-boxy-say="¡Todos son mis favoritos!" aria-labelledby="showcase-title" className="relative overflow-x-clip px-4 pt-20 pb-24 md:px-8 md:pt-28 md:pb-32">
      {/* Decoración del manual de marca (no interactiva) */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <Confetti className="absolute top-[1%] right-[3%] w-24 opacity-90 md:top-[2%] md:right-[30%] md:w-32" />
        <Confetti className="absolute bottom-[8%] left-[2%] w-24 rotate-90 opacity-80 md:w-36" />
        <div data-parallax="0.35" className="absolute top-[38%] -left-10 hidden w-44 opacity-90 md:block">
          <Cloud className="w-full" />
        </div>
        <div data-parallax="0.25" className="absolute top-[30%] -right-8 hidden w-36 opacity-80 lg:block">
          <Cloud className="w-full" />
        </div>
        <div data-spin="200" className="absolute top-[52%] left-[47%] hidden size-10 lg:block">
          <StarSticker className="size-full" color="#92C918" />
        </div>
        <div data-spin="-160" className="absolute right-[6%] bottom-[14%] size-9 md:size-12">
          <StarSticker className="size-full" color="#FF8FB1" />
        </div>
        <Sparkle className="absolute top-[44%] right-[30%] hidden size-12 rotate-45 lg:block" color="#FCF3E6" />
      </div>

      <div className="relative mx-auto max-w-7xl">
        <div className="mb-14 flex flex-col gap-6 md:mb-16 md:flex-row md:items-end md:justify-between">
          <div className="relative">
            <p data-reveal className="inline-block w-fit rounded-full bg-amarillo px-3 py-1 text-sm font-bold tracking-[0.2em] text-tinta uppercase">
              Los favoritos · {String(items.length).padStart(2, '0')}
            </p>
            <h2 id="showcase-title" data-reveal="0.05" className="mt-4 font-display text-5xl leading-none text-white md:text-7xl">
              Elegidos por{' '}
              <span className="relative inline-block">
                Boxy
                <span data-pop="0.3" className="absolute -top-[0.55em] left-1/2 hidden w-[0.9em] -translate-x-1/2 -rotate-6 md:block">
                  <CrownSticker className="w-full" />
                </span>
                <Squiggle className="absolute -bottom-[0.28em] left-0 h-[0.22em] w-full" />
              </span>
            </h2>
            {/* Osito Miel (de la pandilla) se asoma junto al título */}
            <img
              data-pop="0.45"
              src="/brand/pandilla/osito_miel-300.webp"
              alt=""
              width={300}
              height={312}
              loading="lazy"
              decoding="async"
              className="pointer-events-none absolute -top-6 right-0 hidden h-28 w-auto rotate-6 md:block lg:-right-36 lg:h-36"
            />
          </div>
          <div data-reveal="0.1" className="flex flex-col gap-4 md:items-end md:text-right">
            <p className="max-w-xs text-lg text-white">Los juguetes que más se van a casa. Toca uno y arma tu caja.</p>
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
