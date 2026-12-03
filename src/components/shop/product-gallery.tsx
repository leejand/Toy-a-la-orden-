import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { prefersReducedMotion } from '@/components/fx/smooth-scroll'
import { imageSrc, imageSrcSet, type Product } from '@/data/catalog'
import { cn } from '@/lib/utils'

/** `sizes` de la foto grande (se comparte con el preload de la ficha) */
export const GALLERY_SIZES = '(min-width: 1280px) 600px, (min-width: 1024px) 46vw, 92vw'

/**
 * Galería de la ficha: foto grande en baldosa blanca + miniaturas.
 * Se cambia de foto con clic, flechas del teclado (← →) o deslizando en el celular.
 * `children` se pinta encima de la foto (mascota, etiqueta…).
 * Úsala con `key={product.id}` para que el estado se reinicie al cambiar de producto.
 */
export function ProductGallery({ product, children }: { product: Product; children?: ReactNode }) {
  const [index, setIndex] = useState(0)
  const total = product.images.length
  const strip = useRef<HTMLUListElement>(null)
  const swipe = useRef<{ x: number; y: number } | null>(null)
  const firstRender = useRef(true)

  const go = useCallback((delta: number) => setIndex((i) => (i + delta + total) % total), [total])

  // Mantiene visible la miniatura activa (solo mueve la tira, nunca la página)
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false
      return
    }
    const list = strip.current
    const thumb = list?.children[index] as HTMLElement | undefined
    if (!list || !thumb) return
    list.scrollTo({
      left: thumb.offsetLeft - list.clientWidth / 2 + thumb.clientWidth / 2,
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    })
  }, [index])

  const onKeyDown = (e: KeyboardEvent) => {
    if (total < 2) return
    if (e.key === 'ArrowRight') {
      e.preventDefault()
      go(1)
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault()
      go(-1)
    }
  }

  const onPointerDown = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') swipe.current = { x: e.clientX, y: e.clientY }
  }
  const onPointerUp = (e: PointerEvent) => {
    const start = swipe.current
    swipe.current = null
    if (!start || total < 2) return
    const dx = e.clientX - start.x
    const dy = e.clientY - start.y
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.5) go(dx < 0 ? 1 : -1)
  }

  const current = product.images[index]

  return (
    <div className="min-w-0" role="group" aria-roledescription="galería" aria-label={`Fotos de ${product.name}`} onKeyDown={onKeyDown} data-testid="gallery">
      <div
        className="relative aspect-square touch-pan-y overflow-hidden rounded-[32px] border-[3px] border-tinta bg-white shadow-[0_10px_0_0_#151837] select-none"
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onPointerCancel={() => (swipe.current = null)}
      >
        <img
          key={current}
          src={imageSrc(current, 1200)}
          srcSet={imageSrcSet(current)}
          sizes={GALLERY_SIZES}
          fetchPriority={index === 0 ? 'high' : 'auto'}
          width={1200}
          height={1200}
          alt={total > 1 ? `${product.name}, foto ${index + 1} de ${total}` : product.name}
          decoding="async"
          draggable={false}
          className="size-full object-contain animate-in fade-in duration-300 motion-reduce:animate-none"
          data-testid="gallery-main"
        />

        {total > 1 && (
          <>
            <button
              type="button"
              onClick={() => go(-1)}
              className="absolute top-1/2 left-3 grid size-11 -translate-y-1/2 place-items-center rounded-full border-[3px] border-tinta bg-white text-tinta shadow-[0_3px_0_0_#151837] transition-transform hover:-translate-x-0.5 hover:-translate-y-[calc(50%+2px)]"
              aria-label="Foto anterior"
            >
              <ChevronLeft className="size-6" />
            </button>
            <button
              type="button"
              onClick={() => go(1)}
              className="absolute top-1/2 right-3 grid size-11 -translate-y-1/2 place-items-center rounded-full border-[3px] border-tinta bg-white text-tinta shadow-[0_3px_0_0_#151837] transition-transform hover:translate-x-0.5 hover:-translate-y-[calc(50%+2px)]"
              aria-label="Foto siguiente"
            >
              <ChevronRight className="size-6" />
            </button>
            <p
              className="absolute right-4 bottom-4 rounded-full border-2 border-tinta bg-white px-3 py-0.5 text-sm font-semibold text-tinta tabular-nums"
              aria-live="polite"
              data-testid="gallery-counter"
            >
              {index + 1} / {total}
            </p>
          </>
        )}

        {children}
      </div>

      {total > 1 && (
        <ul
          ref={strip}
          className="relative mt-5 flex gap-3 overflow-x-auto px-1 pt-1 pb-3 [scrollbar-width:thin]"
          aria-label="Miniaturas"
          data-lenis-prevent-horizontal
        >
          {product.images.map((img, i) => (
            <li key={img} className="shrink-0">
              <button
                type="button"
                onClick={() => setIndex(i)}
                aria-label={`Ver foto ${i + 1} de ${total}`}
                aria-current={i === index ? 'true' : undefined}
                className={cn(
                  'block size-20 overflow-hidden rounded-2xl border-[3px] bg-white transition-[translate,border-color,box-shadow] duration-200 md:size-24',
                  i === index
                    ? 'border-amarillo shadow-[0_4px_0_0_#151837]'
                    : 'border-tinta hover:-translate-y-0.5',
                )}
                data-testid="gallery-thumb"
              >
                <img src={imageSrc(img, 200)} alt="" width={200} height={200} loading="lazy" decoding="async" className="size-full object-contain" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
