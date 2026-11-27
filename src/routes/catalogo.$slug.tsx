import { useEffect, useRef, useState } from 'react'
import { createFileRoute, notFound } from '@tanstack/react-router'
import { ChevronRight, ShieldCheck, Gift, Truck } from 'lucide-react'
import { gsap } from '@/lib/gsap'
import { TLink, onIntroDone } from '@/components/fx/page-transition'
import { prefersReducedMotion } from '@/components/fx/smooth-scroll'
import { CrownSticker, RaysSticker, StarSticker } from '@/components/fx/decor'
import { ProductVisual } from '@/components/shop/product-visual'
import { ProductBadge } from '@/components/shop/product-badge'
import { ProductCard } from '@/components/shop/product-card'
import { QtyStepper } from '@/components/shop/qty-stepper'
import { WhatsAppIcon } from '@/components/shop/whatsapp-icon'
import { addToCart } from '@/components/shop/add-to-cart'
import { useScrollFx } from '@/hooks/use-scroll-fx'
import { ageLabel, featuredProducts, formatPrice, getCategory, getProduct, products } from '@/data/catalog'
import { buildProductQuestion, whatsappUrl } from '@/lib/whatsapp'
import { site } from '@/config/site'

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
        ]
      : [],
  }),
  component: ProductPage,
})

