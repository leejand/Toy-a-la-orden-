import { useEffect, useMemo, useRef, useState } from 'react'
import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { Search, X } from 'lucide-react'
import { WhatsAppIcon } from '@/components/shop/whatsapp-icon'
import { gsap } from '@/lib/gsap'
import { ProductCard } from '@/components/shop/product-card'
import { onIntroDone } from '@/components/fx/page-transition'
import { prefersReducedMotion } from '@/components/fx/smooth-scroll'
import {
  byCatalogOrder,
  categories,
  featuredProducts,
  getCategory,
  matchesPrice,
  matchesQuery,
  priceRanges,
  products,
  type Product,
} from '@/data/catalog'
import { buildSearchQuestion, whatsappUrl } from '@/lib/whatsapp'
import { site } from '@/config/site'
import { Burst, Cloud, Confetti, Sparkle, Squiggle, StarSticker } from '@/components/fx/decor'
import { cn } from '@/lib/utils'
import { useOffscreenPause } from '@/hooks/use-offscreen-pause'

const sortOptions = [
  { value: 'destacados', label: 'Recomendados' },
  { value: 'precio-asc', label: 'Menor precio' },
  { value: 'precio-desc', label: 'Mayor precio' },
  { value: 'nombre', label: 'Nombre (A-Z)' },
] as const

const sortIds = ['destacados', 'precio-asc', 'precio-desc', 'nombre'] as const

export type CatalogSearch = {
  cat?: string
  precio?: string
  q?: string
  orden?: (typeof sortIds)[number]
}

/**
 * Valida los parámetros de la URL del catálogo (lo que no sea válido se ignora).
 * Validación a mano en vez de zod: la configuración de la ruta va en el bundle principal y zod pesaba ~60 KB
 * en la primera carga de cualquier página; ahora zod solo se descarga con el formulario del carrito.
 */
function validateCatalogSearch(raw: Record<string, unknown>): CatalogSearch {
  const pick = <T extends string>(value: unknown, allowed: readonly T[]) =>
    typeof value === 'string' && (allowed as readonly string[]).includes(value) ? (value as T) : undefined
  // Las cuatro claves van siempre (aunque sean undefined): el router mezcla la URL cruda con este resultado,
  // y una clave ausente dejaría pasar el valor inválido
  return {
    cat: pick(raw.cat, categories.map((c) => c.id)),
    precio: pick(raw.precio, priceRanges.map((r) => r.id)),
    q: typeof raw.q === 'string' ? raw.q.trim().slice(0, 60) || undefined : undefined,
    orden: pick(raw.orden, sortIds),
  }
}

export const Route = createFileRoute('/catalogo/')({
  validateSearch: validateCatalogSearch,
  head: () => ({
    meta: [
      { title: `Catálogo de juguetes · ${site.name}` },
      {
        name: 'description',
        content: 'Peluches bailarines, carros a control remoto, pistas, cocinas, maquillaje, hidrogel y scooters. Arma tu pedido y envíalo por WhatsApp.',
      },
    ],
  }),
  component: Catalog,
})

function sortProducts(list: Product[], orden: CatalogSearch['orden']) {
  const copy = [...list]
  switch (orden) {
    case 'precio-asc':
      return copy.sort((a, b) => a.price - b.price)
    case 'precio-desc':
      return copy.sort((a, b) => b.price - a.price)
    case 'nombre':
      return copy.sort((a, b) => a.name.localeCompare(b.name, 'es'))
    default:
      return copy.sort(byCatalogOrder)
  }
}

