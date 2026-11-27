import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ComponentProps,
  type MouseEvent,
  type ReactNode,
} from 'react'
import { Link, useRouter } from '@tanstack/react-router'
import { gsap, ScrollTrigger } from '@/lib/gsap'
import { prefersReducedMotion, useSmoothScroll } from './smooth-scroll'

type TransitionApi = {
  /** Navega a un href mostrando la cortina de Boxy */
  go: (href: string) => Promise<void>
  /** true cuando terminó la animación de entrada inicial */
  introDone: boolean
}

const TransitionContext = createContext<TransitionApi>({ go: async () => {}, introDone: true })
export const usePageTransition = () => useContext(TransitionContext)

const INTRO_EVENT = 'toy:intro-done'
/** La intro larga solo se muestra una vez por sesión */
export const INTRO_SEEN_KEY = 'toy-a-la-orden:intro-seen'

/**
 * Script inline (en <head>) que marca <html> antes del primer pintado si la intro
 * ya se vio en esta sesión, para que la cortina SSR no tape la página.
 */
export const introSeenScript = `try{if(sessionStorage.getItem('${INTRO_SEEN_KEY}'))document.documentElement.classList.add('intro-seen')}catch(e){}`

export function PageTransitionProvider({ children }: { children: ReactNode }) {
  const router = useRouter()
  const { lenis, lockScroll } = useSmoothScroll()
  const curtain = useRef<HTMLDivElement>(null)
  const mascot = useRef<HTMLImageElement>(null)
  const label = useRef<HTMLParagraphElement>(null)
  const introTl = useRef<gsap.core.Timeline | null>(null)
  const busy = useRef(false)
  const [introDone, setIntroDone] = useState(false)

  const scrollToHash = useCallback(
    (hash: string, immediate = false) => {
      const el = document.getElementById(hash)
      if (!el) return
      if (lenis) lenis.scrollTo(el, { offset: -80, immediate })
      else el.scrollIntoView({ behavior: immediate || prefersReducedMotion() ? 'auto' : 'smooth' })
    },
    [lenis],
  )

  // Animación de entrada (primera carga de la sesión)
  useEffect(() => {
    const el = curtain.current
    if (!el) return
    let finished = false
    const finish = () => {
      if (finished) return
      finished = true
      setIntroDone(true)
      ;(window as unknown as { __toyIntroDone?: boolean }).__toyIntroDone = true
      window.dispatchEvent(new Event(INTRO_EVENT))
      try {
        window.sessionStorage.setItem(INTRO_SEEN_KEY, '1')
      } catch {
        /* ignore */
      }
      ScrollTrigger.refresh()
    }
    const seen = document.documentElement.classList.contains('intro-seen')
    if (prefersReducedMotion() || seen) {
      gsap.set(el, { yPercent: 100 })
      finish()
      return
    }
    const tl = gsap.timeline({ delay: 0.1, onComplete: () => void (introTl.current = null) })
    tl.fromTo(
      mascot.current,
      { yPercent: 60, scale: 0.6, rotate: -12, autoAlpha: 0 },
      { yPercent: 0, scale: 1, rotate: 0, autoAlpha: 1, duration: 0.8, ease: 'elastic.out(0.9,0.55)' },
    )
      .fromTo(label.current, { y: 30, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.4, ease: 'back.out(2)' }, '-=0.55')
      .to(mascot.current, { yPercent: -30, duration: 0.4, ease: 'power2.in' }, '+=0.1')
      .to(el, { yPercent: -100, duration: 0.75, ease: 'power3.inOut' }, '-=0.25')
      .add(finish, '-=0.35')
      .set(el, { yPercent: 100 })
    introTl.current = tl
    return () => {
      tl.kill()
      introTl.current = null
    }
  }, [])

  const focusMain = () => {
    const main = document.getElementById('contenido')
    main?.focus({ preventScroll: true })
  }

  const go = useCallback(
    async (href: string) => {
      const url = new URL(href, window.location.origin)
      const current = window.location
      const samePage = url.pathname === current.pathname && url.search === current.search
      const hash = url.hash.replace('#', '')

      if (samePage) {
        if (url.hash !== current.hash) {
          await router.navigate({ href, replace: true, resetScroll: false, hashScrollIntoView: false })
        }
        if (hash) scrollToHash(hash)
        else if (lenis) lenis.scrollTo(0)
        else window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
        return
      }
      if (busy.current) return
      busy.current = true
      const el = curtain.current
      const reduced = prefersReducedMotion()
      // Si la intro sigue corriendo, la terminamos antes de animar la cortina
      if (introTl.current) {
        introTl.current.progress(1)
        introTl.current = null
      }
      try {
        if (el && !reduced) {
          lockScroll('transition', true)
          gsap.killTweensOf([el, mascot.current, label.current])
          gsap.set(el, { yPercent: 100 })
          gsap.set(label.current, { autoAlpha: 1, y: 0 })
          gsap.set(mascot.current, { autoAlpha: 1, scale: 1 })
          await gsap
            .timeline()
            .to(el, { yPercent: 0, duration: 0.42, ease: 'power3.inOut' })
            .fromTo(
              mascot.current,
              { yPercent: 80, rotate: 10 },
              { yPercent: 0, rotate: 0, duration: 0.45, ease: 'back.out(1.8)' },
              '-=0.28',
            )
            .then()
        }
        await router.navigate({ href })
        await new Promise((r) => requestAnimationFrame(() => r(null)))
        lockScroll('transition', false)
        if (hash) scrollToHash(hash, true)
        else {
          lenis?.scrollTo(0, { immediate: true, force: true })
          window.scrollTo(0, 0)
        }
        ScrollTrigger.refresh()
        focusMain()
      } finally {
        lockScroll('transition', false)
        if (el && !reduced) {
          await gsap
            .timeline()
            .to(mascot.current, { yPercent: -40, duration: 0.25, ease: 'power2.in' })
            .to(el, { yPercent: -100, duration: 0.5, ease: 'power3.inOut' }, '-=0.15')
            .set(el, { yPercent: 100 })
            .then()
        }
        busy.current = false
      }
    },
    [lenis, lockScroll, router, scrollToHash],
  )

  return (
    <TransitionContext.Provider value={{ go, introDone }}>
      {children}
      <div
        ref={curtain}
        data-testid="page-curtain"
        aria-hidden="true"
        className="intro-curtain bg-confeti pointer-events-none fixed inset-0 z-[100] flex flex-col items-center justify-center gap-4"
      >
        <img
          ref={mascot}
          src="/brand/boxy/principal.webp"
          alt=""
          width={600}
          height={753}
          className="h-[38vh] max-h-80 w-auto drop-shadow-[0_10px_0_rgba(21,24,55,0.35)]"
        />
        <p ref={label} className="title-logo text-4xl md:text-6xl">
          ¡A la orden!
        </p>
      </div>
      <noscript>
        <style>{`.intro-curtain{display:none!important}`}</style>
      </noscript>
    </TransitionContext.Provider>
  )
}

