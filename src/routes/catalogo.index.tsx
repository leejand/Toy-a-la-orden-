import { useEffect, useMemo, useRef, useState } from 'react'
import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { z } from 'zod'
import { Search, X } from 'lucide-react'
import { gsap } from '@/lib/gsap'
import { ProductCard } from '@/components/shop/product-card'
import { onIntroDone } from '@/components/fx/page-transition'
import { prefersReducedMotion } from '@/components/fx/smooth-scroll'
import { ageRanges, categories, getCategory, matchesAge, products, type Product } from '@/data/catalog'
import { site } from '@/config/site'
import { cn } from '@/lib/utils'

const sortOptions = [
  { value: 'destacados', label: 'Destacados' },
  { value: 'precio-asc', label: 'Menor precio' },
  { value: 'precio-desc', label: 'Mayor precio' },
  { value: 'nombre', label: 'Nombre (A-Z)' },
] as const

const categoryIds = categories.map((c) => c.id) as [string, ...string[]]
const ageIds = ageRanges.map((a) => a.id) as [string, ...string[]]

const searchSchema = z.object({
  cat: z.enum(categoryIds).optional().catch(undefined),
  edad: z.enum(ageIds).optional().catch(undefined),
  q: z
    .string()
    .trim()
    .transform((s) => s.slice(0, 60) || undefined)
    .optional()
    .catch(undefined),
  orden: z.enum(['destacados', 'precio-asc', 'precio-desc', 'nombre']).optional().catch(undefined),
})

export type CatalogSearch = z.infer<typeof searchSchema>

export const Route = createFileRoute('/catalogo/')({
  validateSearch: searchSchema,
  head: () => ({
    meta: [
      { title: `Catálogo de juguetes · ${site.name}` },
      {
        name: 'description',
        content: 'Peluches, bloques, dinos, robots, juegos de mesa y más. Arma tu pedido y envíalo por WhatsApp.',
      },
    ],
  }),
  component: Catalog,
})

const normalize = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')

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
      return copy.sort((a, b) => Number(!!b.featured) - Number(!!a.featured))
  }
}

