import { useState, type PointerEvent } from 'react'
import { Check, ChevronLeft, ChevronRight, Images } from 'lucide-react'
import { TLink } from '@/components/fx/page-transition'
import { ProductVisual } from './product-visual'
import { ProductBadge } from './product-badge'
import { addToCart } from './add-to-cart'
import { formatPrice, getCategory, imageSrc, type Product } from '@/data/catalog'
import { useQtyInCart } from '@/lib/cart'
import { cn } from '@/lib/utils'

/** Máximo de fotos que recorre la "persiana" al pasar el mouse */
const MAX_HOVER_PHOTOS = 6

export function ProductCard({
  product,
  index = 0,
  eager = false,
  hideCategory = false,
  className,
}: {
  product: Product
  index?: number
  /** Carga la foto de inmediato (solo para la primera fila visible) */
  eager?: boolean
  /** Oculta la etiqueta de categoría (cuando ya hay una categoría filtrada) */
  hideCategory?: boolean
  className?: string
}) {
  const category = getCategory(product.category)
  const inCart = useQtyInCart(product.id)
  const photos = product.images.slice(0, MAX_HOVER_PHOTOS)
  const [photo, setPhoto] = useState(0)

  // Persiana: la foto cambia según la franja horizontal bajo el mouse (solo con mouse)
  const onPointerMove = (e: PointerEvent<HTMLElement>) => {
    if (e.pointerType !== 'mouse' || photos.length < 2) return
    if ((e.target as HTMLElement).closest('button')) return
    const rect = e.currentTarget.getBoundingClientRect()
    const i = Math.min(photos.length - 1, Math.max(0, Math.floor(((e.clientX - rect.left) / rect.width) * photos.length)))
    if (i !== photo) setPhoto(i)
  }

  // Flechas: pasan las fotos sin entrar al producto (dan la vuelta al llegar al final)
  const step = (dir: 1 | -1) => setPhoto((p) => (p + dir + photos.length) % photos.length)

  return (
    <article
      className={cn(
        // Tarjeta de vidrio (.glass-card en styles.css) con la foto en baldosa blanca adentro
        'group glass-card relative flex flex-col overflow-hidden transition-[translate] duration-500 ease-[var(--ease-bounce)] hover:-translate-y-1.5',
        'animate-in fade-in slide-in-from-bottom-6 fill-mode-both duration-700',
        className,
      )}
      style={{ animationDelay: `${Math.min(index, 12) * 45}ms` }}
      data-testid="product-card"
    >
      {/* Foto en baldosa blanca (fondo blanco y marca de agua originales) */}
      <div className="relative m-2 md:m-2.5" onPointerMove={onPointerMove} onPointerLeave={(e) => e.pointerType === 'mouse' && setPhoto(0)}>
        <TLink
          to="/catalogo/$slug"
          params={{ slug: product.slug }}
          className="relative block aspect-square overflow-hidden rounded-[18px] border-2 border-tinta bg-white shadow-[0_4px_0_0_rgba(21,24,55,0.45)]"
          tabIndex={-1}
          aria-hidden
        >
          <ProductVisual product={product} eager={eager} />
          {photo > 0 && (
            <img
              src={imageSrc(photos[photo], 600)}
              alt=""
              width={600}
              height={600}
              decoding="async"
              className="absolute inset-0 size-full bg-white object-contain"
              data-testid="card-hover-photo"
            />
          )}
          {photos.length > 1 && (
            <>
              {/* Barritas: qué foto se está viendo (al pasar el mouse o tras usar las flechas) */}
              <span
                aria-hidden
                className={cn(
                  'pointer-events-none absolute inset-x-12 bottom-3 flex gap-1 transition-opacity duration-200 group-hover:opacity-100',
                  photo > 0 ? 'opacity-100' : 'opacity-0',
                )}
              >
                {photos.map((img, i) => (
                  <span key={img} className={cn('h-1 flex-1 rounded-full', i === photo ? 'bg-tinta' : 'bg-tinta/20')} />
                ))}
              </span>
              <span
                aria-hidden
                className={cn(
                  'pointer-events-none absolute right-2 bottom-2 inline-flex items-center gap-1 rounded-full border-2 border-tinta bg-white px-1.5 py-0.5 text-xs font-bold text-tinta transition-opacity duration-200 group-hover:opacity-0',
                  photo > 0 && 'opacity-0',
                )}
              >
                <Images className="size-3.5" strokeWidth={2.5} />
                {product.images.length}
              </span>
            </>
          )}
        </TLink>
        {photos.length > 1 &&
          ([-1, 1] as const).map((dir) => {
            const Icon = dir < 0 ? ChevronLeft : ChevronRight
            return (
              <button
                key={dir}
                type="button"
                onClick={() => step(dir)}
                className={cn(
                  'absolute top-1/2 z-10 grid size-9 -translate-y-1/2 place-items-center rounded-full border-2 border-tinta bg-white text-tinta shadow-[0_3px_0_0_#151837] transition-[opacity,scale] duration-200 hover:scale-110 active:scale-95 focus-visible:opacity-100',
                  // Zona táctil de 48px sin agrandar el círculo (la foto de la tarjeta es pequeña en celular)
                  'after:absolute after:-inset-1.5 after:rounded-full',
                  '[@media(pointer:fine)]:opacity-0 [@media(pointer:fine)]:group-hover:opacity-100',
                  dir < 0 ? 'left-2' : 'right-2',
                )}
                aria-label={`${dir < 0 ? 'Foto anterior' : 'Foto siguiente'} de ${product.name}`}
                data-testid={dir < 0 ? 'card-photo-prev' : 'card-photo-next'}
              >
                <Icon className="size-5" strokeWidth={3} aria-hidden />
              </button>
            )
          })}
      </div>
      {product.badge && <ProductBadge product={product} className="absolute top-2 right-2 md:top-3 md:right-3" />}

      <div className="flex flex-1 flex-col px-3 pt-1 pb-3 md:px-4 md:pb-4">
        {!hideCategory && (
          <p className="flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.1em] text-white uppercase md:text-[13px]">
            <span aria-hidden className="size-2 shrink-0 rounded-full border border-white md:size-2.5" style={{ backgroundColor: category?.color }} />
            {category?.short}
          </p>
        )}
        <h3 className="mt-1 line-clamp-2 font-display text-[15px] leading-tight text-white [text-shadow:0_2px_0_rgb(21_24_55/0.35)] md:text-xl">
          <TLink to="/catalogo/$slug" params={{ slug: product.slug }} className="after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:ring-4 focus-visible:after:ring-inset focus-visible:after:ring-pelota">
            {product.name}
          </TLink>
        </h3>

        <div className="mt-auto pt-2 md:pt-3">
          <p className="leading-none">
            {product.oldPrice && <span className="mr-1.5 text-sm text-white line-through">{formatPrice(product.oldPrice)}</span>}
            {/* Precio en etiqueta amarilla tipo sticker */}
            <span className="inline-block -rotate-2 rounded-lg border-2 border-tinta bg-amarillo px-2 py-0.5 font-display text-base whitespace-nowrap text-tinta shadow-[0_3px_0_0_#151837] md:text-xl">
              {formatPrice(product.price)}
            </span>
            {product.priceNote && <span className="ml-1.5 text-sm font-semibold text-white">{product.priceNote}</span>}
          </p>

          {product.variants ? (
            <TLink
              to="/catalogo/$slug"
              params={{ slug: product.slug }}
              className="btn-toy relative z-10 mt-2.5 h-11 w-full px-2 text-sm whitespace-nowrap md:mt-3 md:text-[15px]"
              data-variant="blanco"
              aria-label={`Elegir ${product.variants.label.toLowerCase()} de ${product.name}`}
              data-testid="choose-variant"
            >
              {/* En tarjetas de menos de ~130px "Elegir modelo" no cabe en una línea: se deja solo "Elegir" */}
              Elegir<span className="max-[359px]:hidden"> {product.variants.label.toLowerCase()}</span>
            </TLink>
          ) : (
            <button
              type="button"
              onClick={() => addToCart(product)}
              className="btn-toy relative z-10 mt-2.5 h-11 w-full px-2 text-sm whitespace-nowrap md:mt-3 md:text-[15px]"
              data-variant={inCart ? 'morado' : undefined}
              aria-label={`Agregar ${product.name} al pedido`}
              data-testid="add-to-cart"
            >
              {inCart > 0 ? (
                <>
                  <Check className="size-4" strokeWidth={3} aria-hidden /> En tu caja · {inCart}
                </>
              ) : (
                '¡Lo quiero!'
              )}
            </button>
          )}
        </div>
      </div>
    </article>
  )
}