function ProductPage() {
  const { product } = Route.useLoaderData()
  const category = getCategory(product.category)
  const [qty, setQty] = useState(1)
  const visual = useRef<HTMLDivElement>(null)
  const page = useRef<HTMLDivElement>(null)
  useScrollFx(page, [product.id])

  useEffect(() => {
    setQty(1)
  }, [product.id])

  useEffect(() => {
    const el = visual.current
    if (!el || prefersReducedMotion()) return
    const ctx = gsap.context(() => {
      gsap.set('[data-pd-art]', { scale: 0.3, rotate: -20, autoAlpha: 0 })
      gsap.set('[data-pd-mascot]', { yPercent: 100 })
    }, el)
    const off = onIntroDone(() =>
      ctx.add(() => {
        gsap.to('[data-pd-art]', { scale: 1, rotate: 0, autoAlpha: 1, duration: 1.1, ease: 'elastic.out(1,0.55)', delay: 0.1 })
        gsap.to('[data-pd-mascot]', { yPercent: 0, duration: 0.8, ease: 'back.out(1.6)', delay: 0.4 })
        gsap.to('[data-pd-float]', { y: -16, rotate: 3, duration: 2, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: 1.2 })
      }),
    )
    return () => {
      off()
      ctx.revert()
    }
  }, [product.id])

  const related = [
    ...products.filter((p) => p.category === product.category && p.id !== product.id),
    ...featuredProducts.filter((p) => p.category !== product.category),
  ].slice(0, 4)

  const light = ['#FCF3E6', '#FDD501', '#92C918'].includes(product.bg)

  return (
    <div ref={page}>
      <section className="px-4 pt-28 pb-16 md:px-8 md:pt-36 md:pb-24">
        <div className="mx-auto max-w-7xl">
          <nav aria-label="Ruta de navegación" className="mb-6 text-base">
            <ol className="flex flex-wrap items-center gap-1 text-white/80">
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
                  className="hover:text-amarillo hover:underline"
                >
                  {category?.short}
                </TLink>
                <ChevronRight className="ml-1 inline size-4" aria-hidden />
              </li>
              <li aria-current="page" className="font-semibold text-white">
                {product.name}
              </li>
            </ol>
          </nav>

          <div className="grid items-start gap-10 lg:grid-cols-2 lg:gap-16">
            {/* Visual */}
            <div
              ref={visual}
              className="relative aspect-square overflow-hidden rounded-[32px] border-[3px] border-tinta shadow-[0_10px_0_0_#151837]"
              style={{ backgroundColor: product.bg }}
            >
              <div className={`${light ? 'bg-confeti-claro' : 'bg-confeti'} absolute inset-0 opacity-25 mix-blend-multiply`} aria-hidden />
              <StarSticker className="absolute top-[8%] right-[10%] size-12 animate-spin-slow" />
              <CrownSticker className="absolute top-[10%] left-[8%] w-20 animate-wiggle" color={light ? '#540390' : '#FDD501'} />
              <RaysSticker className="absolute right-[8%] bottom-[30%] size-14" color={light ? '#540390' : '#FDD501'} />
              <div data-pd-float className="absolute inset-[14%]">
                <div data-pd-art className="size-full">
                  <ProductVisual product={product} />
                </div>
              </div>
              {category && (
                <img
                  data-pd-mascot
                  src={category.mascot}
                  alt=""
                  className="absolute -bottom-3 -left-2 h-[30%] w-auto -rotate-6"
                />
              )}
              {product.badge && <ProductBadge product={product} className="absolute top-5 right-5 scale-125" />}
            </div>

            {/* Información */}
            <div>
              <TLink
                to="/catalogo"
                search={{ cat: product.category }}
                className="inline-flex items-center gap-2 rounded-full border-[3px] border-tinta bg-white py-1 pr-4 pl-1 text-base font-semibold text-tinta"
              >
                <span className="grid size-8 place-items-center overflow-hidden rounded-full" style={{ backgroundColor: category?.color }}>
                  <img src={category?.mascot} alt="" className="h-9 w-auto translate-y-1" />
                </span>
                {category?.name}
              </TLink>
              <h1 className="mt-4 font-display text-5xl leading-[1.05] text-white md:text-6xl" data-testid="product-title">
                {product.name}
              </h1>
              <p className="mt-2 text-lg font-semibold text-white/80">Edad recomendada: {ageLabel(product)}</p>

              <div className="mt-6 flex items-end gap-3">
                <p className="font-display text-5xl text-amarillo" data-testid="product-price">
                  {formatPrice(product.price)}
                </p>
                {product.oldPrice && <p className="pb-1 text-xl text-white/70 line-through">{formatPrice(product.oldPrice)}</p>}
              </div>

              <p className="mt-6 text-xl leading-relaxed text-white/90">{product.description}</p>

              <ul className="mt-6 space-y-2">
                {product.highlights.map((h) => (
                  <li key={h} className="flex items-center gap-3 text-lg">
                    <StarSticker className="size-6 shrink-0" />
                    {h}
                  </li>
                ))}
              </ul>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <QtyStepper value={qty} onChange={setQty} label={product.name} />
                <button
                  type="button"
                  className="btn-toy h-16 flex-1 px-8 text-xl sm:flex-none"
                  onClick={() => addToCart(product, qty)}
                  data-testid="pdp-add"
                >
                  ¡Lo quiero!
                </button>
              </div>
              <a
                href={whatsappUrl(buildProductQuestion(product.name, product.price))}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-toy mt-4 h-13 px-6 text-base"
                data-variant="whatsapp"
              >
                <WhatsAppIcon className="size-5" /> Preguntar por WhatsApp
              </a>

              <ul className="mt-10 grid gap-3 sm:grid-cols-3">
                {[
                  { icon: ShieldCheck, text: 'Juguetes seguros y certificados' },
                  { icon: Gift, text: 'Te lo envolvemos para regalo' },
                  { icon: Truck, text: 'Domicilios en Bogotá' },
                ].map(({ icon: Icon, text }) => (
                  <li key={text} className="flex items-center gap-3 rounded-2xl border-2 border-white/25 p-3 text-sm font-semibold">
                    <Icon className="size-6 shrink-0 text-amarillo" aria-hidden />
                    {text}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="related-title" className="px-4 pt-6 pb-24 md:px-8">
        <div className="mx-auto max-w-7xl">
          <h2 id="related-title" data-reveal className="mb-10 font-display text-4xl text-white md:text-6xl">
            También te puede gustar
          </h2>
          <ul className="grid grid-cols-1 gap-6 min-[480px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {related.map((p, i) => (
              <li key={p.id} className={i === 3 ? 'flex lg:max-xl:hidden' : 'flex'}>
                <ProductCard product={p} index={i} className="w-full" />
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  )
}