function Catalog() {
  const search = Route.useSearch()
  const navigate = useNavigate({ from: '/catalogo/' })
  const [query, setQuery] = useState(search.q ?? '')
  const hero = useRef<HTMLElement>(null)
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

  const results = useMemo(() => {
    const q = normalize(search.q ?? '')
    const filtered = products.filter(
      (p) =>
        (!search.cat || p.category === search.cat) &&
        (!search.edad || matchesAge(p, search.edad as (typeof ageRanges)[number]['id'])) &&
        (!q || normalize(`${p.name} ${p.description} ${getCategory(p.category)?.name ?? ''}`).includes(q)),
    )
    return sortProducts(filtered, search.orden)
  }, [search])

  const activeCategory = search.cat ? getCategory(search.cat) : undefined
  const hasFilters = !!(search.cat || search.edad || search.q)
  const filterKey = `${search.cat}-${search.edad}-${search.q}-${search.orden}`

  return (
    <>
      <section ref={hero} aria-labelledby="catalog-title" className="relative overflow-hidden px-4 pt-32 pb-10 md:px-8 md:pt-40 md:pb-14">
        <div className="relative mx-auto flex max-w-7xl items-end justify-between gap-6">
          <div>
            <p className="text-sm font-semibold tracking-[0.3em] text-amarillo uppercase">Todos nuestros juguetes</p>
            <h1 id="catalog-title" className="title-logo mt-2 flex text-[15vw] leading-none md:text-[9rem]" aria-label="Catálogo">
              {'Catálogo'.split('').map((ch, i) => (
                <span key={i} data-cat-letter className="hero-letter" aria-hidden>
                  {ch}
                </span>
              ))}
            </h1>
            <p className="mt-4 max-w-lg text-lg text-white/90 md:text-xl">
              Elige, agrega a tu caja y envía tu pedido por WhatsApp. ¡Así de fácil!
            </p>
          </div>
          <div data-cat-mascot className="hidden md:block">
            <img
              src={activeCategory?.mascot ?? '/brand/boxy/cool.webp'}
              alt=""
              className="h-56 w-auto animate-bob drop-shadow-[0_10px_0_rgba(21,24,55,0.3)] lg:h-72"
            />
          </div>
        </div>
      </section>

      <section aria-label="Filtros y juguetes" className="min-h-[60vh] px-4 pt-4 pb-24 md:px-8">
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
                  <img src="/brand/logo/isotipo_boxy.webp" alt="" className="size-9" />
                  Todos
                </Link>
              </li>
              {categories.map((c) => (
                <li key={c.id}>
                  <Link
                    to="/catalogo"
                    search={(prev) => ({ ...prev, cat: c.id })}
                    replace
                    resetScroll={false}
                    className={chipClass(search.cat === c.id)}
                    aria-current={search.cat === c.id ? 'true' : undefined}
                    data-testid={`cat-${c.id}`}
                  >
                    <span className="grid size-9 place-items-center overflow-hidden rounded-full border-2 border-tinta" style={{ backgroundColor: c.color }}>
                      <img src={c.mascot} alt="" className="h-10 w-auto translate-y-1" />
                    </span>
                    {c.short}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Buscador, edad y orden */}
          <div className="mt-4 grid gap-4 xl:grid-cols-[minmax(320px,1fr)_auto] xl:items-center">
            <label className="relative block">
              <span className="sr-only">Buscar juguetes</span>
              <Search className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-tinta/60" aria-hidden />
              <input
                type="search"
                maxLength={60}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Busca un juguete: dino, peluche, robot…"
                className="h-14 w-full rounded-full border-[3px] border-tinta bg-white text-tinta pr-12 pl-12 text-lg shadow-[0_4px_0_0_#151837] outline-none placeholder:text-tinta/45 focus-visible:ring-4 focus-visible:ring-pelota/40"
                data-testid="catalog-search"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  className="absolute top-1/2 right-3 grid size-8 -translate-y-1/2 place-items-center rounded-full text-tinta hover:bg-tinta/10"
                  aria-label="Borrar búsqueda"
                >
                  <X className="size-5" />
                </button>
              )}
            </label>

            <div className="flex flex-wrap items-center justify-between gap-4">
            <div role="group" aria-label="Edad" className="flex flex-wrap gap-2">
              {ageRanges.map((a) => (
                <Link
                  key={a.id}
                  to="/catalogo"
                  search={(prev) => ({ ...prev, edad: prev.edad === a.id ? undefined : a.id })}
                  replace
                  resetScroll={false}
                  activeOptions={{ explicitUndefined: true }}
                  aria-current={search.edad === a.id ? 'true' : undefined}
                  className={cn(
                    'rounded-full border-[3px] border-tinta px-4 py-2 text-base font-semibold transition-[background-color,translate] duration-200 hover:-translate-y-0.5',
                    search.edad === a.id ? 'bg-amarillo text-tinta' : 'bg-white text-tinta',
                  )}
                >
                  {a.label}
                </Link>
              ))}
            </div>

            <label className="flex items-center gap-2">
              <span className="text-base font-semibold whitespace-nowrap">Ordenar:</span>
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
                className="h-12 rounded-full border-[3px] border-tinta bg-white text-tinta px-4 text-base font-semibold shadow-[0_3px_0_0_#151837]"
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
              className="mt-8 flex items-center gap-4 rounded-[24px] border-[3px] border-tinta p-4 shadow-[0_6px_0_0_#151837] animate-in fade-in slide-in-from-left-4 md:p-5"
              style={{ backgroundColor: activeCategory.color }}
            >
              <img src={activeCategory.mascot} alt={activeCategory.mascotName} className="h-20 w-auto animate-wiggle md:h-24" />
              <div className={activeCategory.id === 'aire-libre' ? 'text-tinta' : 'text-white'}>
                <h2 className="font-display text-2xl md:text-3xl">{activeCategory.name}</h2>
                <p className="text-base font-medium md:text-lg">{activeCategory.blurb}</p>
              </div>
            </div>
          )}

          <div className="mt-8 flex items-center justify-between gap-4">
            <p className="text-lg font-semibold" aria-live="polite" data-testid="results-count">
              {results.length} juguete{results.length === 1 ? '' : 's'}
            </p>
            {hasFilters && (
              <button
                type="button"
                onClick={() =>
                  void navigate({ search: (prev) => ({ orden: prev.orden }), replace: true, resetScroll: false })
                }
                className="min-h-11 rounded-full px-3 py-1 text-base font-semibold text-amarillo underline-offset-4 hover:underline"
              >
                Limpiar filtros
              </button>
            )}
          </div>

          {results.length === 0 ? (
            <div className="mt-10 flex flex-col items-center gap-4 text-center">
              <img src="/brand/boxy/sorprendido.webp" alt="" className="h-40 w-auto animate-float" />
              <p className="font-display text-3xl text-amarillo">¡Uy! No encontramos ese juguete</p>
              <p className="max-w-md text-lg text-white/85">Prueba con otra palabra o escríbenos: si no lo tenemos, te ayudamos a encontrarlo.</p>
              <Link to="/catalogo" className="btn-toy h-14 px-7 text-lg">
                Ver todos los juguetes
              </Link>
            </div>
          ) : (
            <ul key={filterKey} className="mt-6 grid grid-cols-1 gap-6 min-[480px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" data-testid="product-grid">
              {results.map((p, i) => (
                <li key={p.id} className="flex">
                  <ProductCard product={p} index={i} className="w-full" />
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </>
  )
}

function chipClass(active: boolean) {
  return cn(
    'flex items-center gap-2 rounded-full border-[3px] border-tinta py-1 text-tinta pr-5 pl-1 text-base font-semibold whitespace-nowrap shadow-[0_4px_0_0_#151837] transition-[background-color,translate,box-shadow] duration-300 ease-[var(--ease-bounce)] hover:-translate-y-1 hover:shadow-[0_6px_0_0_#151837]',
    active ? 'bg-amarillo' : 'bg-white',
  )
}
