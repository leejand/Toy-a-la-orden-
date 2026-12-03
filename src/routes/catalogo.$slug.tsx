import { useEffect, useRef, useState } from 'react'
import { createFileRoute, notFound } from '@tanstack/react-router'
import { ChevronRight, Gift, Share2, Store, Truck } from 'lucide-react'
import { gsap } from '@/lib/gsap'
import { TLink, onIntroDone } from '@/components/fx/page-transition'
import { prefersReducedMotion } from '@/components/fx/smooth-scroll'
import { StarSticker } from '@/components/fx/decor'
import { GALLERY_SIZES, ProductGallery } from '@/components/shop/product-gallery'
import { ProductBadge } from '@/components/shop/product-badge'
import { ProductCard } from '@/components/shop/product-card'
import { QtyStepper } from '@/components/shop/qty-stepper'
import { WhatsAppIcon } from '@/components/shop/whatsapp-icon'
import { addToCart } from '@/components/shop/add-to-cart'
import { useScrollFx } from '@/hooks/use-scroll-fx'
import { VariantPicker } from '@/components/shop/variant-picker'
import { MobileBuyBar } from '@/components/shop/mobile-buy-bar'
import {
  byCatalogOrder,
  featuredProducts,
  formatPrice,
  getCategory,
  getProduct,
  imageSrc,
  imageSrcSet,
  products,
  type Product,
} from '@/data/catalog'
import { itemLabel } from '@/lib/cart'
import { cn } from '@/lib/utils'
import { buildProductQuestion, whatsappUrl } from '@/lib/whatsapp'
import { absoluteUrl, site } from '@/config/site'

export const Route = createFileRoute('/catalogo/$slug')({
  loader: ({ params }) => {
    const product = getProduct(params.slug)
    if (!product) throw notFound()
    return { product }
  },
  head: ({ loaderData }) => ({
    meta: loaderData
      ? [
          { title: `${loaderData.product.name} · ${site.name}` },
          { name: 'description', content: loaderData.product.description },
          { property: 'og:title', content: `${loaderData.product.name} · ${formatPrice(loaderData.product.price)}` },
          { property: 'og:description', content: loaderData.product.description },
          { property: 'og:image', content: absoluteUrl(imageSrc(loaderData.product.images[0], 1200)) },
        ]
      : [],
    // La foto principal es el LCP de la ficha: se pide antes que el JS
    links: loaderData
      ? [
          {
            rel: 'preload',
            as: 'image',
            href: imageSrc(loaderData.product.images[0], 1200),
            imageSrcSet: imageSrcSet(loaderData.product.images[0]),
            imageSizes: GALLERY_SIZES,
            fetchPriority: 'high',
          },
        ]
      : [],
  }),
  component: ProductPage,
})

function ProductPage() {
  const { product } = Route.useLoaderData()
  // La ruta no se vuelve a montar al pasar de un producto a otro: el key reinicia cantidad, variante y galería
  return <ProductDetail key={product.id} product={product} />
}

