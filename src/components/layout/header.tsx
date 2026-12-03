import { useEffect, useRef, useState } from 'react'
import { useLocation } from '@tanstack/react-router'
import { Menu, ShoppingBag, X } from 'lucide-react'
import { TLink } from '@/components/fx/page-transition'
import { prefersReducedMotion, useSmoothScroll } from '@/components/fx/smooth-scroll'
import { gsap } from '@/lib/gsap'
import { cart, useCart } from '@/lib/cart'
import { cn } from '@/lib/utils'
import { HeaderSearch } from './header-search'

const links = [
  { to: '/', label: 'Inicio', hash: undefined },
  { to: '/catalogo', label: 'Catálogo', hash: undefined },
  { to: '/', label: 'Cómo pedir', hash: 'como-pedir' },
] as const

export function Header() {
  const { count, hydrated } = useCart()
  const { lockScroll } = useSmoothScroll()
  const location = useLocation()
  const [hidden, setHidden] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const solid = scrolled || menuOpen
  const badge = useRef<HTMLSpanElement>(null)
  const cartBump = useRef<HTMLSpanElement>(null)
  /** Tras agregar al carrito, el header queda visible un momento */
  const pinnedUntil = useRef(0)
  /** Último valor de `hidden` enviado a React (para no llamar a setState en cada evento de scroll) */
  const hiddenNow = useRef(false)
  const menuBtn = useRef<HTMLButtonElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)

  // Ocultar al bajar, mostrar al subir. Solo se llama a setState cuando el valor cambia
  // (el evento llega en cada frame de scroll y no hace falta pasar por React en cada uno)
  useEffect(() => {
    let last = window.scrollY
    let wasScrolled: boolean | null = null
    const onScroll = () => {
      const y = window.scrollY
      const s = y > 40
      if (s !== wasScrolled) setScrolled((wasScrolled = s))
      if (Math.abs(y - last) < 6) return
      const h = y > last && y > 240 && Date.now() > pinnedUntil.current
      if (h !== hiddenNow.current) setHidden((hiddenNow.current = h))
      last = y
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Rebote del carrito cuando se agrega un producto
  useEffect(() => {
    const bump = () => {
      pinnedUntil.current = Date.now() + 2500
      hiddenNow.current = false
      setHidden(false)
      if (prefersReducedMotion()) return
      // Se anima un envoltorio para no pisar el hover/active (transform) del botón
      if (cartBump.current)
        gsap.fromTo(cartBump.current, { rotate: -12, scale: 1.18 }, { rotate: 0, scale: 1, duration: 0.9, ease: 'elastic.out(1.1,0.35)' })
      if (badge.current)
        gsap.fromTo(badge.current, { scale: 0.2 }, { scale: 1, duration: 0.8, ease: 'elastic.out(1.2,0.4)' })
    }
    window.addEventListener('toy:cart-bump', bump)
    return () => window.removeEventListener('toy:cart-bump', bump)
  }, [])

  useEffect(() => {
    setMenuOpen(false)
  }, [location.pathname])

  useEffect(() => {
    lockScroll('menu', menuOpen)
    if (!menuOpen) return
    // Foco al primer enlace, Escape para cerrar y foco atrapado dentro del menú
    const first = menuRef.current?.querySelector<HTMLElement>('a, button')
    first?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenuOpen(false)
        menuBtn.current?.focus()
        return
      }
      if (e.key !== 'Tab' || !menuRef.current) return
      const items = [menuBtn.current, ...menuRef.current.querySelectorAll<HTMLElement>('a, button')].filter(Boolean) as HTMLElement[]
      const idx = items.indexOf(document.activeElement as HTMLElement)
      if (e.shiftKey && idx <= 0) {
        e.preventDefault()
        items[items.length - 1]?.focus()
      } else if (!e.shiftKey && idx === items.length - 1) {
        e.preventDefault()
        items[0]?.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [menuOpen, lockScroll])

  return (
    <>
    {menuOpen && (
      <div
        aria-hidden
        className="fixed inset-0 z-[45] bg-tinta/50 animate-in fade-in md:hidden"
        onClick={() => setMenuOpen(false)}
      />
    )}
    <header
      className={cn(
        'fixed inset-x-0 top-0 z-50 transition-transform duration-500 ease-[var(--ease-out-expo)]',
        hidden && !menuOpen && '-translate-y-[120%]',
      )}
    >
      {/* Márgenes con el área segura (notch en horizontal / barra de estado con viewport-fit=cover) */}
      <div className="mx-auto max-w-7xl pt-[max(0.75rem,env(safe-area-inset-top))] pr-[max(1rem,env(safe-area-inset-right))] pl-[max(1rem,env(safe-area-inset-left))] md:pr-[max(1.5rem,env(safe-area-inset-right))] md:pl-[max(1.5rem,env(safe-area-inset-left))]">
        <nav
          aria-label="Principal"
          // El reflejo del vidrio sigue al puntero
          onPointerMove={(e) => {
            if (e.pointerType !== 'mouse') return
            const r = e.currentTarget.getBoundingClientRect()
            e.currentTarget.style.setProperty('--glass-x', `${(((e.clientX - r.left) / r.width) * 100).toFixed(1)}%`)
          }}
          className={cn(
            'flex items-center justify-between gap-3 rounded-full border-[1.5px] px-2 py-1.5 transition-[background-color,border-color,box-shadow] duration-300',
            solid ? 'liquid-glass border-white/50' : 'border-transparent bg-transparent',
          )}
        >
          <TLink to="/" className="group flex shrink-0 items-center" aria-label="Toy a la Orden · Inicio">
            <img
              src="/brand/logo/isotipo_boxy-168.webp"
              alt="Toy a la Orden"
              width={56}
              height={56}
              fetchPriority="high"
              className="size-14 transition-transform duration-500 ease-[var(--ease-bounce)] group-hover:-translate-y-0.5 group-hover:scale-110"
            />
          </TLink>

          <ul className="hidden items-center gap-1 md:flex">
            {links.map((l) => (
              <li key={l.label}>
                <TLink
                  to={l.to}
                  hash={l.hash}
                  activeOptions={{ exact: true, includeHash: true }}
                  className={cn(
                    'inline-flex min-h-11 items-center rounded-full px-4 py-2 text-lg font-semibold transition-colors duration-200',
                    'text-white hover:bg-white/15',
                    'data-[status=active]:bg-amarillo data-[status=active]:text-tinta',
                  )}
                >
                  {l.label}
                </TLink>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-2">
            <HeaderSearch />
            <span ref={cartBump} className="inline-flex">
            <button
              type="button"
              onClick={() => cart.open()}
              className="btn-toy h-12 px-4 text-base md:px-5"
              aria-label={`Abrir mi pedido${hydrated && count ? `, ${count} juguete${count === 1 ? '' : 's'}` : ''}`}
              data-testid="open-cart"
            >
              <ShoppingBag className="size-5" strokeWidth={2.6} aria-hidden />
              <span className="hidden sm:inline">Mi pedido</span>
              {hydrated && count > 0 && (
                <span
                  ref={badge}
                  data-testid="cart-count"
                  className="absolute -top-2 -right-2 grid min-w-7 place-items-center rounded-full border-[3px] border-tinta bg-rojo px-1.5 py-0.5 font-display text-sm leading-none text-white"
                >
                  {count}
                </span>
              )}
            </button>
            </span>
            <button
              ref={menuBtn}
              type="button"
              className="btn-toy size-12 md:hidden"
              data-variant="morado"
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              aria-label={menuOpen ? 'Cerrar menú' : 'Abrir menú'}
              onClick={() => setMenuOpen((o) => !o)}
            >
              {menuOpen ? <X className="size-6" strokeWidth={3} /> : <Menu className="size-6" strokeWidth={3} />}
            </button>
          </div>
        </nav>

        {/* Menú móvil */}
        <div
          ref={menuRef}
          id="mobile-menu"
          hidden={!menuOpen}
          // En pantallas bajas el menú se desplaza por dentro en vez de salirse por abajo
          className="mt-3 max-h-[calc(100svh-6.5rem)] overflow-x-hidden overflow-y-auto overscroll-contain rounded-[28px] border-[1.5px] border-white/50 liquid-glass p-4 md:hidden"
          data-lenis-prevent
        >
          <ul className="flex flex-col gap-2" onClick={() => setMenuOpen(false)}>
            {links.map((l, i) => (
              <li key={l.label} style={{ animationDelay: `${i * 60}ms` }} className="animate-in fade-in slide-in-from-top-2 fill-mode-both">
                <TLink
                  to={l.to}
                  hash={l.hash}
                  className="block border-b-2 border-white/20 px-2 py-3 font-display text-3xl text-white"
                >
                  {l.label}
                </TLink>
              </li>
            ))}
          </ul>
          <img src="/brand/boxy/guino.webp" alt="" width={286} height={274} loading="lazy" className="mx-auto mt-4 h-28 w-auto animate-bob" />
        </div>
      </div>
    </header>
    </>
  )
}