function Catalog() {
  const search = Route.useSearch()
  const navigate = useNavigate({ from: '/catalogo/' })
  const [query, setQuery] = useState(search.q ?? '')
  const hero = useRef<HTMLElement>(null)
  // Boxy del encabezado deja de rebotar cuando el encabezado sale de pantalla
  useOffscreenPause(hero)
  /** Último q que enviamos desde el input (evita sobrescribir lo que el usuario sigue escribiendo) */
  const sentQuery = useRef(search.q)

  // Sincroniza el buscador con la URL (con un pequeño retardo)
  useEffect(() => {
    const t = setTimeout(() => {
      const q = query.trim() || undefined
      if (q === search.q) return
      sentQuery.current = q
      void navigate({ search: (prev) => ({ ...prev, q }), replace: true, resetScroll: false })
    }, 250)
    return () => clearTimeout(t)
  }, [query, search.q, navigate])

  // URL → input solo cuando el cambio no vino del propio input (atrás/adelante, limpiar filtros…)
  useEffect(() => {
    if (search.q !== sentQuery.current) {
      sentQuery.current = search.q
      setQuery(search.q ?? '')
    }
  }, [search.q])

  // Entrada del título
  useEffect(() => {
    const el = hero.current
    if (!el || prefersReducedMotion()) return
    const ctx = gsap.context(() => {
      gsap.set('[data-cat-letter]', { yPercent: 120, rotate: () => gsap.utils.random(-25, 25) })
      gsap.set('[data-cat-mascot]', { yPercent: 60, autoAlpha: 0 })
    }, el)
    const off = onIntroDone(() =>
      ctx.add(() => {
        gsap.to('[data-cat-letter]', { yPercent: 0, rotate: 0, duration: 1.1, ease: 'elastic.out(0.8,0.5)', stagger: 0.04, delay: 0.15 })
        gsap.to('[data-cat-mascot]', { yPercent: 0, autoAlpha: 1, duration: 0.9, ease: 'back.out(1.6)', delay: 0.35 })
      }),
    )
    return () => {
      off()
      ctx.revert()
    }
  }, [])

  const { results, catCounts, priceCounts } = useMemo(() => {
    const byQuery = search.q ? products.filter((p) => matchesQuery(p, search.q!)) : products
    // Cada grupo de chips cuenta con los demás filtros activos (como los filtros de una tienda grande)
    const forCats = byQuery.filter((p) => matchesPrice(p, search.precio))
    const forPrices = byQuery.filter((p) => !search.cat || p.category === search.cat)
    const catCounts: Record<string, number> = { all: forCats.length }
    for (const p of forCats) catCounts[p.category] = (catCounts[p.category] ?? 0) + 1
    const priceCounts = Object.fromEntries(priceRanges.map((r) => [r.id, forPrices.filter((p) => matchesPrice(p, r.id)).length]))
    const filtered = forCats.filter((p) => !search.cat || p.category === search.cat)
    return { results: sortProducts(filtered, search.orden), catCounts, priceCounts }
  }, [search])

  const activeCategory = search.cat ? getCategory(search.cat) : undefined
  const hasFilters = !!(search.cat || search.q || search.precio)
  const filterKey = `${search.cat}-${search.precio}-${search.q}-${search.orden}`

  return (
    <>
      <section
        ref={hero}
        aria-labelledby="catalog-title"
        className="relative overflow-hidden px-4 pt-24 pb-4 md:px-8 md:pt-40 md:pb-14 short-land:pt-24 short-land:pb-6"
      >
        {/* Decoración del manual de marca (no interactiva) */}
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <Confetti className="absolute top-[18%] left-[38%] hidden w-32 md:block" />
          <Confetti className="absolute top-[10%] right-[3%] w-24 rotate-45 md:hidden" />
          <div className="absolute top-[22%] -left-12 hidden w-48 opacity-90 lg:block">
            <Cloud className="w-full" />
          </div>
          <StarSticker className="absolute bottom-[14%] left-[46%] hidden size-10 animate-spin-slow md:block" color="#FF8FB1" />
          <StarSticker className="absolute top-[30%] right-[30%] hidden size-8 animate-wiggle lg:block" color="#92C918" />
        </div>

        <div className="relative mx-auto flex max-w-7xl items-end justify-between gap-6">
          <div className="relative">
            <p className="inline-block w-fit rounded-full bg-amarillo px-3 py-1 text-xs md:text-sm font-bold tracking-[0.2em] text-tinta uppercase">Todos nuestros juguetes</p>
            {/* En celular horizontal el título a 9rem ocupaba toda la primera pantalla */}
            <h1
              id="catalog-title"
              className="title-logo mt-1 flex text-[13vw] leading-none md:mt-2 md:text-[clamp(6rem,11vw,9rem)] short-land:text-[5rem]"
              aria-label="Catálogo"
            >
              {'Catálogo'.split('').map((ch, i) => (
                <span key={i} data-cat-letter className="hero-letter" aria-hidden>
                  {ch}
                </span>
              ))}
            </h1>
            <Squiggle className="mt-1 h-3 w-[min(60vw,22rem)] md:h-4" />
            <Sparkle className="absolute -top-2 -right-10 w-10 md:-right-14 md:w-14" />
            <p className="mt-4 hidden max-w-lg text-lg text-white md:block md:text-xl">
              Elige, agrega a tu caja y envía tu pedido por WhatsApp. ¡Así de fácil!
            </p>
          </div>
          {/* Mascota sobre un estallido del color de la categoría (amarillo en "Todos") */}
          <div data-cat-mascot className="relative hidden md:block">
            <Burst color={activeCategory?.color ?? '#FDD501'} className="absolute top-1/2 left-1/2 size-[125%] -translate-x-1/2 -translate-y-1/2 animate-spin-slow [animation-duration:50s]" />
            <img
              src={activeCategory?.mascot ?? '/brand/boxy/cool.webp'}
              alt=""
              className="relative h-56 w-auto animate-bob drop-shadow-[0_10px_0_rgba(21,24,55,0.3)] lg:h-72 short-land:h-36"
            />
            <img src="/brand/pandilla/dino_tito.webp" alt="" className="absolute -bottom-4 -left-24 h-28 w-auto -rotate-6 lg:h-32" />
          </div>
        </div>
      </section>

      {/* glass-backdrop: manchas de color que se ven a través de las tarjetas de vidrio */}
      <section aria-label="Filtros y juguetes" className="glass-backdrop min-h-[60vh] px-4 pt-4 pb-24 md:px-8">
        <div className="mx-auto max-w-7xl">
          {/* Categorías */}
          <nav aria-label="Categorías" className="-mx-4 overflow-x-auto px-4 pb-4 [scrollbar-width:none] md:mx-0 md:px-0" data-lenis-prevent-wheel>
            <ul className="flex w-max gap-3 md:w-auto md:flex-wrap">
              <li>
                <Link
                  to="/catalogo"
                  search={(prev) => ({ ...prev, cat: undefined })}
                  replace
                  resetScroll={false}
                  activeOptions={{ explicitUndefined: true }}
                  className={chipClass(!search.cat)}
                  aria-current={!search.cat ? 'true' : undefined}
                >
                  <img src="/brand/logo/isotipo_boxy-168.webp" alt="" width={36} height={36} className="size-9" />
                  Todos
                  <ChipCount n={catCounts.all ?? 0} active={!search.cat} />
                </Link>
              </li>
              {categories.map((c) => (
                <li key={c.id}>
                  <Link
                    to="/catalogo"
                    search={(prev) => ({ ...prev, cat: c.id })}
                    replace
                    resetScroll={false}
                    className={cn(chipClass(search.cat === c.id), !catCounts[c.id] && search.cat !== c.id && 'opacity-60')}
                    aria-current={search.cat === c.id ? 'true' : undefined}
                    data-testid={`cat-${c.id}`}
                  >
                    <span className="grid size-9 place-items-center overflow-hidden rounded-full border-2 border-tinta" style={{ backgroundColor: c.color }}>
                      <img src={c.mascot} alt="" className="h-10 w-auto translate-y-1" />
                    </span>
                    {c.short}
                    <ChipCount n={catCounts[c.id] ?? 0} active={search.cat === c.id} />
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Buscador y orden */}
          <div className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-[minmax(320px,1fr)_auto] xl:items-center">
            <label className="relative block">
              <span className="sr-only">Buscar juguetes</span>
              <Search className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-tinta/60" aria-hidden />
              <input
                type="search"
                maxLength={60}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                // El filtro es en vivo: Enter solo cierra el teclado en el celular
                onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
                enterKeyHint="search"
                placeholder="Busca: patineta, cocina, dron…"
                className="h-13 w-full appearance-none rounded-full border-[3px] border-tinta bg-white pr-12 pl-12 text-lg text-tinta shadow-[0_4px_0_0_#151837] outline-none placeholder:text-tinta/55 focus-visible:ring-4 focus-visible:ring-amarillo/60 md:h-14 [&::-webkit-search-cancel-button]:appearance-none"
                data-testid="catalog-search"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  className="absolute top-1/2 right-1.5 grid size-11 -translate-y-1/2 place-items-center rounded-full text-tinta hover:bg-tinta/10"
                  aria-label="Borrar búsqueda"
                >
                  <X className="size-5" />
                </button>
              )}
            </label>

            <div className="flex min-w-0 flex-wrap items-center justify-between gap-3 xl:justify-end">
            <div role="group" aria-label="Precio" className="-mx-4 flex max-w-[calc(100%+2rem)] gap-2 md:max-w-full overflow-x-auto px-4 pb-1 [scrollbar-width:none] md:mx-0 md:flex-wrap md:px-0" data-lenis-prevent-wheel>
              {priceRanges.map((r) => {
                const active = search.precio === r.id
                const n = priceCounts[r.id] ?? 0
                return (
                  <Link
                    key={r.id}
                    to="/catalogo"
                    search={(prev) => ({ ...prev, precio: prev.precio === r.id ? undefined : r.id })}
                    replace
                    resetScroll={false}
                    activeOptions={{ explicitUndefined: true }}
                    aria-current={active ? 'true' : undefined}
                    data-testid={`precio-${r.id}`}
                    className={cn(
                      'inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full border-[3px] border-tinta px-3.5 py-1.5 text-[15px] font-semibold whitespace-nowrap text-tinta transition-[background-color,translate] duration-200 hover:-translate-y-0.5',
                      active ? 'bg-amarillo' : 'bg-white',
                      !n && !active && 'opacity-60',
                    )}
                  >
                    {r.label}
                    <span className="text-sm text-tinta/70 tabular-nums">({n})</span>
                  </Link>
                )
              })}
            </div>
            <label className="flex items-center gap-2">
              <span className="text-base font-semibold whitespace-nowrap text-white">Ordenar:</span>
              <select
                value={search.orden ?? 'destacados'}
                onChange={(e) =>
                  void navigate({
                    search: (prev) => ({
                      ...prev,
                      orden: e.target.value === 'destacados' ? undefined : (e.target.value as CatalogSearch['orden']),
                    }),
                    replace: true,
                    resetScroll: false,
                  })
                }
                className="h-11 rounded-full border-[3px] border-tinta bg-white px-4 text-base font-semibold text-tinta shadow-[0_3px_0_0_#151837] md:h-12"
                data-testid="catalog-sort"
              >
                {sortOptions.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </label>
            </div>
          </div>

          {/* Banner de categoría */}
          {activeCategory && (
            <div
              key={activeCategory.id}
              className="mt-6 flex items-center gap-3 rounded-[24px] border-[3px] border-tinta px-3 py-2 shadow-[0_6px_0_0_#151837] animate-in fade-in slide-in-from-left-4 md:mt-8 md:gap-4 md:p-5"
              style={{ backgroundColor: activeCategory.color }}
            >
              <img src={activeCategory.mascot} alt={activeCategory.mascotName} className="h-14 w-auto animate-wiggle md:h-24" />
              <div className={activeCategory.textDark ? 'text-tinta' : 'text-white'}>
                <h2 className="font-display text-xl md:text-3xl">{activeCategory.name}</h2>
                <p className="text-sm font-medium md:text-lg">{activeCategory.blurb}</p>
              </div>
            </div>
          )}

          <div className="mt-5 flex items-center justify-between gap-4 md:mt-8">
            <p className="text-lg font-semibold" aria-live="polite" data-testid="results-count">
              {results.length} juguete{results.length === 1 ? '' : 's'}
            </p>
            {hasFilters && (
              <button
                type="button"
                onClick={() =>
                  void navigate({ search: (prev) => ({ orden: prev.orden }), replace: true, resetScroll: false })
                }
                className="min-h-11 rounded-full px-3 py-1 text-base font-semibold text-white underline underline-offset-4 hover:text-amarillo"
              >
                Limpiar filtros
              </button>
            )}
          </div>

          {results.length === 0 ? (
            <div className="mt-10 flex flex-col items-center gap-4 text-center">
              <img src="/brand/boxy/sorprendido.webp" alt="" className="h-40 w-auto animate-float" />
              <p className="font-display text-3xl text-amarillo">¡Uy! No encontramos ese juguete</p>
              <p className="max-w-md text-lg text-white">Prueba con otra palabra o escríbenos: si no lo tenemos, te ayudamos a encontrarlo.</p>
              <div className="flex flex-wrap justify-center gap-3">
                {search.q && (
                  <a
                    href={whatsappUrl(buildSearchQuestion(search.q))}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-toy h-14 px-6 text-lg"
                    data-variant="whatsapp"
                  >
                    <WhatsAppIcon className="size-5" /> Pregúntanos por WhatsApp
                  </a>
                )}
                <Link to="/catalogo" className="btn-toy h-14 px-7 text-lg">
                  Ver todos los juguetes
                </Link>
              </div>
              <div className="mt-10 w-full text-left">
                <h2 className="mb-5 font-display text-3xl text-white">Los favoritos de Boxy</h2>
                <ul className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-4">
                  {featuredProducts.slice(0, 4).map((p, i) => (
                    <li key={p.id} className="flex">
                      <ProductCard product={p} index={i} className="w-full" />
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ) : (
            <ul key={filterKey} className="mt-4 grid grid-cols-2 gap-3 sm:gap-5 md:mt-6 md:grid-cols-3 lg:gap-6 xl:grid-cols-4" data-testid="product-grid">
              {results.map((p, i) => (
                <li key={p.id} className="flex">
                  <ProductCard product={p} index={i} eager={i < 4} hideCategory={!!search.cat} className="w-full" />
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </>
  )
}

function ChipCount({ n, active }: { n: number; active: boolean }) {
  return (
    <span className={cn('rounded-full px-2 py-0.5 text-sm tabular-nums', active ? 'bg-tinta text-amarillo' : 'bg-tinta/10 text-tinta')}>{n}</span>
  )
}

function chipClass(active: boolean) {
  return cn(
    'flex items-center gap-2 rounded-full border-[3px] border-tinta py-1 text-tinta pr-2 pl-1 text-base font-semibold whitespace-nowrap shadow-[0_4px_0_0_#151837] transition-[background-color,translate,box-shadow] duration-300 ease-[var(--ease-bounce)] hover:-translate-y-1 hover:shadow-[0_6px_0_0_#151837]',
    active ? 'bg-amarillo' : 'bg-white',
  )
}
