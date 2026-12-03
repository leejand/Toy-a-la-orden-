import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { ArrowRight, Search } from 'lucide-react'
import { Sheet, SheetContent, SheetDescription, SheetTitle } from '@/components/ui/sheet'
import { TLink } from '@/components/fx/page-transition'
import { useSmoothScroll } from '@/components/fx/smooth-scroll'
import { byCatalogOrder, categories, formatPrice, imageSrc, matchesQuery, products } from '@/data/catalog'

const MAX_RESULTS = 6

/** Buscador del header: sugerencias en vivo con foto y precio; Enter lleva al catálogo filtrado. */
export function HeaderSearch() {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const { lockScroll } = useSmoothScroll()
  const navigate = useNavigate()

  useEffect(() => {
    lockScroll('search', open)
    if (!open) setQuery('')
  }, [open, lockScroll])

  const { results, total } = useMemo(() => {
    const q = query.trim()
    if (!q) return { results: [], total: 0 }
    const all = products.filter((p) => matchesQuery(p, q)).sort(byCatalogOrder)
    return { results: all.slice(0, MAX_RESULTS), total: all.length }
  }, [query])

  // Tras buscar con Enter el foco va a los resultados (no al botón de la lupa ni al body)
  const submitted = useRef(false)
  const submit = () => {
    const q = query.trim()
    if (!q) return
    submitted.current = true
    setOpen(false)
    void navigate({ to: '/catalogo', search: { q } })
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="btn-toy size-12 p-0"
        data-variant="blanco"
        aria-label="Buscar juguetes"
        data-testid="open-search"
      >
        <Search className="size-5" strokeWidth={2.8} aria-hidden />
      </button>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent
          side="top"
          data-lenis-prevent
          data-testid="search-sheet"
          onCloseAutoFocus={(e) => {
            if (!submitted.current) return
            submitted.current = false
            e.preventDefault()
            requestAnimationFrame(() =>
              (document.querySelector<HTMLElement>('[data-testid=catalog-search]') ?? document.getElementById('contenido'))?.focus({ preventScroll: true }),
            )
          }}
          className="surface-light max-h-[85svh] gap-0 overflow-y-auto border-b-[3px] border-tinta bg-crema p-0 text-tinta [&>button]:top-[max(1rem,env(safe-area-inset-top))] [&>button]:right-[max(1rem,env(safe-area-inset-right))] [&>button]:grid [&>button]:size-11 [&>button]:place-items-center [&>button]:rounded-full [&>button]:border-[3px] [&>button]:border-tinta [&>button]:bg-white [&>button]:opacity-100"
        >
          <div className="mx-auto w-full max-w-3xl px-4 pt-[max(1.25rem,env(safe-area-inset-top))] pb-6 md:px-6">
            {/* pr: el título no pasa por debajo del botón de cerrar en celulares angostos */}
            <SheetTitle className="pr-14 font-display text-2xl text-morado">¿Qué juguete buscas?</SheetTitle>
            <SheetDescription className="sr-only">Escribe para ver sugerencias; Enter muestra todos los resultados.</SheetDescription>
            <form
              className="relative mt-3"
              role="search"
              onSubmit={(e) => {
                e.preventDefault()
                submit()
              }}
            >
              <Search className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-tinta/60" aria-hidden />
              <input
                type="search"
                autoFocus
                maxLength={60}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Patineta, cocina, dron, peluche…"
                aria-label="Buscar juguetes"
                className="h-13 w-full appearance-none rounded-full border-[3px] border-tinta bg-white pr-4 pl-12 text-lg text-tinta shadow-[0_4px_0_0_#151837] outline-none placeholder:text-tinta/55 focus-visible:ring-4 focus-visible:ring-amarillo/60 [&::-webkit-search-cancel-button]:appearance-none"
                data-testid="header-search-input"
              />
            </form>

            {!query.trim() ? (
              <div className="mt-5">
                <p className="text-sm font-semibold tracking-[0.15em] text-tinta/75 uppercase">Explora por sección</p>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {categories.map((c) => (
                    <li key={c.id}>
                      <TLink
                        to="/catalogo"
                        search={{ cat: c.id }}
                        onClick={() => setOpen(false)}
                        className="inline-flex min-h-11 items-center gap-2 rounded-full border-[3px] border-tinta bg-white py-1 pr-4 pl-1 text-base font-semibold"
                      >
                        <span className="grid size-8 place-items-center overflow-hidden rounded-full border-2 border-tinta" style={{ backgroundColor: c.color }}>
                          <img src={c.mascot} alt="" className="h-9 w-auto translate-y-1" />
                        </span>
                        {c.short}
                      </TLink>
                    </li>
                  ))}
                </ul>
              </div>
            ) : results.length === 0 ? (
              <p className="mt-6 text-lg" aria-live="polite">
                No encontramos «{query.trim()}». Prueba con otra palabra o pregúntanos por WhatsApp.
              </p>
            ) : (
              <div className="mt-5" aria-live="polite">
                <ul className="grid gap-2 sm:grid-cols-2" data-testid="header-search-results">
                  {results.map((p) => (
                    <li key={p.id}>
                      <TLink
                        to="/catalogo/$slug"
                        params={{ slug: p.slug }}
                        onClick={() => setOpen(false)}
                        className="flex items-center gap-3 rounded-2xl border-[3px] border-tinta bg-white p-2 transition-transform hover:-translate-y-0.5"
                      >
                        <img
                          src={imageSrc(p.images[0], 200)}
                          alt=""
                          width={200}
                          height={200}
                          className="size-14 shrink-0 rounded-xl object-contain"
                        />
                        <span className="min-w-0">
                          <span className="line-clamp-2 font-display leading-tight text-morado">{p.name}</span>
                          <span className="font-semibold">{formatPrice(p.price)}</span>
                        </span>
                      </TLink>
                    </li>
                  ))}
                </ul>
                <button type="button" onClick={submit} className="btn-toy mt-4 h-12 w-full px-5 text-base sm:w-auto">
                  Ver {total === 1 ? 'el resultado' : `los ${total} resultados`} <ArrowRight className="size-5" aria-hidden />
                </button>
              </div>
            )}
          </div>
        </SheetContent>
      </Sheet>
    </>
  )
}