/** Espera a que termine la intro (útil para animaciones del hero) */
export function onIntroDone(cb: () => void) {
  if ((window as unknown as { __toyIntroDone?: boolean }).__toyIntroDone) {
    cb()
    return () => {}
  }
  window.addEventListener(INTRO_EVENT, cb, { once: true })
  return () => window.removeEventListener(INTRO_EVENT, cb)
}

/**
 * Link tipado de TanStack Router que navega con la cortina de Boxy.
 * El onClick propio se ejecuta primero; luego evitamos la navegación
 * instantánea del Link (preventDefault) y navegamos con transición.
 * Si se pasan `replace`/`resetScroll`/`state`, se usa la navegación normal del Link.
 */
function TLinkImpl({ onClick, ...props }: ComponentProps<typeof Link>) {
  const { go } = usePageTransition()
  const plain = props.replace !== undefined || props.resetScroll !== undefined || props.state !== undefined
  return (
    <Link
      {...props}
      onClick={(e: MouseEvent<HTMLAnchorElement>) => {
        onClick?.(e)
        const a = e.currentTarget
        const href = a.getAttribute('href')
        if (
          plain ||
          e.defaultPrevented ||
          e.button !== 0 ||
          e.metaKey ||
          e.ctrlKey ||
          e.shiftKey ||
          e.altKey ||
          a.target === '_blank' ||
          !href
        )
          return
        e.preventDefault()
        void go(href)
      }}
    />
  )
}

export const TLink = TLinkImpl as typeof Link