function ProductDetail({ product }: { product: Product }) {
  const category = getCategory(product.category)
  const [qty, setQty] = useState(1)
  const [variant, setVariant] = useState<string>()
  const [variantError, setVariantError] = useState(false)
  const visual = useRef<HTMLDivElement>(null)
  const page = useRef<HTMLDivElement>(null)
  const buyBox = useRef<HTMLDivElement>(null)
  const picker = useRef<HTMLDivElement>(null)
  useScrollFx(page, [product.id])

  useEffect(() => {
    const el = visual.current
    if (!el || prefersReducedMotion()) return
    const ctx = gsap.context(() => {
      gsap.set('[data-pd-art]', { y: 40, scale: 0.94, autoAlpha: 0 })
      gsap.set('[data-pd-mascot]', { yPercent: 100 })
    }, el)
    const off = onIntroDone(() =>
      ctx.add(() => {
        gsap.to('[data-pd-art]', { y: 0, scale: 1, autoAlpha: 1, duration: 0.9, ease: 'back.out(1.4)', delay: 0.1 })
        gsap.to('[data-pd-mascot]', { yPercent: 0, duration: 0.8, ease: 'back.out(1.6)', delay: 0.5 })
      }),
    )
    return () => {
      off()
      ctx.revert()
    }
  }, [product.id])

  /** Agrega al pedido; si falta elegir modelo/color, lleva al selector */
  const add = (units = qty) => {
    if (product.variants && !variant) {
      setVariantError(true)
      picker.current?.scrollIntoView({ block: 'center', behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
      picker.current?.querySelector<HTMLElement>('[role=radio]')?.focus({ preventScroll: true })
      return
    }
    addToCart(product, units, variant)
  }

  const productUrl = site.url ? absoluteUrl(`/catalogo/${product.slug}`) : undefined
  const questionUrl = whatsappUrl(buildProductQuestion(itemLabel(product, variant), product.price, productUrl))

  const share = async () => {
    const url = productUrl ?? window.location.href
    const text = `Mira este juguete de ${site.name}: ${product.name} (${formatPrice(product.price)})`
    if (navigator.share) {
      try {
        await navigator.share({ title: product.name, text, url })
      } catch {
        /* el usuario cerró el diálogo */
      }
      return
    }
    window.open(`https://wa.me/?text=${encodeURIComponent(`${text}\n${url}`)}`, '_blank', 'noopener,noreferrer')
  }

  // Primero los de la misma categoría (en orden del catálogo), luego destacados de otras
  const related = [
    ...products.filter((p) => p.category === product.category && p.id !== product.id).sort(byCatalogOrder),
    ...featuredProducts.filter((p) => p.category !== product.category),
  ].slice(0, 4)

  return (
    <div ref={page}>
      <section className="px-4 pt-24 pb-16 md:px-8 md:pt-36 md:pb-24">
        <div className="mx-auto max-w-7xl">
          <nav aria-label="Ruta de navegación" className="mb-4 text-base md:mb-6">
            <ol className="flex flex-wrap items-center gap-1 text-white">
              <li>
                <TLink to="/" activeOptions={{ exact: true }} className="hover:text-amarillo hover:underline">
                  Inicio
                </TLink>
                <ChevronRight className="ml-1 inline size-4" aria-hidden />
              </li>
              <li>
                <TLink to="/catalogo" activeOptions={{ exact: true }} className="hover:text-amarillo hover:underline">
                  Catálogo
                </TLink>
                <ChevronRight className="ml-1 inline size-4" aria-hidden />
              </li>
              <li>
                <TLink
                  to="/catalogo"
                  search={{ cat: product.category }}
                  activeOptions={{ exact: true }}
                  className="font-semibold hover:text-amarillo hover:underline"
                >
                  {category?.short}
                </TLink>
                <ChevronRight className="ml-1 hidden size-4 md:inline" aria-hidden />
              </li>
              {/* En móvil el nombre ya está en el título: solo para lectores de pantalla */}
              <li aria-current="page" className="max-md:sr-only font-semibold text-white">
                {product.name}
              </li>
            </ol>
          </nav>

          <div className="grid grid-cols-1 items-start gap-6 md:gap-10 lg:grid-cols-2 lg:gap-16">
            {/* Galería */}
            <div ref={visual} className="relative min-w-0">
              <div data-pd-art>
                <ProductGallery key={product.id} product={product}>
                  {product.badge && <ProductBadge product={product} className="absolute top-5 right-5 scale-125" />}
                </ProductGallery>
              </div>
              {category && (
                <img
                  data-pd-mascot
                  src={category.mascot}
                  alt=""
                  className="pointer-events-none absolute -top-10 -right-3 hidden h-28 w-auto rotate-6 drop-shadow-[0_6px_0_rgba(21,24,55,0.3)] lg:block"
                />
              )}
            </div>

            {/* Información */}
            <div>
              <TLink
                to="/catalogo"
                search={{ cat: product.category }}
                className="hidden items-center gap-2 rounded-full border-[3px] border-tinta bg-white py-1 pr-4 pl-1 text-base font-semibold text-tinta md:inline-flex"
              >
                <span className="grid size-8 place-items-center overflow-hidden rounded-full" style={{ backgroundColor: category?.color }}>
                  <img src={category?.mascot} alt="" className="h-9 w-auto translate-y-1" />
                </span>
                {category?.name}
              </TLink>
              <h1 className="font-display text-4xl leading-[1.05] text-white md:mt-4 md:text-6xl" data-testid="product-title">
                {product.name}
              </h1>
              <div className="mt-3 flex flex-wrap items-end gap-x-3 gap-y-1 md:mt-6">
                <p className="font-display text-4xl text-amarillo md:text-5xl" data-testid="product-price">
                  {formatPrice(product.price)}
                </p>
                {product.priceNote && <p className="pb-1 text-xl font-semibold text-white">{product.priceNote}</p>}
                {product.oldPrice && <p className="pb-1 text-xl text-white/80 line-through">{formatPrice(product.oldPrice)}</p>}
              </div>

              <p className="mt-4 text-lg leading-relaxed text-white md:mt-6 md:text-xl">{product.description}</p>

              <ul className="mt-4 space-y-2 md:mt-6">
                {product.highlights.map((h) => (
                  <li key={h} className="flex items-center gap-3 text-lg">
                    <StarSticker className="size-6 shrink-0" />
                    {h}
                  </li>
                ))}
              </ul>

              {product.variants && (
                <VariantPicker
                  ref={picker}
                  className="mt-6"
                  label={product.variants.label}
                  options={product.variants.options}
                  value={variant}
                  error={variantError}
                  onChange={(v) => {
                    setVariant(v)
                    setVariantError(false)
                  }}
                />
              )}

              <div ref={buyBox} className="mt-6 flex flex-wrap items-center gap-3 md:mt-8 md:gap-4">
                <QtyStepper value={qty} onChange={setQty} label={product.name} />
                <button type="button" className="btn-toy h-16 flex-1 px-8 text-xl sm:flex-none" onClick={() => add()} data-testid="pdp-add">
                  ¡Lo quiero!
                </button>
              </div>
              <div className="mt-3 flex flex-wrap gap-3 md:mt-4">
                <a
                  href={questionUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-toy h-13 flex-1 px-6 text-base sm:flex-none"
                  data-variant="whatsapp"
                >
                  <WhatsAppIcon className="size-5" /> Preguntar por WhatsApp
                </a>
                <button type="button" onClick={share} className="btn-toy h-13 px-5 text-base" data-variant="blanco" aria-label={`Compartir ${product.name}`}>
                  <Share2 className="size-5" aria-hidden /> <span className="max-sm:sr-only">Compartir</span>
                </button>
              </div>

              <ul className="mt-8 grid gap-3 sm:grid-cols-3 md:mt-10">
                {[
                  { icon: Truck, title: 'Domicilios', text: `En ${site.city}` },
                  { icon: Store, title: 'Recoge en tienda', text: site.address.replace(/, Bogotá$/, '') },
                  { icon: Gift, title: 'Para regalo', text: 'Te lo envolvemos' },
                ].map(({ icon: Icon, title, text }) => (
                  <li key={title} className="flex items-center gap-3 rounded-2xl border-2 border-white/50 p-3 text-sm">
                    <Icon className="size-6 shrink-0 text-amarillo" aria-hidden />
                    <span>
                      <span className="block font-bold">{title}</span>
                      <span className="text-white">{text}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="related-title" className="px-4 pt-6 pb-28 md:px-8 md:pb-24">
        <div className="mx-auto max-w-7xl">
          <h2 id="related-title" data-reveal className="mb-6 font-display text-3xl text-white md:mb-10 md:text-6xl">
            También te puede gustar
          </h2>
          <ul className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 lg:gap-6 xl:grid-cols-4">
            {related.map((p, i) => (
              <li key={p.id} className={cn('flex', i === 3 && 'lg:max-xl:hidden')}>
                <ProductCard product={p} index={i} className="w-full" />
              </li>
            ))}
          </ul>
        </div>
      </section>

      <MobileBuyBar product={product} target={buyBox} variant={variant} onAdd={() => add(1)} />
    </div>
  )
}
